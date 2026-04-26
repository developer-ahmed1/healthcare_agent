import random
from typing import Dict, List, Tuple

from app.models.schemas import ExtractedClaim, TrustScoreResult

CRITICAL_RULES = [
    {
        "if_capability": "advanced_surgery",
        "requires_any": ["anesthesiologist", "operation_theater"],
        "penalty": 0.18,
        "code": "SURG_NO_ANESTHESIA",
    },
    {
        "if_capability": "icu",
        "requires_any": ["oxygen_supply", "staff_doctors_count"],
        "penalty": 0.15,
        "code": "ICU_NO_SUPPORT",
    },
    {
        "if_capability": "trauma",
        "requires_any": ["availability_24_7", "staff_doctors_count"],
        "penalty": 0.1,
        "code": "TRAUMA_NO_24_7_OR_STAFF",
    },
]


def bootstrap_interval(values: List[float], n: int = 400, alpha: float = 0.1) -> Tuple[float, float]:
    if not values:
        return (0.0, 0.0)
    means = []
    for _ in range(n):
        sample = [random.choice(values) for _ in values]
        means.append(sum(sample) / len(sample))
    means.sort()
    lo_idx = int((alpha / 2) * len(means))
    hi_idx = int((1 - alpha / 2) * len(means)) - 1
    return means[lo_idx], means[hi_idx]


def score_claims(claims: List[ExtractedClaim]) -> TrustScoreResult:
    by_type: Dict[str, List[ExtractedClaim]] = {}
    for c in claims:
        by_type.setdefault(c.claim_type, []).append(c)

    base = sum(c.extraction_confidence for c in claims) / max(1, len(claims))
    available_types = set(by_type.keys())
    contradictions: List[str] = []
    penalty = 0.0

    for rule in CRITICAL_RULES:
        if rule["if_capability"] in available_types:
            if not any(req in available_types for req in rule["requires_any"]):
                contradictions.append(rule["code"])
                penalty += rule["penalty"]

    corroboration_bonus = min(0.12, 0.02 * sum(1 for v in by_type.values() if len(v) > 1))
    trust_score = max(0.0, min(1.0, base + corroboration_bonus - penalty))
    interval = bootstrap_interval([c.extraction_confidence for c in claims])

    status = "trusted"
    if contradictions:
        status = "needs_verification"
    if trust_score < 0.45:
        status = "high_risk"

    return TrustScoreResult(
        trust_score=round(trust_score, 3),
        status=status,  # type: ignore[arg-type]
        contradictions=contradictions,
        confidence_interval=(round(interval[0], 3), round(interval[1], 3)),
    )
