"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  CheckCircle2,
  Compass,
  Database,
  HeartPulse,
  Lightbulb,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { SearchBar } from "../components/search-bar";
import { ChatAssistant } from "../components/chat-assistant";

const PROMPTS = [
  { label: "Emergency surgery near me", q: "emergency surgery 24/7", state: "Bihar" },
  { label: "ICU hospitals in Bihar", q: "ICU ventilator critical care", state: "Bihar" },
  { label: "Dialysis centers", q: "dialysis hemodialysis nephrology", state: "" },
  { label: "Oncology programs", q: "oncology cancer chemotherapy", state: "" },
  { label: "Trauma 24/7", q: "trauma emergency 24/7", state: "Uttar Pradesh" },
  { label: "Eye emergency", q: "eye trauma ophthalmology", state: "" },
];

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "Trust scoring",
    body: "Each facility carries a transparent trust score with confidence intervals and contradiction checks.",
  },
  {
    icon: Database,
    title: "Databricks-grounded",
    body: "Smart retrieval blends Mosaic Vector Search and Unity Catalog SQL with the local 10k facility dataset.",
  },
  {
    icon: Lightbulb,
    title: "Plain-language insights",
    body: "Why a facility is trusted — explained without jargon, with a power-user advanced view.",
  },
];

export default function HomePage() {
  const router = useRouter();

  return (
    <>
      <section className="mx-auto w-full max-w-6xl px-4 pb-10 pt-10 md:px-6 md:pt-16">
        <div className="surface relative overflow-hidden p-6 md:p-10">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl" />
          <div className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-violet-500/20 blur-3xl" />

          <div className="relative animate-fade-in-slow">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-200 ring-1 ring-emerald-400/30">
              <Sparkles className="h-3 w-3" />
              Live · Databricks + agentic trust
            </span>
            <h1 className="text-gradient mt-4 max-w-3xl text-3xl font-semibold leading-tight tracking-tight md:text-5xl">
              Find healthcare you can <em className="not-italic">actually trust</em>.
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-[var(--color-text-muted)] md:text-base">
              CareMap reads thousands of facility reports, extracts clinical claims, and flags
              contradictions — so you can search, compare, and decide without surprises.
            </p>

            <div className="mt-6 md:mt-8">
              <SearchBar />
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs text-[var(--color-text-muted)]">Try:</span>
              {PROMPTS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    const params = new URLSearchParams();
                    params.set("q", p.q);
                    if (p.state) params.set("state", p.state);
                    router.push(`/results?${params.toString()}`);
                  }}
                  className="focus-ring rounded-full border border-[var(--color-border-strong)] bg-white/4 px-3 py-1.5 text-xs text-white/85 transition-colors hover:border-blue-400/40 hover:bg-blue-500/10 hover:text-white"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-4 text-xs text-[var(--color-text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> 10k+ facilities indexed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> Trust + contradiction analysis
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> Mosaic Vector Search ready
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pb-10 md:px-6">
        <div className="grid gap-3 md:grid-cols-3">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <article key={f.title} className="surface p-5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/15 text-blue-200 ring-1 ring-blue-400/30">
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <h3 className="mt-3 text-base font-semibold">{f.title}</h3>
                <p className="mt-1.5 text-sm text-[var(--color-text-muted)]">{f.body}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pb-12 md:px-6">
        <div className="surface flex flex-col items-start gap-4 p-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 ring-1 ring-emerald-400/30">
              <HeartPulse className="h-5 w-5 text-emerald-300" />
            </span>
            <div>
              <h3 className="text-base font-semibold md:text-lg">Specialized care discovery</h3>
              <p className="text-sm text-[var(--color-text-muted)]">
                Jump into pre-tuned flows for oncology, dialysis and trauma deserts.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/results?q=oncology%20cancer%20chemotherapy"
              className="focus-ring inline-flex items-center gap-1.5 rounded-full bg-white/6 px-3 py-1.5 text-xs font-medium ring-1 ring-[var(--color-border-strong)] hover:bg-white/12"
            >
              <Activity className="h-3.5 w-3.5" /> Oncology
            </Link>
            <Link
              href="/results?q=dialysis%20hemodialysis%20nephrology"
              className="focus-ring inline-flex items-center gap-1.5 rounded-full bg-white/6 px-3 py-1.5 text-xs font-medium ring-1 ring-[var(--color-border-strong)] hover:bg-white/12"
            >
              <Activity className="h-3.5 w-3.5" /> Dialysis
            </Link>
            <Link
              href="/results?q=emergency%20trauma%20icu"
              className="focus-ring inline-flex items-center gap-1.5 rounded-full bg-white/6 px-3 py-1.5 text-xs font-medium ring-1 ring-[var(--color-border-strong)] hover:bg-white/12"
            >
              <Activity className="h-3.5 w-3.5" /> Trauma & ICU
            </Link>
            <Link
              href="/architecture"
              className="focus-ring inline-flex items-center gap-1.5 rounded-full bg-blue-500/15 px-3 py-1.5 text-xs font-medium text-blue-200 ring-1 ring-blue-400/30 hover:bg-blue-500/25"
            >
              <Compass className="h-3.5 w-3.5" /> See architecture
            </Link>
          </div>
        </div>
      </section>

      <ChatAssistant />
    </>
  );
}
