"""Live checks against Databricks SQL + Vector Search (no secrets in responses)."""

from __future__ import annotations

import json
import time
from typing import Any, Dict

import requests

from app.core.config import settings
from app.services.databricks_vector import extract_names_from_vector_response, post_vector_search


def verify_databricks_endpoints() -> Dict[str, Any]:
    return {
        "sql": _verify_sql_select_one(),
        "unity_silver": _verify_unity_silver_probe(),
        "vector_search": _verify_vector_search_query(),
        "config_ok": bool(settings.databricks_host and settings.databricks_token),
    }


def _headers() -> Dict[str, str]:
    return {"Authorization": f"Bearer {settings.databricks_token}", "Content-Type": "application/json"}


def _verify_sql_select_one() -> Dict[str, Any]:
    if not settings.databricks_host or not settings.databricks_token or not settings.databricks_sql_warehouse_id:
        return {"ok": False, "error": "missing_host_token_or_warehouse"}
    payload = {
        "warehouse_id": settings.databricks_sql_warehouse_id,
        "statement": "SELECT 1 AS ok",
        "wait_timeout": "30s",
    }
    try:
        resp = requests.post(
            f"{settings.databricks_host.rstrip('/')}/api/2.0/sql/statements",
            headers=_headers(),
            json=payload,
            timeout=60,
        )
        body = resp.json() if resp.text else {}
        if resp.status_code >= 300:
            return {"ok": False, "http_status": resp.status_code, "error": body.get("message", str(resp.text)[:500])}
        sid = body.get("statement_id")
        if not sid:
            return {"ok": False, "error": "no_statement_id", "body_keys": list(body.keys())}
        polled = _poll_sql_statement(sid)
        st = polled.get("status", {}).get("state")
        if st != "SUCCEEDED":
            err = polled.get("status", {}).get("error", {})
            return {
                "ok": False,
                "state": st,
                "error": err.get("message") or err.get("error_code") or str(err)[:500],
            }
        rows = polled.get("result", {}).get("data_array", [])
        return {"ok": True, "state": st, "sample_row": rows[0] if rows else None}
    except requests.RequestException as exc:
        return {"ok": False, "error": str(exc)[:500]}


def _poll_sql_statement(statement_id: str) -> dict:
    for _ in range(40):
        resp = requests.get(
            f"{settings.databricks_host.rstrip('/')}/api/2.0/sql/statements/{statement_id}",
            headers=_headers(),
            timeout=30,
        )
        if resp.status_code >= 300:
            return {}
        body = resp.json()
        state = body.get("status", {}).get("state")
        if state in {"SUCCEEDED", "FAILED", "CANCELED", "CLOSED"}:
            return body
        time.sleep(0.5)
    return {}


def _verify_unity_silver_probe() -> Dict[str, Any]:
    import re as _re

    if not settings.databricks_host or not settings.databricks_token or not settings.databricks_sql_warehouse_id:
        return {"ok": False, "error": "missing_host_token_or_warehouse"}
    if not settings.uc_silver_table:
        return {"ok": False, "error": "uc_silver_table_not_set"}
    if not _re.match(r"^[A-Za-z_][A-Za-z0-9_]*(?:\.[A-Za-z_][A-Za-z0-9_]*){0,2}$", settings.uc_silver_table):
        return {"ok": False, "error": "uc_silver_table_invalid"}
    table = settings.uc_silver_table
    sql = f"SELECT COUNT(*) AS row_count FROM {table}"
    payload = {
        "warehouse_id": settings.databricks_sql_warehouse_id,
        "statement": sql,
        "wait_timeout": "30s",
    }
    try:
        resp = requests.post(
            f"{settings.databricks_host.rstrip('/')}/api/2.0/sql/statements",
            headers=_headers(),
            json=payload,
            timeout=60,
        )
        body = resp.json() if resp.text else {}
        if resp.status_code >= 300:
            return {"ok": False, "http_status": resp.status_code, "error": body.get("message", str(resp.text)[:500])}
        sid = body.get("statement_id")
        if not sid:
            return {"ok": False, "error": "no_statement_id"}
        polled = _poll_sql_statement(sid)
        st = polled.get("status", {}).get("state")
        if st != "SUCCEEDED":
            err = polled.get("status", {}).get("error", {})
            return {
                "ok": False,
                "state": st,
                "error": err.get("message") or str(err)[:500],
            }
        rows = polled.get("result", {}).get("data_array", [])
        return {"ok": True, "state": st, "count_sample": rows[0] if rows else None}
    except requests.RequestException as exc:
        return {"ok": False, "error": str(exc)[:500]}


def _verify_vector_search_query() -> Dict[str, Any]:
    body = post_vector_search(
        "emergency hospital surgery trauma",
        num_results=3,
        filters=None,
        query_type="HYBRID",
    )
    if not body:
        return {"ok": False, "error": "vector_request_failed_or_no_valid_column_set"}
    data = body.get("result", {}).get("data_array", []) or []
    manifest = body.get("manifest", {}).get("columns", []) or []
    col_names = [c.get("name") for c in manifest if isinstance(c, dict)]
    names = extract_names_from_vector_response(body)
    return {
        "ok": True,
        "row_count": len(data),
        "result_columns": col_names,
        "name_preview": names[:3],
        "sample_preview": json.dumps(data[:1])[:400],
    }
