import { AlertCircle } from "lucide-react";

export function ErrorBanner({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-xl border border-red-400/30 bg-red-500/10 px-3.5 py-3 text-sm text-red-100"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 flex-none text-red-300" />
      <span>{message}</span>
    </div>
  );
}
