"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Frown, Search } from "lucide-react";
import { SearchBar } from "../../components/search-bar";
import { FacilityCard } from "../../components/facility-card";
import { Filters, applyFilters, type FilterState } from "../../components/filters";
import { CardSkeleton } from "../../components/ui/skeleton";
import { EmptyState } from "../../components/ui/empty-state";
import { ErrorBanner } from "../../components/ui/error-banner";
import { ChatAssistant } from "../../components/chat-assistant";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { searchFacilities, ApiError } from "../../lib/api";
import type { Facility, SearchMode, SearchResponse } from "../../lib/types";
import Link from "next/link";

function ResultsInner() {
  const sp = useSearchParams();
  const router = useRouter();
  const q = sp.get("q") ?? "";
  const state = sp.get("state") ?? "";
  const city = sp.get("city") ?? "";
  const focus = sp.get("focus") ?? "";
  const mode = ((sp.get("mode") || "smart") as SearchMode) === "keyword" ? "keyword" : "smart";

  const [data, setData] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState<FilterState>({
    trustMin: 0,
    status: "any",
    services: [],
    sort: "best_match",
  });

  const abortRef = useRef<AbortController | null>(null);

  const run = useCallback(async () => {
    if (!q.trim()) {
      setData(null);
      return;
    }
    setLoading(true);
    setError("");
    abortRef.current?.abort();
    abortRef.current = new AbortController();
    try {
      const res = await searchFacilities(
        { q, state, city, focus, mode, limit: 20 },
        abortRef.current.signal
      );
      setData(res);
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      setError(e instanceof ApiError ? e.message : "Something went wrong. Please try again.");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [q, state, city, focus, mode]);

  useEffect(() => {
    run();
    return () => abortRef.current?.abort();
  }, [run]);

  const filtered: Facility[] = useMemo(() => {
    return applyFilters(data?.recommendations ?? [], filters);
  }, [data, filters]);

  const summaryLabel = useMemo(() => {
    const parts = [`"${q}"`];
    if (city) parts.push(`in ${city}`);
    if (state) parts.push(city ? `, ${state}` : `in ${state}`);
    return parts.join(" ");
  }, [q, state, city]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-12 pt-6 md:px-6">
      <div className="mb-4 flex items-center justify-between text-xs text-[var(--color-text-muted)]">
        <Link href="/" className="focus-ring inline-flex items-center gap-1.5 hover:text-white">
          <ArrowLeft className="h-3.5 w-3.5" /> Home
        </Link>
        {data?.trace?.databricks_ready ? (
          <span className="inline-flex items-center gap-1.5">
            <Badge tone={data.trace.databricks_ready === "True" ? "trusted" : "warn"}>
              {data.trace.databricks_ready === "True"
                ? "Databricks: live"
                : "Databricks: dataset only"}
            </Badge>
          </span>
        ) : null}
      </div>

      <SearchBar
        size="md"
        initial={{ q, state, city, mode }}
        navigateTo="/results"
        className="mb-6"
      />

      {q ? (
        <div className="mb-4 flex flex-wrap items-baseline gap-2">
          <h1 className="text-xl font-semibold tracking-tight md:text-2xl">
            Results for {summaryLabel}
          </h1>
          {data && !loading ? (
            <span className="text-sm text-[var(--color-text-muted)]">
              · showing {filtered.length} of {data.count}
            </span>
          ) : null}
        </div>
      ) : null}

      {error ? (
        <div className="mb-4">
          <ErrorBanner message={error} />
        </div>
      ) : null}

      <div className="grid gap-5 md:grid-cols-[280px_1fr]">
        <Filters value={filters} onChange={setFilters} count={filtered.length} />

        <section>
          {!q ? (
            <EmptyState
              icon={Search}
              title="Start a search"
              description="Try a natural-language query like 'emergency surgery 24/7 in Bihar' or 'oncology programs near Patna'."
              action={
                <Button onClick={() => router.push("/")} className="mt-2">
                  Back to home
                </Button>
              }
            />
          ) : loading ? (
            <div className="grid gap-4 md:grid-cols-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={Frown}
              title="No facilities matched"
              description="Try shorter terms, change the state filter, or relax the trust score minimum."
              action={
                <Button
                  variant="secondary"
                  onClick={() =>
                    setFilters({ trustMin: 0, status: "any", services: [], sort: "best_match" })
                  }
                  className="mt-2"
                >
                  Reset filters
                </Button>
              }
            />
          ) : (
            <div className="grid animate-fade-in gap-4 md:grid-cols-2">
              {filtered.map((f) => (
                <FacilityCard key={f.facility_id} facility={f} />
              ))}
            </div>
          )}
        </section>
      </div>

      <ChatAssistant />
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-6xl px-4 pt-8 md:px-6">
          <div className="surface p-6">Loading…</div>
        </div>
      }
    >
      <ResultsInner />
    </Suspense>
  );
}
