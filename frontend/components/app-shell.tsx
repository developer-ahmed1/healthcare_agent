"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, Compass, Lightbulb, Network, Search } from "lucide-react";
import { cn } from "../lib/utils";

const links = [
  { href: "/", label: "Home", icon: Search, exact: true },
  { href: "/results", label: "Discover", icon: Compass },
  { href: "/insights", label: "Insights", icon: Lightbulb },
  { href: "/architecture", label: "Architecture", icon: Network },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/";

  return (
    <div className="flex min-h-screen flex-col">
      <header className="glass sticky top-0 z-30 border-b border-[var(--color-border)]">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-6">
          <Link href="/" className="flex items-center gap-2.5 focus-ring rounded-md">
            <span className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--color-brand)] to-[var(--color-brand-2)] shadow-lg shadow-blue-500/30">
              <Activity className="h-5 w-5 text-white" strokeWidth={2.4} />
            </span>
            <span className="leading-tight">
              <span className="block text-base font-semibold tracking-tight">CareMap</span>
              <span className="block text-[11px] uppercase tracking-[0.18em] text-[var(--color-text-muted)]">
                Trusted healthcare AI
              </span>
            </span>
          </Link>
          <nav className="flex items-center gap-1" aria-label="Primary">
            {links.map((l) => {
              const active = l.exact ? pathname === l.href : pathname.startsWith(l.href);
              const Icon = l.icon;
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={cn(
                    "focus-ring inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
                    active
                      ? "border-blue-400/40 bg-blue-500/10 text-white"
                      : "border-transparent text-[var(--color-text-muted)] hover:border-[var(--color-border)] hover:bg-white/5 hover:text-white"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{l.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="flex-1 pb-16">{children}</main>

      <footer className="mt-8 border-t border-[var(--color-border)]">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-sm text-[var(--color-text-muted)] md:px-6">
          <span>© 2026 CareMap · Built for Hack-Nation: Serving A Nation</span>
          <span className="text-xs">
            Trust scoring is heuristic. Always confirm with the facility before treatment.
          </span>
        </div>
      </footer>
    </div>
  );
}
