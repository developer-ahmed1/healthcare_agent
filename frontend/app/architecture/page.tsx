"use client";

import { useState } from "react";
import { Layers, LineChart, Network } from "lucide-react";
import { Card } from "../../components/ui/card";
import {
  ClassDiagram,
  DataPipelineDiagram,
  SystemFlowDiagram,
} from "../../components/diagrams";
import { cn } from "../../lib/utils";

const TABS = [
  { id: "system", label: "System flow", icon: Network },
  { id: "data", label: "Data pipeline", icon: LineChart },
  { id: "class", label: "Class diagram", icon: Layers },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function ArchitecturePage() {
  const [tab, setTab] = useState<TabId>("system");

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-12 pt-6 md:px-6">
      <Card className="space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/10 px-2.5 py-1 text-[11px] font-medium text-violet-200 ring-1 ring-violet-400/30">
          Transparency
        </span>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
          How CareMap works under the hood
        </h1>
        <p className="max-w-2xl text-sm text-[var(--color-text-muted)] md:text-base">
          A clean look at the agent flow, the bronze→silver data pipeline, and the core data
          classes. Everything here mirrors the running system — no slides, no fiction.
        </p>
      </Card>

      <div className="mt-5 flex flex-wrap gap-2">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = t.id === tab;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                "focus-ring inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all",
                active
                  ? "border-blue-400/40 bg-blue-500/15 text-white shadow-lg shadow-blue-500/10"
                  : "border-[var(--color-border-strong)] bg-white/4 text-[var(--color-text-muted)] hover:bg-white/8 hover:text-white"
              )}
              aria-pressed={active}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      <Card className="mt-4 animate-fade-in">
        {tab === "system" ? (
          <>
            <h2 className="text-lg font-semibold">User → Agent → Trust</h2>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Reasoning agent fans out to vector search, Unity Catalog SQL and the trust engine,
              then logs to MLflow for traceability.
            </p>
            <div className="mt-5">
              <SystemFlowDiagram />
            </div>
          </>
        ) : tab === "data" ? (
          <>
            <h2 className="text-lg font-semibold">Bronze → Silver via Agent Bricks</h2>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Raw narrative reports are extracted into structured claims, validated with Pydantic
              rules, and persisted as a silver table for downstream scoring.
            </p>
            <div className="mt-5">
              <DataPipelineDiagram />
            </div>
          </>
        ) : (
          <>
            <h2 className="text-lg font-semibold">Core data model</h2>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Three small, opinionated classes carry the system from raw input to trust verdict.
            </p>
            <div className="mt-5">
              <ClassDiagram />
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
