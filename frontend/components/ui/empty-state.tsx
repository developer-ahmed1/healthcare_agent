import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="surface flex flex-col items-center gap-3 px-6 py-10 text-center">
      {Icon ? (
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 text-[var(--color-text-muted)]">
          <Icon className="h-6 w-6" />
        </span>
      ) : null}
      <h3 className="text-lg font-semibold">{title}</h3>
      {description ? (
        <p className="max-w-md text-sm text-[var(--color-text-muted)]">{description}</p>
      ) : null}
      {action}
    </div>
  );
}
