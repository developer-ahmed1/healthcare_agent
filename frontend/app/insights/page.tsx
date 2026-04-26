"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  FileSearch,
  Layers,
  Lightbulb,
  Shield,
  Sparkles,
} from "lucide-react";
import { Card, SoftCard } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { ChatAssistant } from "../../components/chat-assistant";
import { cn } from "../../lib/utils";

const STEPS = [
  {
    icon: FileSearch,
    title: "1. Read the report",
    body: "We scan facility reports for sentence-level claims about specialties, equipment, capabilities and staff.",
    tone: "from-blue-500/30 to-blue-400/10 ring-blue-400/40",
  },
  {
    icon: Sparkles,
    title: "2. Extract with confidence",
    body: "Each claim gets an extraction confidence (0–100%) and the exact sentence it came from — no hallucinated facts.",
    tone: "from-violet-500/30 to-violet-400/10 ring-violet-400/40",
  },
  {
    icon: Shield,
    title: "3. Check for contradictions",
    body: "Critical rules ensure that 'advanced surgery' has anesthesia, 'ICU' has oxygen, and 'trauma' is staffed 24/7.",
    tone: "from-amber-500/30 to-amber-400/10 ring-amber-400/40",
  },
  {
    icon: Layers,
    title: "4. Combine into a trust score",
    body: "Average evidence × corroboration depth − contradiction penalty. We also report a confidence interval, not just a number.",
    tone: "from-emerald-500/30 to-emerald-400/10 ring-emerald-400/40",
  },
];

const RULES = [
  {
    code: "SURG_NO_ANESTHESIA",
    title: "Surgery without anesthesia evidence",
    body: "Advanced surgery is mentioned but neither anesthesiologist nor operation theater is listed.",
    penalty: "−18 points",
  },
  {
    code: "ICU_NO_SUPPORT",
    title: "ICU without oxygen / staff",
    body: "ICU is mentioned but oxygen supply or doctor count cannot be verified.",
    penalty: "−15 points",
  },
  {
    code: "TRAUMA_NO_24_7_OR_STAFF",
    title: "Trauma without 24/7 or staffing",
    body: "Trauma capability without 24/7 availability or visible staff numbers.",
    penalty: "−10 points",
  },
];

export default function InsightsPage() {
  const [advanced, setAdvanced] = useState(false);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-12 pt-6 md:px-6">
      <Card className="relative overflow-hidden">
        <div className="absolute -right-24 -top-20 h-56 w-56 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="relative flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-200 ring-1 ring-emerald-400/30">
              <Lightbulb className="h-3 w-3" />
              Explainability
            </span>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight md:text-3xl">
              How we calculate the trust score
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[var(--color-text-muted)] md:text-base">
              Trust is not a black box. Every facility score is built from observable evidence,
              corroboration depth, and rule-based contradiction checks — designed for clinicians,
              not just engineers.
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white/5 px-3 py-2 text-xs ring-1 ring-[var(--color-border-strong)]">
            <input
              type="checkbox"
              className="h-3.5 w-3.5 accent-blue-500"
              checked={advanced}
              onChange={(e) => setAdvanced(e.target.checked)}
            />
            <span className="font-medium">Advanced view</span>
          </label>
        </div>
      </Card>

      <section className="mt-5 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((s) => {
          const Icon = s.icon;
          return (
            <article
              key={s.title}
              className={cn(
                "rounded-2xl bg-gradient-to-b p-4 ring-1 backdrop-blur transition-transform hover:-translate-y-0.5",
                s.tone
              )}
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/15">
                <Icon className="h-4.5 w-4.5 text-white" />
              </span>
              <h3 className="mt-3 text-sm font-semibold">{s.title}</h3>
              <p className="mt-1.5 text-[13px] text-white/80">{s.body}</p>
            </article>
          );
        })}
      </section>

      <section className="mt-6 grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h2 className="text-lg font-semibold">Color coding at a glance</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            <ColorTile
              tone="trusted"
              title="Trusted"
              range="70–100"
              body="Strong evidence, multiple corroborated claims, no critical contradictions."
            />
            <ColorTile
              tone="warn"
              title="Needs verification"
              range="45–69"
              body="Mostly verifiable but missing key supports — call ahead before assuming services."
            />
            <ColorTile
              tone="risk"
              title="Low trust"
              range="< 45"
              body="Multiple contradictions or weak evidence. Use only in fallback scenarios."
            />
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold">A friendly score recipe</h2>
          <ol className="mt-3 space-y-3 text-sm">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-emerald-300" />
              <span>Average extraction confidence across all claims.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-emerald-300" />
              <span>+ a small bonus when multiple distinct claim types corroborate each other.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-emerald-300" />
              <span>− a penalty for each critical contradiction we detect.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-emerald-300" />
              <span>± uncertainty interval from a fast bootstrap of the underlying claims.</span>
            </li>
          </ol>
          {advanced ? (
            <SoftCard className="mt-4 font-mono text-[12px] leading-relaxed text-[var(--color-text-muted)]">
              <span className="text-emerald-300">trust</span> ={" "}
              <span>mean(claim.confidence)</span>
              <br />
              + <span>min(0.12, 0.02 × distinct_claim_types)</span>
              <br />
              − Σ <span>contradiction.penalty</span>
              <br />
              CI = <span>bootstrap(claim.confidence, n=400, α=0.1)</span>
            </SoftCard>
          ) : null}
        </Card>
      </section>

      <section className="mt-6">
        <h2 className="text-lg font-semibold">Contradiction rules</h2>
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">
          Rules that downgrade a score when a claim isn't supported by basic infrastructure or staff.
        </p>
        <ul className="mt-4 grid gap-3 md:grid-cols-3">
          {RULES.map((r) => (
            <li key={r.code} className="surface space-y-2 p-4">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/15 text-amber-200 ring-1 ring-amber-400/30">
                  <AlertTriangle className="h-3.5 w-3.5" />
                </span>
                <h3 className="text-sm font-semibold">{r.title}</h3>
              </div>
              <p className="text-[13px] text-[var(--color-text-muted)]">{r.body}</p>
              <div className="flex items-center justify-between text-[11px] uppercase tracking-wide text-[var(--color-text-dim)]">
                <Badge tone="warn">{r.penalty}</Badge>
                {advanced ? (
                  <code className="rounded bg-black/30 px-1.5 py-0.5 font-mono text-[10px]">{r.code}</code>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-6">
        <Card className="flex flex-col items-start gap-3 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h3 className="text-base font-semibold md:text-lg">Want to see the full agent flow?</h3>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
              Inspect the system architecture, data pipeline (bronze → silver) and class diagram.
            </p>
          </div>
          <a
            href="/architecture"
            className="focus-ring inline-flex items-center gap-1.5 rounded-full bg-blue-500/15 px-4 py-2 text-sm font-medium text-blue-200 ring-1 ring-blue-400/30 hover:bg-blue-500/25"
          >
            See architecture <ChevronRight className="h-4 w-4" />
          </a>
        </Card>
      </section>

      <ChatAssistant />
    </div>
  );
}

function ColorTile({
  tone,
  title,
  range,
  body,
}: {
  tone: "trusted" | "warn" | "risk";
  title: string;
  range: string;
  body: string;
}) {
  const map = {
    trusted: "from-emerald-500/20 to-emerald-400/5 ring-emerald-400/30 text-emerald-100",
    warn: "from-amber-500/20 to-amber-400/5 ring-amber-400/30 text-amber-100",
    risk: "from-red-500/20 to-red-400/5 ring-red-400/30 text-red-100",
  };
  return (
    <div className={cn("rounded-xl bg-gradient-to-b p-4 ring-1", map[tone])}>
      <div className="flex items-baseline justify-between">
        <h4 className="text-sm font-semibold">{title}</h4>
        <span className="font-mono text-[11px] text-white/70">{range}</span>
      </div>
      <p className="mt-2 text-[13px] text-white/85">{body}</p>
    </div>
  );
}
