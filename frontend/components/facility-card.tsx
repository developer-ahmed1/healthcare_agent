"use client";

import Link from "next/link";
import { ArrowRight, MapPin, ShieldAlert } from "lucide-react";
import { ServiceIcon } from "./service-icon";
import { TrustBadge, TrustBar } from "./trust-score";
import { Badge } from "./ui/badge";
import type { Facility } from "../lib/types";
import { humanContradiction } from "../lib/trust";

export function FacilityCard({ facility }: { facility: Facility }) {
  const t = facility.trust;
  const reasons = facility.matched_reasons.slice(0, 4);
  const summary =
    facility.citations?.[0]?.evidence_sentence?.trim() ||
    facility.matched_reasons[0] ||
    "Verified facility profile available with extracted clinical claims and trust analysis.";

  return (
    <Link
      href={`/facility/${encodeURIComponent(facility.facility_id)}`}
      className="surface group focus-ring relative flex h-full flex-col gap-4 p-5 transition-all hover:border-blue-400/30 hover:shadow-blue-500/10"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-base font-semibold text-white md:text-lg">
            {facility.name}
          </h3>
          <p className="mt-1 inline-flex items-center gap-1 text-xs text-[var(--color-text-muted)]">
            <MapPin className="h-3 w-3" />
            <span>
              {facility.city || "Unknown city"}
              {facility.state ? `, ${facility.state}` : ""}
            </span>
          </p>
        </div>
        <TrustBadge trust={t} />
      </div>

      <p className="line-clamp-2 text-sm leading-relaxed text-[var(--color-text-muted)]">
        {summary}
      </p>

      {reasons.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {reasons.map((r) => (
            <Badge key={r} tone="info" icon={<ServiceIcon label={r} />}>
              {r.length > 28 ? `${r.slice(0, 25)}…` : r}
            </Badge>
          ))}
        </div>
      ) : null}

      {t.contradictions.length > 0 ? (
        <div className="flex items-start gap-2 rounded-lg bg-amber-500/8 px-2.5 py-2 text-xs text-amber-200/90 ring-1 ring-amber-400/20">
          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 flex-none" />
          <span className="line-clamp-2">{humanContradiction(t.contradictions[0])}</span>
        </div>
      ) : null}

      <div className="mt-auto space-y-3">
        <TrustBar score={t.trust_score} status={t.status} />
        <div className="flex items-center justify-between text-xs text-[var(--color-text-muted)]">
          <span className="font-mono">
            CI {Math.round(t.confidence_interval[0] * 100)}–
            {Math.round(t.confidence_interval[1] * 100)}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-blue-200 transition-transform group-hover:translate-x-0.5">
            View profile <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
