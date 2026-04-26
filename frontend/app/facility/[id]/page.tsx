"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Info,
  MapPin,
  ShieldAlert,
  Stethoscope,
} from "lucide-react";
import { ChatAssistant } from "../../../components/chat-assistant";
import { ServiceIcon } from "../../../components/service-icon";
import { TrustBadge, TrustGauge, TrustBar } from "../../../components/trust-score";
import { Badge } from "../../../components/ui/badge";
import { Card, SoftCard } from "../../../components/ui/card";
import { ErrorBanner } from "../../../components/ui/error-banner";
import { Skeleton } from "../../../components/ui/skeleton";
import { ApiError, getFacility } from "../../../lib/api";
import { humanContradiction } from "../../../lib/trust";
import type { FacilityDetail } from "../../../lib/types";

export default function FacilityDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [data, setData] = useState<FacilityDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const ac = new AbortController();
    setLoading(true);
    getFacility(id, ac.signal)
      .then((d) => setData(d))
      .catch((e) => {
        if (e instanceof DOMException && e.name === "AbortError") return;
        setError(e instanceof ApiError ? e.message : "We couldn't load this facility.");
      })
      .finally(() => setLoading(false));
    return () => ac.abort();
  }, [id]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-12 pt-6 md:px-6">
      <div className="mb-4">
        <Link
          href="/results"
          className="focus-ring inline-flex items-center gap-1.5 text-xs text-[var(--color-text-muted)] hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to results
        </Link>
      </div>

      {error ? <ErrorBanner message={error} /> : null}

      {loading ? (
        <div className="grid gap-5 md:grid-cols-3">
          <Card className="md:col-span-2 space-y-3">
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-3 w-1/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-32 w-full" />
          </Card>
          <Card className="space-y-3">
            <Skeleton className="h-24 w-24 rounded-full" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-5/6" />
          </Card>
        </div>
      ) : data ? (
        <FacilityView f={data} />
      ) : null}

      <ChatAssistant facilityId={data?.facility_id} />
    </div>
  );
}

function FacilityView({ f }: { f: FacilityDetail }) {
  const services = [
    ...f.specialties.map((s) => ({ kind: "specialty", value: s })),
    ...f.procedures.map((s) => ({ kind: "procedure", value: s })),
    ...f.capabilities.map((s) => ({ kind: "capability", value: s })),
    ...f.equipment.map((s) => ({ kind: "equipment", value: s })),
  ];

  const claims = f.citations || [];
  const breakdown = computeBreakdown(f);

  return (
    <div className="space-y-5">
      <Card className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{f.name}</h1>
            <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-[var(--color-text-muted)]">
              <MapPin className="h-4 w-4" />
              {f.city || "Unknown city"}
              {f.state ? `, ${f.state}` : ""}
              {f.postcode ? ` · ${f.postcode}` : ""}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <TrustBadge trust={f.trust} />
              {f.facility_type ? <Badge tone="info">{f.facility_type}</Badge> : null}
              {f.number_doctors ? (
                <Badge tone="neutral" icon={<Stethoscope className="h-3 w-3" />}>
                  {Math.round(f.number_doctors)} doctors
                </Badge>
              ) : null}
            </div>
          </div>
          <div className="flex flex-col items-center">
            <TrustGauge score={f.trust.trust_score} status={f.trust.status} />
            <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
              CI {Math.round(f.trust.confidence_interval[0] * 100)}–
              {Math.round(f.trust.confidence_interval[1] * 100)}
            </p>
          </div>
        </div>

        {f.description ? (
          <p className="max-w-3xl text-sm leading-relaxed text-[var(--color-text-muted)] md:text-[15px]">
            {f.description}
          </p>
        ) : null}
      </Card>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h2 className="text-lg font-semibold">Services offered</h2>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            Extracted from facility reports. Hover an item to see its source claim.
          </p>
          {services.length === 0 ? (
            <p className="mt-3 text-sm text-[var(--color-text-muted)]">
              No structured services found in this report.
            </p>
          ) : (
            <div className="mt-4 grid gap-2 md:grid-cols-2">
              {services.slice(0, 30).map((s, i) => (
                <SoftCard
                  key={`${s.kind}-${i}-${s.value}`}
                  className="flex items-center gap-2.5 text-sm"
                >
                  <span className="inline-flex h-7 w-7 flex-none items-center justify-center rounded-lg bg-blue-500/15 text-blue-200 ring-1 ring-blue-400/30">
                    <ServiceIcon label={s.value} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-medium" title={s.value}>
                      {s.value}
                    </p>
                    <p className="text-[11px] uppercase tracking-wide text-[var(--color-text-dim)]">
                      {s.kind}
                    </p>
                  </div>
                </SoftCard>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <h2 className="text-lg font-semibold">Trust score breakdown</h2>
          <div className="mt-3 space-y-3">
            {breakdown.map((b) => (
              <div key={b.label}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-[var(--color-text-muted)]">{b.label}</span>
                  <span className="font-mono">{Math.round(b.value * 100)}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/8">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${b.tone}`}
                    style={{ width: `${Math.round(b.value * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 border-t border-[var(--color-border)] pt-4">
            <h3 className="text-sm font-semibold">Final score</h3>
            <div className="mt-2">
              <TrustBar score={f.trust.trust_score} status={f.trust.status} />
            </div>
          </div>
        </Card>
      </div>

      {f.trust.contradictions.length > 0 ? (
        <Card>
          <div className="flex items-start gap-3">
            <span className="inline-flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-amber-500/15 text-amber-200 ring-1 ring-amber-400/30">
              <ShieldAlert className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="text-lg font-semibold">Contradictions to verify</h2>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                Our agent flagged claims that don't have supporting evidence in this report.
              </p>
              <ul className="mt-3 space-y-2">
                {f.trust.contradictions.map((c) => (
                  <li
                    key={c}
                    className="flex items-start gap-2 rounded-xl bg-amber-500/8 px-3 py-2 text-sm text-amber-100/90 ring-1 ring-amber-400/20"
                  >
                    <Info className="mt-0.5 h-4 w-4 flex-none text-amber-300" />
                    <span>{humanContradiction(c)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Card>
      ) : null}

      <Card>
        <h2 className="text-lg font-semibold">Evidence & extracted claims</h2>
        <p className="mt-1 text-xs text-[var(--color-text-muted)]">
          Each claim links back to a sentence from the facility's report.
        </p>

        {claims.length === 0 ? (
          <p className="mt-4 text-sm text-[var(--color-text-muted)]">
            No claims could be extracted for this facility.
          </p>
        ) : (
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {claims.slice(0, 12).map((c) => (
              <li
                key={c.claim_id}
                className="surface-soft flex flex-col gap-1.5 p-3"
              >
                <div className="flex items-center justify-between">
                  <Badge tone="info" icon={<ServiceIcon label={c.value} />}>
                    {c.claim_type}
                  </Badge>
                  <span className="font-mono text-[11px] text-[var(--color-text-muted)]">
                    {Math.round(c.extraction_confidence * 100)}% confidence
                  </span>
                </div>
                <p className="text-sm font-medium">{c.value}</p>
                <p className="text-xs text-[var(--color-text-muted)]">
                  &ldquo;{c.evidence_sentence}&rdquo;
                </p>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-5 flex items-center justify-between text-xs text-[var(--color-text-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            All scores update as more reports arrive.
          </span>
          <Link href="/insights" className="inline-flex items-center gap-1 text-blue-300 hover:underline">
            How is this scored? <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      </Card>
    </div>
  );
}

function computeBreakdown(f: FacilityDetail) {
  const claims = f.citations || [];
  const avgConfidence = claims.length
    ? claims.reduce((s, c) => s + c.extraction_confidence, 0) / claims.length
    : 0;
  const corroboration = Math.min(1, claims.length / 8);
  const contradictionPenalty = Math.max(0, 1 - 0.2 * f.trust.contradictions.length);
  const completeness = Math.min(
    1,
    (f.specialties.length + f.procedures.length + f.capabilities.length) / 8
  );

  return [
    { label: "Evidence quality", value: avgConfidence, tone: "from-emerald-500 to-teal-400" },
    { label: "Corroboration depth", value: corroboration, tone: "from-blue-500 to-violet-400" },
    { label: "Profile completeness", value: completeness, tone: "from-violet-500 to-fuchsia-400" },
    { label: "Contradiction-free", value: contradictionPenalty, tone: "from-amber-500 to-orange-400" },
  ];
}
