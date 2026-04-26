export type TrustStatus = "trusted" | "needs_verification" | "high_risk";

export type TrustScore = {
  trust_score: number;
  status: TrustStatus;
  contradictions: string[];
  confidence_interval: [number, number];
};

export type Citation = {
  claim_id: string;
  facility_id: string;
  claim_type: string;
  value: string;
  extraction_confidence: number;
  evidence_sentence: string;
};

export type Facility = {
  facility_id: string;
  name: string;
  city?: string | null;
  state?: string | null;
  trust: TrustScore;
  matched_reasons: string[];
  citations?: Citation[];
};

export type FacilityDetail = Facility & {
  postcode?: string | null;
  facility_type?: string | null;
  description?: string | null;
  specialties: string[];
  procedures: string[];
  equipment: string[];
  capabilities: string[];
  number_doctors?: number | null;
  latitude?: number | null;
  longitude?: number | null;
};

export type SearchResponse = {
  query: string;
  count: number;
  recommendations: Facility[];
  trace: Record<string, string>;
};

export type ConfigStatus = {
  config: Record<string, string>;
  validation: { ready: boolean; missing: string[] };
};

export type DiagnosticsResponse = {
  sql: { ok: boolean; [key: string]: unknown };
  unity_silver: { ok: boolean; [key: string]: unknown };
  vector_search: { ok: boolean; [key: string]: unknown };
  config_ok: boolean;
};

export type SearchMode = "smart" | "keyword";

export type SearchParams = {
  q: string;
  state: string;
  city: string;
  limit: number;
  mode: SearchMode;
  focus: string;
};
