"use client";

import { useEffect, useState } from "react";
import { Activity, Database, RefreshCw, ShieldCheck } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Card, SoftCard } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Skeleton } from "../../components/ui/skeleton";
import { ErrorBanner } from "../../components/ui/error-banner";
import { ApiError, getConfigStatus, getDiagnostics } from "../../lib/api";
import type { ConfigStatus, DiagnosticsResponse } from "../../lib/types";

export default function AdminPage() {
  const [config, setConfig] = useState<ConfigStatus | null>(null);
  const [verify, setVerify] = useState<DiagnosticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [c, v] = await Promise.all([getConfigStatus(), getDiagnostics()]);
      setConfig(c);
      setVerify(v);
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e.message
          : "Could not reach diagnostics. Make sure the API is running."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-12 pt-6 md:px-6">
      <Card className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 px-2.5 py-1 text-[11px] font-medium text-rose-200 ring-1 ring-rose-400/30">
            Internal · hidden route
          </span>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight md:text-3xl">
            Admin diagnostics
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[var(--color-text-muted)]">
            Live SQL warehouse, Unity Catalog and Mosaic Vector Search checks. Use this before
            demos to confirm connectivity. Not linked from the main UI.
          </p>
        </div>
        <Button variant="secondary" onClick={load} disabled={loading}>
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh checks
        </Button>
      </Card>

      {error ? (
        <div className="mt-4">
          <ErrorBanner message={error} />
        </div>
      ) : null}

      <section className="mt-5 grid gap-4 md:grid-cols-3">
        <DiagCard
          icon={Database}
          title="SQL warehouse"
          status={verify?.sql?.ok}
          loading={loading}
          detail={
            verify?.sql?.ok
              ? "SELECT 1 succeeded"
              : ((verify?.sql?.error as string) || "Not connected")
          }
        />
        <DiagCard
          icon={Activity}
          title="Unity silver"
          status={verify?.unity_silver?.ok}
          loading={loading}
          detail={
            verify?.unity_silver?.ok
              ? "Row count probe ok"
              : ((verify?.unity_silver?.error as string) || "Not configured")
          }
        />
        <DiagCard
          icon={ShieldCheck}
          title="Vector search"
          status={verify?.vector_search?.ok}
          loading={loading}
          detail={
            verify?.vector_search?.ok
              ? `${(verify?.vector_search?.row_count as number) ?? 0} rows returned`
              : ((verify?.vector_search?.error as string) || "Not configured")
          }
        />
      </section>

      <section className="mt-5 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold">Configuration (redacted)</h2>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            Tokens are never returned by the API. Missing values appear in the validation list.
          </p>
          {loading ? (
            <div className="mt-4 space-y-2">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-3 w-full" />
              ))}
            </div>
          ) : (
            <SoftCard className="mt-4 max-h-[420px] overflow-auto p-3 text-[12px]">
              <table className="w-full text-left">
                <tbody>
                  {config?.config &&
                    Object.entries(config.config).map(([k, v]) => (
                      <tr key={k} className="border-b border-white/5 last:border-0">
                        <td className="py-1.5 pr-3 font-mono text-[11px] text-[var(--color-text-muted)]">
                          {k}
                        </td>
                        <td className="py-1.5 font-mono text-[11px] text-white/85">
                          {String(v)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
              {config?.validation?.missing && config.validation.missing.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {config.validation.missing.map((m) => (
                    <Badge key={m} tone="warn">
                      missing: {m}
                    </Badge>
                  ))}
                </div>
              ) : (
                <Badge tone="trusted" className="mt-3">
                  All required values present
                </Badge>
              )}
            </SoftCard>
          )}
        </Card>

        <Card>
          <h2 className="text-lg font-semibold">Raw diagnostics payload</h2>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            The exact JSON returned by <code>/api/databricks/verify</code>.
          </p>
          {loading ? (
            <div className="mt-4 space-y-2">
              {Array.from({ length: 10 }).map((_, i) => (
                <Skeleton key={i} className="h-3 w-full" />
              ))}
            </div>
          ) : (
            <pre className="mt-4 max-h-[420px] overflow-auto rounded-xl bg-black/40 p-3 text-[11px] leading-relaxed text-blue-100 ring-1 ring-[var(--color-border)]">
{JSON.stringify(verify, null, 2)}
            </pre>
          )}
        </Card>
      </section>
    </div>
  );
}

function DiagCard({
  icon: Icon,
  title,
  status,
  loading,
  detail,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  status?: boolean;
  loading: boolean;
  detail?: string;
}) {
  const tone =
    status === undefined ? "neutral" : status ? "trusted" : "warn";
  return (
    <Card className="flex items-start gap-3">
      <span
        className={`inline-flex h-10 w-10 flex-none items-center justify-center rounded-xl ring-1 ${
          tone === "trusted"
            ? "bg-emerald-500/15 text-emerald-200 ring-emerald-400/30"
            : tone === "warn"
              ? "bg-amber-500/15 text-amber-200 ring-amber-400/30"
              : "bg-white/5 text-[var(--color-text-muted)] ring-[var(--color-border)]"
        }`}
      >
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold">{title}</h3>
          <Badge tone={tone}>
            {loading ? "checking…" : status ? "live" : status === false ? "down" : "unknown"}
          </Badge>
        </div>
        <p className="mt-1 line-clamp-2 text-xs text-[var(--color-text-muted)]" title={detail}>
          {loading ? "Running probe…" : detail || "—"}
        </p>
      </div>
    </Card>
  );
}
