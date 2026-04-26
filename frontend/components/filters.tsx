"use client";

import { Filter as FilterIcon } from "lucide-react";
import { Badge } from "./ui/badge";
import { ServiceIcon } from "./service-icon";
import { cn } from "../lib/utils";

export type FilterState = {
  trustMin: number;
  status: "any" | "trusted" | "needs_verification" | "high_risk";
  services: string[];
  sort: "best_match" | "highest_trust" | "name";
};

export const SERVICE_OPTIONS = [
  "ICU",
  "Surgery",
  "Emergency",
  "Oncology",
  "Dialysis",
  "Cardiac",
  "Eye",
  "Neuro",
];

export const SORTS: { id: FilterState["sort"]; label: string }[] = [
  { id: "best_match", label: "Best match" },
  { id: "highest_trust", label: "Highest trust" },
  { id: "name", label: "Name (A→Z)" },
];

export function Filters({
  value,
  onChange,
  count,
}: {
  value: FilterState;
  onChange: (next: FilterState) => void;
  count: number;
}) {
  function toggleService(s: string) {
    const has = value.services.includes(s);
    onChange({
      ...value,
      services: has ? value.services.filter((x) => x !== s) : [...value.services, s],
    });
  }

  return (
    <aside className="surface space-y-5 p-5 md:sticky md:top-20">
      <div className="flex items-center justify-between">
        <div className="inline-flex items-center gap-2 text-sm font-semibold">
          <FilterIcon className="h-4 w-4" />
          Refine results
        </div>
        <span className="text-xs text-[var(--color-text-muted)]">{count} facilities</span>
      </div>

      <section className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[var(--color-text-muted)]">Trust score min</span>
          <span className="font-mono text-white">{Math.round(value.trustMin * 100)}+</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={Math.round(value.trustMin * 100)}
          onChange={(e) => onChange({ ...value, trustMin: Number(e.target.value) / 100 })}
          className="w-full accent-[var(--color-brand)]"
        />
      </section>

      <section className="space-y-2">
        <span className="block text-xs font-medium text-[var(--color-text-muted)]">Status</span>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "any", label: "Any", tone: "neutral" as const },
              { id: "trusted", label: "Trusted", tone: "trusted" as const },
              { id: "needs_verification", label: "Needs verification", tone: "warn" as const },
              { id: "high_risk", label: "High risk", tone: "risk" as const },
            ] as const
          ).map((s) => {
            const active = value.status === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onChange({ ...value, status: s.id })}
                className={cn(
                  "rounded-full px-3 py-1.5 text-[11px] font-medium transition-all",
                  active
                    ? "bg-blue-500/20 text-white ring-1 ring-blue-400/40"
                    : "bg-white/5 text-[var(--color-text-muted)] hover:text-white"
                )}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-2">
        <span className="block text-xs font-medium text-[var(--color-text-muted)]">Services</span>
        <div className="flex flex-wrap gap-1.5">
          {SERVICE_OPTIONS.map((s) => {
            const active = value.services.includes(s);
            return (
              <button
                key={s}
                type="button"
                onClick={() => toggleService(s)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-medium transition-all",
                  active
                    ? "bg-violet-500/20 text-white ring-1 ring-violet-400/40"
                    : "bg-white/5 text-[var(--color-text-muted)] hover:text-white"
                )}
              >
                <ServiceIcon label={s} />
                {s}
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-2">
        <span className="block text-xs font-medium text-[var(--color-text-muted)]">Sort by</span>
        <div className="flex flex-wrap gap-1.5">
          {SORTS.map((s) => {
            const active = value.sort === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onChange({ ...value, sort: s.id })}
                className={cn(
                  "rounded-full px-3 py-1.5 text-[11px] font-medium transition-all",
                  active
                    ? "bg-emerald-500/20 text-white ring-1 ring-emerald-400/40"
                    : "bg-white/5 text-[var(--color-text-muted)] hover:text-white"
                )}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </section>

      {(value.trustMin > 0 || value.status !== "any" || value.services.length > 0) && (
        <button
          type="button"
          onClick={() =>
            onChange({ trustMin: 0, status: "any", services: [], sort: value.sort })
          }
          className="text-xs text-blue-300 hover:underline"
        >
          Clear all filters
        </button>
      )}
    </aside>
  );
}

export function applyFilters<T extends { trust: { trust_score: number; status: FilterState["status"] | "any" }; matched_reasons?: string[] }>(
  items: T[],
  filters: FilterState
): T[] {
  let out = items.slice();
  if (filters.trustMin > 0) out = out.filter((f) => f.trust.trust_score >= filters.trustMin);
  if (filters.status !== "any") out = out.filter((f) => f.trust.status === filters.status);
  if (filters.services.length > 0) {
    out = out.filter((f) => {
      const hay = (f.matched_reasons || []).join(" ").toLowerCase();
      return filters.services.some((s) => hay.includes(s.toLowerCase()));
    });
  }
  if (filters.sort === "highest_trust") {
    out.sort((a, b) => b.trust.trust_score - a.trust.trust_score);
  } else if (filters.sort === "name") {
    out.sort((a: any, b: any) => String(a.name || "").localeCompare(String(b.name || "")));
  }
  return out;
}

export { Badge };
