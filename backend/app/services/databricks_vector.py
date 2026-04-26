"""Databricks Vector Search REST calls (shared by query + verify)."""

from __future__ import annotations

from typing import Any, Dict, List, Optional
from urllib.parse import quote

import requests

from app.core.config import settings


def _headers() -> Dict[str, str]:
    return {"Authorization": f"Bearer {settings.databricks_token}", "Content-Type": "application/json"}


def _column_priority_sets() -> List[List[str]]:
    raw = (settings.vector_search_result_columns or "").strip()
    sets: List[List[str]] = []
    if raw:
        sets.append([c.strip() for c in raw.split(",") if c.strip()])
    sets.extend(
        [
            ["name", "text"],
            ["name"],
            ["text", "name"],
            ["content", "name"],
            ["chunk_text", "name"],
        ]
    )
    seen = set()
    out: List[List[str]] = []
    for cols in sets:
        key = tuple(cols)
        if key not in seen:
            seen.add(key)
            out.append(cols)
    return out


def post_vector_search(
    query_text: str,
    num_results: int,
    filters: Optional[Dict[str, Any]] = None,
    query_type: Optional[str] = None,
) -> Optional[Dict[str, Any]]:
    """POST /api/2.0/vector-search/indexes/{index}/query — returns JSON body or None on hard failure."""
    if not settings.databricks_host or not settings.databricks_token or not settings.vector_search_index:
        return None
    index_path = quote(settings.vector_search_index, safe="")
    url = f"{settings.databricks_host.rstrip('/')}/api/2.0/vector-search/indexes/{index_path}/query"

    qtypes = [query_type] if query_type else ["HYBRID", "ANN", "FULL_TEXT"]
    for cols in _column_priority_sets():
        for qt in qtypes:
            if not qt:
                continue
            payload: Dict[str, Any] = {
                "columns": cols,
                "query_text": query_text,
                "num_results": max(1, num_results),
                "query_type": qt,
            }
            if settings.vector_search_endpoint:
                payload["endpoint_name"] = settings.vector_search_endpoint
            if filters:
                payload["filters"] = filters
            try:
                resp = requests.post(url, headers=_headers(), json=payload, timeout=60)
                if resp.status_code >= 300:
                    continue
                return resp.json() if resp.text else {}
            except requests.RequestException:
                continue
    return None


def extract_names_from_vector_response(body: Dict[str, Any]) -> List[str]:
    manifest_cols = body.get("manifest", {}).get("columns", [])
    names_idx = []
    for i, c in enumerate(manifest_cols):
        if not isinstance(c, dict):
            continue
        n = (c.get("name") or "").lower()
        if "name" in n or n in {"facility", "facility_name", "hospital_name"}:
            names_idx.append(i)
    if not names_idx:
        names_idx = [0]
    out: List[str] = []
    for row in body.get("result", {}).get("data_array", []) or []:
        if not isinstance(row, list):
            continue
        for idx in names_idx:
            if idx < len(row) and row[idx] is not None:
                out.append(str(row[idx]))
                break
    return out
