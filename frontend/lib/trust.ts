import type { TrustStatus } from "./types";

export type TrustTone = {
  label: string;
  color: string; // tailwind text color
  bg: string; // tailwind background
  ring: string;
  bar: string;
};

export function trustTone(score: number, status?: TrustStatus): TrustTone {
  if (status === "high_risk" || score < 0.45) {
    return {
      label: "Low trust",
      color: "text-red-300",
      bg: "bg-red-500/10",
      ring: "ring-1 ring-red-400/30",
      bar: "from-red-500 to-rose-400",
    };
  }
  if (status === "needs_verification" || score < 0.7) {
    return {
      label: "Needs verification",
      color: "text-amber-200",
      bg: "bg-amber-500/10",
      ring: "ring-1 ring-amber-400/30",
      bar: "from-amber-500 to-yellow-400",
    };
  }
  return {
    label: "Trusted",
    color: "text-emerald-200",
    bg: "bg-emerald-500/10",
    ring: "ring-1 ring-emerald-400/30",
    bar: "from-emerald-500 to-teal-400",
  };
}

const HUMAN_CONTRADICTIONS: Record<string, string> = {
  SURG_NO_ANESTHESIA: "Lists advanced surgery but no evidence of anesthesia or operation theater.",
  ICU_NO_SUPPORT: "Mentions ICU but no oxygen supply or staffed doctors evidence.",
  TRAUMA_NO_24_7_OR_STAFF: "Trauma capability without 24/7 availability or staff evidence.",
};

export function humanContradiction(code: string): string {
  return HUMAN_CONTRADICTIONS[code] || code.replace(/_/g, " ").toLowerCase();
}
