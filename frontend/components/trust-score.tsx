"use client";

import { CheckCircle2, ShieldAlert, ShieldCheck, ShieldX } from "lucide-react";
import { cn } from "../lib/utils";
import { trustTone } from "../lib/trust";
import type { TrustScore as TrustScoreType, TrustStatus } from "../lib/types";

const StatusIcon: Record<TrustStatus, typeof ShieldCheck> = {
  trusted: ShieldCheck,
  needs_verification: ShieldAlert,
  high_risk: ShieldX,
};

export function TrustBar({ score, status }: { score: number; status: TrustStatus }) {
  const tone = trustTone(score, status);
  const pct = Math.max(0, Math.min(100, Math.round(score * 100)));
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className={cn("font-medium", tone.color)}>{tone.label}</span>
        <span className="font-mono text-[var(--color-text-muted)]">{pct}/100</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/8">
        <div
          className={cn("h-full rounded-full bg-gradient-to-r transition-[width] duration-500", tone.bar)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function TrustBadge({ trust }: { trust: TrustScoreType }) {
  const tone = trustTone(trust.trust_score, trust.status);
  const Icon = StatusIcon[trust.status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium",
        tone.bg,
        tone.color,
        tone.ring
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      <span className="capitalize">{tone.label}</span>
    </span>
  );
}

export function TrustGauge({ score, status }: { score: number; status: TrustStatus }) {
  const tone = trustTone(score, status);
  const pct = Math.max(0, Math.min(1, score));
  const dash = 2 * Math.PI * 36;
  const offset = dash * (1 - pct);
  const colorMap: Record<string, string> = {
    "Trusted": "#3ad29f",
    "Needs verification": "#fbbf24",
    "Low trust": "#f87171",
  };
  const stroke = colorMap[tone.label] || "#3ad29f";

  return (
    <div className="relative inline-flex h-24 w-24 items-center justify-center">
      <svg width="96" height="96" viewBox="0 0 96 96" className="-rotate-90">
        <circle cx="48" cy="48" r="36" stroke="rgba(255,255,255,0.08)" strokeWidth="8" fill="none" />
        <circle
          cx="48"
          cy="48"
          r="36"
          stroke={stroke}
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={dash}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 700ms ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-semibold tabular-nums">{Math.round(pct * 100)}</span>
        <span className="text-[10px] uppercase tracking-wider text-[var(--color-text-muted)]">Trust</span>
      </div>
    </div>
  );
}

export function TrustScoreCheck({ children }: { children: string }) {
  return (
    <div className="flex items-start gap-2 text-sm">
      <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-emerald-300" />
      <span className="text-[var(--color-text-muted)]">{children}</span>
    </div>
  );
}
