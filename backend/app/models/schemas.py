from typing import Dict, List, Literal, Optional, Tuple

from pydantic import BaseModel, Field, field_validator


class FacilityRecord(BaseModel):
    facility_id: str
    name: str
    city: Optional[str] = None
    state: Optional[str] = None
    postcode: Optional[str] = None
    facility_type: Optional[str] = None
    description: Optional[str] = None
    specialties: List[str] = Field(default_factory=list)
    procedures: List[str] = Field(default_factory=list)
    equipment: List[str] = Field(default_factory=list)
    capabilities: List[str] = Field(default_factory=list)
    number_doctors: Optional[float] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None


class ExtractedClaim(BaseModel):
    claim_id: str
    facility_id: str
    claim_type: str
    value: str
    extraction_confidence: float
    evidence_sentence: str
    evidence_span: Tuple[int, int] = (0, 0)


class TrustScoreResult(BaseModel):
    trust_score: float
    status: Literal["trusted", "needs_verification", "high_risk"]
    contradictions: List[str]
    confidence_interval: Tuple[float, float]


class FacilityRecommendation(BaseModel):
    facility_id: str
    name: str
    city: Optional[str] = None
    state: Optional[str] = None
    trust: TrustScoreResult
    matched_reasons: List[str]
    citations: List[ExtractedClaim]


class FacilityDetail(BaseModel):
    facility_id: str
    name: str
    city: Optional[str] = None
    state: Optional[str] = None
    postcode: Optional[str] = None
    facility_type: Optional[str] = None
    description: Optional[str] = None
    specialties: List[str] = Field(default_factory=list)
    procedures: List[str] = Field(default_factory=list)
    equipment: List[str] = Field(default_factory=list)
    capabilities: List[str] = Field(default_factory=list)
    number_doctors: Optional[float] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    trust: TrustScoreResult
    matched_reasons: List[str] = Field(default_factory=list)
    citations: List[ExtractedClaim] = Field(default_factory=list)


class SearchRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=300)
    state: Optional[str] = Field(default=None, max_length=80)
    city: Optional[str] = Field(default=None, max_length=80)
    limit: int = Field(default=10, ge=1, le=25)
    mode: Literal["smart", "keyword"] = "smart"
    specialty_focus: Optional[str] = Field(default=None, max_length=40)

    @field_validator("query", "state", "city", "specialty_focus", mode="before")
    @classmethod
    def _strip_strings(cls, value):
        if isinstance(value, str):
            return value.strip()
        return value


class SearchResponse(BaseModel):
    query: str
    count: int
    recommendations: List[FacilityRecommendation]
    trace: Dict[str, str]


class AssistantRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=500)
    context: Dict[str, str] = Field(default_factory=dict)


class AssistantSource(BaseModel):
    facility_id: str
    name: str


class AssistantResponse(BaseModel):
    answer: str
    sources: List[AssistantSource]
