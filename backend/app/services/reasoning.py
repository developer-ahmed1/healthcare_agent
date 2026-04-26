import logging
from typing import Any, Dict, List, Optional

from app.core.config import settings
from app.models.schemas import (
    AssistantRequest,
    FacilityRecommendation,
    SearchRequest,
    SearchResponse,
)
from app.services.databricks_integration import (
    query_unity_candidates,
    validate_databricks_config,
    vector_search_candidates,
)
from app.services.dataset_loader import load_facilities
from app.services.extractor import extract_claims
from app.services.trust_scorer import score_claims

try:
    import mlflow
except ImportError:  # pragma: no cover
    mlflow = None

logger = logging.getLogger("caremap.reasoning")


def search_facilities(payload: SearchRequest) -> SearchResponse:
    facilities = load_facilities()
    by_name = {f.name.lower(): f for f in facilities}

    vector_names: List[str] = []
    dbx_rows: List[dict] = []
    if payload.mode == "smart":
        try:
            vector_names = vector_search_candidates(
                payload.query, payload.state, payload.city, max(payload.limit * 3, 15)
            )
        except Exception:
            logger.warning("vector_search_candidates failed", exc_info=True)
        try:
            dbx_rows = query_unity_candidates(
                payload.query, payload.state, payload.city, max(payload.limit * 3, 15)
            )
        except Exception:
            logger.warning("query_unity_candidates failed", exc_info=True)

    ordered_facilities = _resolve_facilities(payload, facilities, by_name, vector_names, dbx_rows)

    recommendations: List[FacilityRecommendation] = []
    for facility in ordered_facilities[: payload.limit]:
        claims = extract_claims(facility)
        trust = score_claims(claims)
        matched = _matched_reasons(payload.query, facility)
        recommendations.append(
            FacilityRecommendation(
                facility_id=facility.facility_id,
                name=facility.name,
                city=facility.city,
                state=facility.state,
                trust=trust,
                matched_reasons=matched,
                citations=claims[:8],
            )
        )

    trace = _create_trace(payload, len(recommendations))
    return SearchResponse(
        query=payload.query,
        count=len(recommendations),
        recommendations=recommendations,
        trace={
            **trace,
            "mode": payload.mode,
            "unity_candidates": str(len(dbx_rows)),
            "vector_candidates": str(len(vector_names)),
            "specialty_focus": payload.specialty_focus or "",
        },
    )


def answer_question(payload: AssistantRequest) -> Dict[str, Any]:
    """Lightweight, grounded assistant response.

    Uses the same retrieval/trust path as /query, then composes a concise
    plain-language answer that cites concrete facilities. No third-party LLM
    is required for the MVP — the assistant is deterministic and grounded
    so we never hallucinate medical claims.
    """
    question = payload.question.strip()
    facility_id_ctx = (payload.context or {}).get("facility_id", "").strip()

    # Facility-context Q&A: explain "why is this facility trusted?".
    if facility_id_ctx and facility_id_ctx.startswith("vf-"):
        facilities = load_facilities()
        for f in facilities:
            if f.facility_id == facility_id_ctx:
                claims = extract_claims(f)
                trust = score_claims(claims)
                summary_parts: List[str] = []
                summary_parts.append(
                    f"{f.name} ({f.city or 'unknown city'}, {f.state or 'unknown state'}) has a trust score of "
                    f"{int(round(trust.trust_score * 100))}/100 — {trust.status.replace('_', ' ')}."
                )
                if trust.contradictions:
                    summary_parts.append(
                        "Things to verify before treatment: "
                        + ", ".join(trust.contradictions[:3]).replace("_", " ").lower() + "."
                    )
                if claims:
                    sample_claims = ", ".join({c.claim_type for c in claims[:6]})
                    summary_parts.append(f"Evidence covers: {sample_claims}.")
                summary_parts.append(
                    "Use the evidence section to confirm the underlying sentences."
                )
                return {
                    "answer": " ".join(summary_parts),
                    "sources": [{"facility_id": f.facility_id, "name": f.name}],
                }

    # General Q&A: run a lightweight search and summarize.
    search_payload = SearchRequest(query=question, limit=5, mode="smart")
    try:
        search_resp = search_facilities(search_payload)
    except Exception:
        logger.exception("assistant fallback search failed")
        return {
            "answer": "I couldn't find matching facilities right now. Try a more specific query like 'ICU 24/7 in Bihar'.",
            "sources": [],
        }

    if not search_resp.recommendations:
        return {
            "answer": (
                "I couldn't find any facilities for that question. Try rephrasing — "
                "for example, 'oncology in Delhi' or 'dialysis 24/7'."
            ),
            "sources": [],
        }

    top = search_resp.recommendations[:3]
    bullets = []
    for r in top:
        score = int(round(r.trust.trust_score * 100))
        loc = ", ".join([p for p in [r.city, r.state] if p]) or "India"
        bullets.append(f"{r.name} ({loc}) — trust {score}/100 ({r.trust.status.replace('_', ' ')}).")

    answer = (
        f"Top matches for \"{question}\": " + " ".join(bullets) +
        " Open any facility for the full evidence and trust breakdown."
    )
    return {
        "answer": answer,
        "sources": [{"facility_id": r.facility_id, "name": r.name} for r in top],
    }


def _resolve_facilities(
    payload: SearchRequest,
    facilities: List,
    by_name: Dict[str, object],
    vector_names: List[str],
    dbx_rows: List[dict],
) -> List:
    state_l = (payload.state or "").strip().lower() or None
    city_l = (payload.city or "").strip().lower() or None
    query_tokens = [t.strip().lower() for t in payload.query.split() if t.strip()]

    def geo_ok(f) -> bool:
        if state_l and (f.state or "").lower() != state_l:
            return False
        if city_l and (f.city or "").lower() != city_l:
            return False
        return True

    def haystack(f) -> str:
        return " ".join(
            [
                f.name or "",
                f.description or "",
                " ".join(f.specialties),
                " ".join(f.procedures),
                " ".join(f.capabilities),
            ]
        ).lower()

    def keyword_all(f) -> bool:
        h = haystack(f)
        if not query_tokens:
            return True
        if all(t in h for t in query_tokens):
            return True
        if any(t in h for t in query_tokens):
            return True
        if payload.specialty_focus and _focus_synonym_hit(h, payload.specialty_focus):
            return True
        return False

    if payload.mode == "keyword":
        return [f for f in facilities if geo_ok(f) and keyword_all(f)]

    seen = set()
    ordered: List = []

    for raw in vector_names:
        key = raw.strip().lower()
        f = by_name.get(key)
        if f and geo_ok(f) and key not in seen:
            seen.add(key)
            ordered.append(f)

    for row in dbx_rows:
        key = str(row.get("name", "")).strip().lower()
        f = by_name.get(key)
        if f and geo_ok(f) and key not in seen:
            seen.add(key)
            ordered.append(f)

    for f in facilities:
        if not geo_ok(f) or f.name.lower() in seen:
            continue
        if keyword_all(f):
            ordered.append(f)

    if not ordered:
        return [f for f in facilities if geo_ok(f) and keyword_all(f)]

    return ordered


def _focus_synonym_hit(haystack_lower: str, focus: str) -> bool:
    focus_l = focus.lower()
    synonyms: List[str] = []
    if "oncology" in focus_l:
        synonyms.extend(["oncology", "cancer", "chemo", "tumor", "onco"])
    if "dialysis" in focus_l or "renal" in focus_l:
        synonyms.extend(["dialysis", "nephro", "kidney", "hemodialysis"])
    if "trauma" in focus_l or "emergency" in focus_l:
        synonyms.extend(["trauma", "emergency", "icu", "24/7", "24x7"])
    return any(s in haystack_lower for s in synonyms)


def _matched_reasons(query: str, facility) -> List[str]:
    q = query.lower()
    reasons = []
    for item in facility.specialties + facility.procedures + facility.capabilities:
        if any(token in item.lower() for token in q.split()):
            reasons.append(item)
        if len(reasons) >= 4:
            break
    if not reasons and facility.description:
        reasons.append(facility.description[:160])
    return reasons


def _create_trace(payload: SearchRequest, result_count: int):
    dbx_state = validate_databricks_config()
    if mlflow is None:
        return {
            "trace_id": "mlflow-not-installed",
            "result_count": str(result_count),
            "databricks_ready": str(dbx_state["ready"]),
        }

    if settings.mlflow_tracking_uri:
        mlflow.set_tracking_uri(settings.mlflow_tracking_uri)
    if settings.mlflow_experiment_name:
        mlflow.set_experiment(settings.mlflow_experiment_name)

    try:
        with mlflow.start_run(run_name="facility-query") as run:
            mlflow.log_param("query", payload.query[:200])
            mlflow.log_param("state_filter", (payload.state or "")[:80])
            mlflow.log_param("city_filter", (payload.city or "")[:80])
            mlflow.log_param("mode", payload.mode)
            mlflow.log_param("databricks_ready", str(dbx_state["ready"]))
            mlflow.log_metric("result_count", result_count)
            return {
                "trace_id": run.info.run_id,
                "result_count": str(result_count),
                "databricks_ready": str(dbx_state["ready"]),
            }
    except Exception:  # pragma: no cover - never expose stack
        logger.warning("mlflow trace failed", exc_info=True)
        return {
            "trace_id": "mlflow-trace-unavailable",
            "result_count": str(result_count),
            "databricks_ready": str(dbx_state["ready"]),
        }
