import logging
import re
import time
from typing import Dict, List, Optional

import requests

from app.core.config import settings
from app.services.databricks_vector import extract_names_from_vector_response, post_vector_search

logger = logging.getLogger("caremap.databricks")

# Unity Catalog table names: ``catalog.schema.table``. Allow letters, digits and
# underscore in each part. We refuse anything else to keep table names from
# becoming an injection vector.
TABLE_RE = re.compile(r"^[A-Za-z_][A-Za-z0-9_]*(?:\.[A-Za-z_][A-Za-z0-9_]*){0,2}$")
HOST_RE = re.compile(r"^https?://[A-Za-z0-9.\-]+(?::\d+)?/?$")


def validate_databricks_config() -> Dict[str, object]:
    required = {
        "DATABRICKS_HOST": settings.databricks_host,
        "DATABRICKS_TOKEN": settings.databricks_token,
        "DATABRICKS_SQL_WAREHOUSE_ID": settings.databricks_sql_warehouse_id,
        "UC_BRONZE_TABLE": settings.uc_bronze_table,
        "UC_SILVER_TABLE": settings.uc_silver_table,
        "VECTOR_SEARCH_ENDPOINT": settings.vector_search_endpoint,
        "VECTOR_SEARCH_INDEX": settings.vector_search_index,
        "MLFLOW_TRACKING_URI": settings.mlflow_tracking_uri,
        "MLFLOW_EXPERIMENT_NAME": settings.mlflow_experiment_name,
        "AGENT_BRICKS_ENDPOINT": settings.agent_bricks_endpoint,
    }
    missing: List[str] = [k for k, v in required.items() if not v]
    return {"ready": len(missing) == 0, "missing": missing}


def redacted_connection_summary() -> Dict[str, str]:
    token_present = "yes" if settings.databricks_token else "no"
    return {
        "databricks_host": settings.databricks_host or "not_set",
        "token_present": token_present,
        "databricks_sql_warehouse_id": _mask(settings.databricks_sql_warehouse_id),
        "uc_bronze_table": settings.uc_bronze_table or "not_set",
        "uc_silver_table": settings.uc_silver_table or "not_set",
        "vector_search_endpoint": settings.vector_search_endpoint or "not_set",
        "vector_search_index": settings.vector_search_index or "not_set",
        "vector_search_result_columns": settings.vector_search_result_columns or "not_set",
        "mlflow_tracking_uri": settings.mlflow_tracking_uri or "not_set",
        "mlflow_experiment_name": settings.mlflow_experiment_name or "not_set",
        "agent_bricks_endpoint": settings.agent_bricks_endpoint or "not_set",
    }


def _mask(value: Optional[str]) -> str:
    if not value:
        return "not_set"
    if len(value) <= 6:
        return "***"
    return value[:3] + "***" + value[-3:]


def _base() -> str:
    host = (settings.databricks_host or "").rstrip("/")
    if host and not HOST_RE.match(host + "/"):
        # Reject malformed hosts to avoid SSRF via injected URLs.
        logger.warning("databricks host has unexpected format; refusing call")
        return ""
    return host


def _headers() -> Dict[str, str]:
    return {"Authorization": f"Bearer {settings.databricks_token}", "Content-Type": "application/json"}


def query_unity_candidates(query: str, state: Optional[str], city: Optional[str], limit: int) -> List[dict]:
    if not settings.databricks_host or not settings.databricks_token or not settings.databricks_sql_warehouse_id:
        return []
    if not _is_safe_table_name(settings.uc_silver_table):
        logger.warning("uc_silver_table failed allowlist check")
        return []

    base = _base()
    if not base:
        return []

    sql, parameters = _build_safe_sql(query, state, city, limit)
    payload = {
        "warehouse_id": settings.databricks_sql_warehouse_id,
        "statement": sql,
        "parameters": parameters,
        "wait_timeout": "30s",
    }
    try:
        resp = requests.post(
            f"{base}/api/2.0/sql/statements",
            headers=_headers(),
            json=payload,
            timeout=60,
        )
    except requests.RequestException:
        logger.warning("Databricks SQL call failed", exc_info=True)
        return []
    if resp.status_code >= 300:
        logger.info("Databricks SQL non-2xx: %s", resp.status_code)
        return []
    statement = resp.json() if resp.text else {}
    statement_id = statement.get("statement_id")
    if not statement_id:
        return []
    result = _poll_statement(statement_id)
    return _statement_rows_to_dicts(result)


def vector_search_candidates(
    query: str, state: Optional[str], city: Optional[str], limit: int
) -> List[str]:
    filters = {}
    if state:
        filters["address_stateOrRegion"] = state
    if city:
        filters["address_city"] = city
    body = post_vector_search(query, limit, filters if filters else None, query_type=None)
    if not body:
        body = post_vector_search(query, limit, None, query_type=None)
    if not body:
        return []
    return extract_names_from_vector_response(body)


def _is_safe_table_name(name: Optional[str]) -> bool:
    if not name:
        return False
    return bool(TABLE_RE.match(name))


def _build_safe_sql(
    query: str, state: Optional[str], city: Optional[str], limit: int
) -> tuple[str, list[dict]]:
    """Build a parameterised SQL statement.

    Databricks SQL Statements API supports named parameters via the ``parameters``
    field (https://docs.databricks.com/api/workspace/statementexecution). We use
    them so user input is *never* concatenated into the SQL string.
    """
    table = settings.uc_silver_table  # already passed _is_safe_table_name
    safe_limit = max(1, min(int(limit), 50))

    where_parts = [
        "(lower(coalesce(description,''))     LIKE :q",
        "OR lower(coalesce(cast(capability as string),'')) LIKE :q",
        "OR lower(coalesce(cast(procedure as string),''))  LIKE :q",
        "OR lower(coalesce(cast(specialties as string),''))LIKE :q)",
    ]
    parameters: list[dict] = [
        {"name": "q", "value": f"%{(query or '').lower()}%", "type": "STRING"},
    ]
    if state:
        where_parts.append("AND lower(coalesce(address_stateOrRegion,'')) = :state")
        parameters.append({"name": "state", "value": state.lower(), "type": "STRING"})
    if city:
        where_parts.append("AND lower(coalesce(address_city,'')) = :city")
        parameters.append({"name": "city", "value": city.lower(), "type": "STRING"})

    sql = (
        "SELECT name, address_city, address_stateOrRegion, description, "
        "specialties, procedure, capability "
        f"FROM {table} WHERE " + " ".join(where_parts) + f" LIMIT {safe_limit}"
    )
    return sql, parameters


def _poll_statement(statement_id: str) -> dict:
    base = _base()
    if not base:
        return {}
    for _ in range(30):
        try:
            resp = requests.get(
                f"{base}/api/2.0/sql/statements/{statement_id}",
                headers=_headers(),
                timeout=30,
            )
        except requests.RequestException:
            return {}
        if resp.status_code >= 300:
            return {}
        body = resp.json()
        state = body.get("status", {}).get("state")
        if state == "SUCCEEDED":
            return body
        if state in {"FAILED", "CANCELED", "CLOSED"}:
            return {}
        time.sleep(1)
    return {}


def _statement_rows_to_dicts(statement_body: dict) -> List[dict]:
    manifest = statement_body.get("manifest", {})
    schema = manifest.get("schema", {})
    columns = [c.get("name") for c in schema.get("columns", [])]
    rows = statement_body.get("result", {}).get("data_array", [])
    out = []
    for row in rows:
        out.append({columns[i]: row[i] for i in range(min(len(columns), len(row)))})
    return out
