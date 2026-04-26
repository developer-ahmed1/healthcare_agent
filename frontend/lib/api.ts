import type {
  ConfigStatus,
  DiagnosticsResponse,
  FacilityDetail,
  SearchParams,
  SearchResponse,
} from "./types";

const API_BASE =
  (typeof process !== "undefined" && process.env.NEXT_PUBLIC_API_BASE) ||
  "http://127.0.0.1:8000/api";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 0) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: RequestInit & { signal?: AbortSignal } = {}
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    });
  } catch (err) {
    throw new ApiError("We couldn't reach the trust service. Please try again in a moment.", 0);
  }
  if (!res.ok) {
    let userMessage = "Something went wrong. Please try a different query.";
    if (res.status === 400) userMessage = "That query couldn't be processed. Try simpler terms.";
    if (res.status === 404) userMessage = "We couldn't find what you were looking for.";
    if (res.status === 429) userMessage = "You're moving fast! Please wait a moment and retry.";
    if (res.status >= 500) userMessage = "Our service is taking a breather. Please try again.";
    throw new ApiError(userMessage, res.status);
  }
  return (await res.json()) as T;
}

export async function searchFacilities(
  params: SearchParams,
  signal?: AbortSignal
): Promise<SearchResponse> {
  return request<SearchResponse>("/query", {
    method: "POST",
    signal,
    body: JSON.stringify({
      query: params.q,
      state: params.state.trim() || null,
      city: params.city.trim() || null,
      limit: Math.max(1, Math.min(25, Number(params.limit) || 8)),
      mode: params.mode,
      specialty_focus: params.focus.trim() || null,
    }),
  });
}

export async function getFacility(id: string, signal?: AbortSignal): Promise<FacilityDetail> {
  return request<FacilityDetail>(`/facility/${encodeURIComponent(id)}`, {
    method: "GET",
    signal,
  });
}

export async function getConfigStatus(signal?: AbortSignal): Promise<ConfigStatus> {
  return request<ConfigStatus>("/config-status", { signal });
}

export async function getDiagnostics(signal?: AbortSignal): Promise<DiagnosticsResponse> {
  return request<DiagnosticsResponse>("/databricks/verify", { signal });
}

export type AssistantMessage = { role: "user" | "assistant"; content: string };

export async function askAssistant(
  question: string,
  context?: { facility_id?: string },
  signal?: AbortSignal
): Promise<{ answer: string; sources: { facility_id: string; name: string }[] }> {
  return request("/assistant", {
    method: "POST",
    signal,
    body: JSON.stringify({ question, context: context || {} }),
  });
}
