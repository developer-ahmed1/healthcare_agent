import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

type Tone = "neutral" | "trusted" | "warn" | "risk" | "info" | "accent";

const tones: Record<Tone, string> = {
  neutral: "bg-white/6 text-[var(--color-text-muted)] ring-1 ring-[var(--color-border)]",
  trusted: "bg-emerald-500/10 text-emerald-200 ring-1 ring-emerald-400/30",
  warn: "bg-amber-500/10 text-amber-200 ring-1 ring-amber-400/30",
  risk: "bg-red-500/10 text-red-200 ring-1 ring-red-400/30",
  info: "bg-blue-500/10 text-blue-200 ring-1 ring-blue-400/30",
  accent: "bg-violet-500/10 text-violet-200 ring-1 ring-violet-400/30",
};

export function Badge({
  children,
  tone = "neutral",
  className,
  icon,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
  icon?: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium",
        tones[tone],
        className
      )}
    >
      {icon}
      {children}
    </span>
  );
}
