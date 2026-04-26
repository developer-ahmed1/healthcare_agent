import logging
import re
from typing import Optional

from fastapi import APIRouter, Header, HTTPException, Path

from app.core.config import settings
from app.models.schemas import (
    AssistantRequest,
    AssistantResponse,
    AssistantSource,
    FacilityDetail,
    SearchRequest,
    SearchResponse,
    TrustScoreResult,
)
from app.services.databricks_integration import (
    redacted_connection_summary,
    validate_databricks_config,
)
from app.services.databricks_verify import verify_databricks_endpoints
from app.services.dataset_loader import load_facilities
from app.services.extractor import extract_claims
from app.services.reasoning import answer_question, search_facilities
from app.services.trust_scorer import score_claims

logger = logging.getLogger("caremap.api.routes")
router = APIRouter()

# Facility ids returned by the dataset loader look like "vf-123". Reject anything else
# to keep the path parameter from being abused.
FACILITY_ID_RE = re.compile(r"^vf-\d{1,7}$")


@router.get("/health")
def health():
    return {"status": "ok", "version": "0.2.0"}


@router.get("/config-status")
def config_status():
    return {
        "config": redacted_connection_summary(),
        "validation": validate_databricks_config(),
    }


@router.get("/databricks/verify")
def databricks_verify():
    """Live SQL + Unity silver + Vector Search checks (safe for demos)."""
    try:
        return verify_databricks_endpoints()
    except Exception as exc:  # pragma: no cover
        logger.exception("databricks/verify failed")
        return {"sql": {"ok": False, "error": "probe_failed"}, "unity_silver": {"ok": False}, "vector_search": {"ok": False}, "config_ok": False}


@router.post("/query", response_model=SearchResponse)
def query_facilities(payload: SearchRequest):
    try:
        return search_facilities(payload)
    except Exception:
        logger.exception("query failed for payload=%s", payload.model_dump())
        raise HTTPException(status_code=500, detail="query_failed")


@router.get("/facility/{facility_id}", response_model=FacilityDetail)
def facility_detail(facility_id: str = Path(..., max_length=40)):
    if not FACILITY_ID_RE.match(facility_id):
        raise HTTPException(status_code=404, detail="not_found")
    facilities = load_facilities()
    for f in facilities:
        if f.facility_id == facility_id:
            try:
                claims = extract_claims(f)
                trust: TrustScoreResult = score_claims(claims)
            except Exception:
                logger.exception("trust scoring failed for %s", facility_id)
                raise HTTPException(status_code=500, detail="scoring_failed")
            return FacilityDetail(
                facility_id=f.facility_id,
                name=f.name,
                city=f.city,
                state=f.state,
                postcode=f.postcode,
                facility_type=f.facility_type,
                description=f.description,
                specialties=f.specialties,
                procedures=f.procedures,
                equipment=f.equipment,
                capabilities=f.capabilities,
                number_doctors=f.number_doctors,
                latitude=f.latitude,
                longitude=f.longitude,
                trust=trust,
                matched_reasons=[],
                citations=claims[:24],
            )
    raise HTTPException(status_code=404, detail="not_found")


@router.post("/assistant", response_model=AssistantResponse)
def assistant(payload: AssistantRequest):
    try:
        result = answer_question(payload)
        return AssistantResponse(
            answer=result["answer"],
            sources=[AssistantSource(**s) for s in result.get("sources", [])],
        )
    except Exception:
        logger.exception("assistant failed for question='%s'", payload.question[:80])
        raise HTTPException(status_code=500, detail="assistant_failed")


@router.get("/admin/diagnostics")
def admin_diagnostics(authorization: Optional[str] = Header(default=None)):
    """Hidden diagnostics surface. Not linked from the main UI.

    Auth: requires `Authorization: Bearer <CAREMAP_ADMIN_TOKEN>`. If no env token is
    configured, the endpoint is closed (returns 404 to avoid revealing its existence).
    """
    expected = settings.admin_token
    if not expected:
        # Fail closed when the operator hasn't intentionally enabled this route.
        raise HTTPException(status_code=404, detail="not_found")

    provided = ""
    if authorization and authorization.lower().startswith("bearer "):
        provided = authorization[7:].strip()

    if not provided or not _safe_compare(provided, expected):
        raise HTTPException(status_code=404, detail="not_found")

    return {
        "verify": verify_databricks_endpoints(),
        "config": redacted_connection_summary(),
        "validation": validate_databricks_config(),
    }


def _safe_compare(a: str, b: str) -> bool:
    if len(a) != len(b):
        return False
    diff = 0
    for x, y in zip(a, b):
        diff |= ord(x) ^ ord(y)
    return diff == 0
