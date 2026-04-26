"use client";

import {
  Activity,
  Brain,
  Database,
  FileSearch,
  Layers,
  LineChart,
  Network,
  Search,
  Server,
  Shield,
  Sparkles,
  User,
  type LucideIcon,
} from "lucide-react";
import { cn } from "../lib/utils";

type NodeProps = {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  tone?: "blue" | "violet" | "emerald" | "amber" | "rose" | "sky";
  className?: string;
};

const toneMap: Record<NonNullable<NodeProps["tone"]>, string> = {
  blue: "from-blue-500/30 to-blue-400/10 ring-blue-400/40 text-blue-100",
  violet: "from-violet-500/30 to-violet-400/10 ring-violet-400/40 text-violet-100",
  emerald: "from-emerald-500/30 to-emerald-400/10 ring-emerald-400/40 text-emerald-100",
  amber: "from-amber-500/30 to-amber-400/10 ring-amber-400/40 text-amber-100",
  rose: "from-rose-500/30 to-rose-400/10 ring-rose-400/40 text-rose-100",
  sky: "from-sky-500/30 to-sky-400/10 ring-sky-400/40 text-sky-100",
};

function Node({ icon: Icon, title, subtitle, tone = "blue", className }: NodeProps) {
  return (
    <div
      className={cn(
        "group relative flex flex-col items-start gap-2 rounded-2xl bg-gradient-to-br p-4 ring-1 backdrop-blur transition-transform hover:-translate-y-0.5",
        toneMap[tone],
        className
      )}
    >
      <div className="inline-flex items-center gap-2">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/15">
          <Icon className="h-4 w-4" />
        </span>
        <span className="text-sm font-semibold leading-tight">{title}</span>
      </div>
      {subtitle ? <p className="text-[11px] text-white/70">{subtitle}</p> : null}
    </div>
  );
}

function Connector({ direction = "horizontal" as "horizontal" | "vertical", label }: { direction?: "horizontal" | "vertical"; label?: string }) {
  if (direction === "vertical") {
    return (
      <div className="flex flex-col items-center justify-center py-2">
        <div className="h-8 w-px bg-gradient-to-b from-blue-400/60 to-violet-400/30" />
        {label ? (
          <span className="my-1 rounded-full bg-white/5 px-2 py-0.5 text-[10px] text-[var(--color-text-muted)] ring-1 ring-[var(--color-border)]">
            {label}
          </span>
        ) : null}
        <div className="h-8 w-px bg-gradient-to-b from-violet-400/30 to-emerald-400/40" />
      </div>
    );
  }
  return (
    <div className="flex items-center justify-center px-1.5">
      <div className="h-px w-6 bg-gradient-to-r from-blue-400/60 to-violet-400/40" />
      <span className="mx-1.5 text-[10px] text-[var(--color-text-muted)]">{label}</span>
      <div className="h-px w-6 bg-gradient-to-r from-violet-400/40 to-emerald-400/40" />
    </div>
  );
}

export function SystemFlowDiagram() {
  return (
    <div className="space-y-3">
      <div className="grid gap-3 md:grid-cols-3">
        <Node icon={User} title="User · web/mobile" subtitle="Mobile-first React UI" tone="sky" />
        <Connector direction="horizontal" label="HTTPS / JSON" />
        <Node icon={Server} title="API gateway" subtitle="FastAPI · CORS-locked" tone="blue" />
      </div>
      <Connector direction="vertical" label="Reasoning agent orchestrates" />
      <div className="grid gap-3 md:grid-cols-3">
        <Node icon={Search} title="Vector search" subtitle="Mosaic AI · semantic match" tone="violet" />
        <Node icon={Database} title="Unity Catalog SQL" subtitle="Silver claims table" tone="emerald" />
        <Node icon={Shield} title="Trust scoring engine" subtitle="Rules + bootstrap CI" tone="amber" />
      </div>
      <Connector direction="vertical" />
      <div className="grid gap-3 md:grid-cols-2">
        <Node icon={Brain} title="Validator agent" subtitle="Contradiction detection" tone="rose" />
        <Node icon={LineChart} title="MLflow 3 tracing" subtitle="Run id, metrics, params" tone="sky" />
      </div>
    </div>
  );
}

export function DataPipelineDiagram() {
  return (
    <div className="space-y-3">
      <div className="grid gap-3 md:grid-cols-3">
        <Node icon={FileSearch} title="Ingestion" subtitle="Excel + crawled reports" tone="sky" />
        <Connector direction="horizontal" label="Raw → Bronze" />
        <Node icon={Database} title="Bronze" subtitle="Raw narrative reports" tone="blue" />
      </div>
      <Connector direction="vertical" label="Agent Bricks extraction" />
      <div className="grid gap-3 md:grid-cols-3">
        <Node icon={Sparkles} title="Extraction agent" subtitle="Sentence-level claims" tone="violet" />
        <Connector direction="horizontal" label="Validator" />
        <Node icon={Shield} title="Pydantic validator" subtitle="Schema + rules" tone="amber" />
      </div>
      <Connector direction="vertical" label="Approved claims → Silver" />
      <div className="grid gap-3 md:grid-cols-2">
        <Node icon={Layers} title="Silver" subtitle="Structured claims" tone="emerald" />
        <Node icon={Activity} title="Trust scorer" subtitle="Per-facility verdict" tone="rose" />
      </div>
    </div>
  );
}

export function ClassDiagram() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {(
        [
          {
            name: "FacilityRecord",
            tone: "blue",
            fields: ["facility_id: str", "report_text: str", "metadata: dict"],
            methods: ["+ load_from_row()"],
          },
          {
            name: "ExtractedClaim",
            tone: "violet",
            fields: ["claim_type: str", "extraction_confidence: float", "evidence_sentence: str"],
            methods: ["+ to_citation()"],
          },
          {
            name: "TrustScorer",
            tone: "emerald",
            fields: ["rules: list", "weight: float"],
            methods: ["+ score_facility(claims)", "+ compute_contradictions()"],
          },
        ] as const
      ).map((c, i) => (
        <div
          key={c.name}
          className={cn(
            "rounded-2xl bg-gradient-to-b p-4 ring-1",
            toneMap[c.tone as keyof typeof toneMap]
          )}
        >
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold">{c.name}</h4>
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] uppercase tracking-wide">
              {i === 0 ? "input" : i === 1 ? "intermediate" : "engine"}
            </span>
          </div>
          <div className="mt-3 space-y-1 text-[12px] font-mono text-white/85">
            {c.fields.map((f) => (
              <div key={f}>· {f}</div>
            ))}
          </div>
          <div className="mt-3 border-t border-white/10 pt-2 text-[12px] font-mono text-white/85">
            {c.methods.map((m) => (
              <div key={m}>{m}</div>
            ))}
          </div>
          {i < 2 ? (
            <div className="mt-3 inline-flex items-center gap-1 text-[11px] text-white/70">
              <Network className="h-3 w-3" /> → {i === 0 ? "ExtractedClaim" : "TrustScorer"}
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

export const Diagrams = {
  SystemFlow: SystemFlowDiagram,
  DataPipeline: DataPipelineDiagram,
  Class: ClassDiagram,
};
