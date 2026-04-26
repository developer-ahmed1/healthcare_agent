"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, MapPin, Search, Sparkles } from "lucide-react";
import { Button } from "./ui/button";
import { cn } from "../lib/utils";
import type { SearchMode } from "../lib/types";

const STATES = [
  "",
  "Andhra Pradesh",
  "Bihar",
  "Delhi",
  "Gujarat",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Tamil Nadu",
  "Telangana",
  "Uttar Pradesh",
  "West Bengal",
];

export type SearchBarValues = {
  q: string;
  state: string;
  city: string;
  mode: SearchMode;
};

export function SearchBar({
  initial,
  size = "lg",
  navigateTo = "/results",
  onSubmit,
  className,
}: {
  initial?: Partial<SearchBarValues>;
  size?: "md" | "lg";
  navigateTo?: string;
  onSubmit?: (values: SearchBarValues) => void;
  className?: string;
}) {
  const router = useRouter();
  const [q, setQ] = useState(initial?.q ?? "");
  const [state, setState] = useState(initial?.state ?? "");
  const [city, setCity] = useState(initial?.city ?? "");
  const [mode, setMode] = useState<SearchMode>(initial?.mode ?? "smart");
  const [detecting, setDetecting] = useState(false);

  useEffect(() => {
    if (initial?.q !== undefined) setQ(initial.q);
    if (initial?.state !== undefined) setState(initial.state);
    if (initial?.city !== undefined) setCity(initial.city);
    if (initial?.mode !== undefined) setMode(initial.mode);
  }, [initial?.q, initial?.state, initial?.city, initial?.mode]);

  function detectLocation() {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    setDetecting(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const r = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos.coords.latitude}&lon=${pos.coords.longitude}`,
            { headers: { Accept: "application/json" } }
          );
          if (r.ok) {
            const data = await r.json();
            const a = data.address || {};
            if (a.state) setState(a.state);
            if (a.city || a.town || a.village) setCity(a.city || a.town || a.village);
          }
        } catch {
          /* swallow — geolocation is optional */
        } finally {
          setDetecting(false);
        }
      },
      () => setDetecting(false),
      { timeout: 6000 }
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = q.trim();
    if (!trimmed) return;
    const values = { q: trimmed, state: state.trim(), city: city.trim(), mode };
    if (onSubmit) {
      onSubmit(values);
      return;
    }
    const params = new URLSearchParams();
    params.set("q", values.q);
    if (values.state) params.set("state", values.state);
    if (values.city) params.set("city", values.city);
    if (values.mode !== "smart") params.set("mode", values.mode);
    router.push(`${navigateTo}?${params.toString()}`);
  }

  const isLg = size === "lg";

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "surface flex flex-col gap-3 p-3 md:flex-row md:items-stretch md:gap-2 md:p-2.5",
        className
      )}
    >
      <div className="flex flex-1 items-center gap-2.5 rounded-xl bg-[var(--color-surface-2)] px-3.5">
        <Search className="h-4.5 w-4.5 flex-none text-[var(--color-text-muted)]" />
        <input
          aria-label="Search facilities"
          placeholder="Try: emergency surgery, ICU in Bihar, dialysis 24/7…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className={cn(
            "h-12 flex-1 bg-transparent text-sm text-white placeholder:text-[var(--color-text-dim)] outline-none focus:outline-none",
            isLg && "md:h-14 md:text-base"
          )}
          maxLength={300}
        />
      </div>

      <div className="flex items-center gap-2 rounded-xl bg-[var(--color-surface-2)] px-2.5">
        <MapPin className="h-4 w-4 flex-none text-[var(--color-text-muted)]" />
        <select
          aria-label="State filter"
          value={state}
          onChange={(e) => setState(e.target.value)}
          className="h-12 min-w-[140px] cursor-pointer appearance-none bg-transparent pr-1 text-sm text-white outline-none md:h-14"
        >
          {STATES.map((s) => (
            <option key={s} value={s} className="bg-[var(--color-surface)] text-white">
              {s || "All states"}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={detectLocation}
          title="Detect my location"
          disabled={detecting}
          className="focus-ring inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-white/5 hover:text-white"
        >
          {detecting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      <Button type="submit" size={isLg ? "lg" : "md"} className="md:px-7">
        <Search className="h-4 w-4" />
        Find Trusted Facilities
      </Button>
    </form>
  );
}
