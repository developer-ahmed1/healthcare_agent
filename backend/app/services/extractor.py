from typing import List

from app.models.schemas import ExtractedClaim, FacilityRecord


def extract_claims(record: FacilityRecord) -> List[ExtractedClaim]:
    claims: List[ExtractedClaim] = []
    i = 0

    def push(claim_type: str, value: str, confidence: float) -> None:
        nonlocal i
        sentence = _best_evidence(record, value)
        claims.append(
            ExtractedClaim(
                claim_id=f"{record.facility_id}-c{i}",
                facility_id=record.facility_id,
                claim_type=claim_type,
                value=value,
                extraction_confidence=confidence,
                evidence_sentence=sentence,
                evidence_span=(0, len(sentence)),
            )
        )
        i += 1

    for specialty in record.specialties:
        push("specialty", specialty, 0.82)
        if "anesth" in specialty.lower():
            push("anesthesiologist", specialty, 0.86)
        if "oncology" in specialty.lower():
            push("oncology", specialty, 0.9)
        if "dialysis" in specialty.lower() or "nephro" in specialty.lower():
            push("dialysis", specialty, 0.88)
        if "trauma" in specialty.lower() or "emergency" in specialty.lower():
            push("trauma", specialty, 0.85)

    for procedure in record.procedures:
        push("procedure", procedure, 0.8)
        proc = procedure.lower()
        if "appendectomy" in proc or "surgery" in proc:
            push("advanced_surgery", procedure, 0.84)

    for eq in record.equipment:
        push("equipment", eq, 0.76)
        eq_l = eq.lower()
        if "oxygen" in eq_l:
            push("oxygen_supply", eq, 0.9)
        if "icu" in eq_l or "ventilator" in eq_l:
            push("icu_support", eq, 0.85)
        if "operation theater" in eq_l or "ot" == eq_l.strip():
            push("operation_theater", eq, 0.88)

    for cap in record.capabilities:
        push("capability", cap, 0.78)
        cap_l = cap.lower()
        if "24/7" in cap_l or "24x7" in cap_l:
            push("availability_24_7", cap, 0.87)
        if "icu" in cap_l:
            push("icu", cap, 0.84)
        if "emergency" in cap_l or "trauma" in cap_l:
            push("trauma", cap, 0.83)
        if "surgery" in cap_l:
            push("advanced_surgery", cap, 0.81)

    if record.number_doctors and record.number_doctors > 0:
        push("staff_doctors_count", str(record.number_doctors), 0.9)
    return claims


def _best_evidence(record: FacilityRecord, value: str) -> str:
    fields = [record.description or ""] + record.capabilities + record.procedures + record.specialties
    for field in fields:
        if value.lower() in field.lower():
            return field
    return (record.description or value)[:220]
