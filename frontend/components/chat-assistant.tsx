"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Send, Sparkles, X } from "lucide-react";
import { Button } from "./ui/button";
import { askAssistant } from "../lib/api";
import { cn } from "../lib/utils";

type Msg = { role: "user" | "assistant"; content: string };

export function ChatAssistant({ facilityId }: { facilityId?: string }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "Hi! I'm CareMap. Ask me about a facility, why it's trusted, or where to find emergency care.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollerRef.current) {
      scrollerRef.current.scrollTop = scrollerRef.current.scrollHeight;
    }
  }, [messages, open]);

  async function send() {
    const q = input.trim();
    if (!q || loading) return;
    setMessages((m) => [...m, { role: "user", content: q }]);
    setInput("");
    setLoading(true);
    try {
      const res = await askAssistant(q, facilityId ? { facility_id: facilityId } : undefined);
      setMessages((m) => [...m, { role: "assistant", content: res.answer }]);
    } catch (err) {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content:
            "I couldn't reach the trust service. Please try again in a moment, or refine your question.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        aria-label="Open assistant"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "focus-ring fixed bottom-5 right-5 z-40 inline-flex h-13 items-center gap-2 rounded-full bg-gradient-to-br from-[var(--color-brand)] to-[var(--color-brand-2)] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition-all hover:scale-[1.02] md:bottom-6 md:right-6"
        )}
      >
        <Sparkles className="h-4 w-4" />
        <span>Ask CareMap</span>
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-end justify-end bg-black/40 px-4 pb-24 backdrop-blur-sm md:items-end md:pb-6 md:pr-6">
          <div
            role="dialog"
            aria-label="CareMap assistant"
            className="surface flex h-[70vh] w-full max-w-md flex-col overflow-hidden p-0 md:h-[560px]"
          >
            <header className="flex items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface-2)] px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--color-brand)] to-[var(--color-brand-2)]">
                  <Bot className="h-4 w-4 text-white" />
                </span>
                <div className="leading-tight">
                  <p className="text-sm font-semibold">CareMap assistant</p>
                  <p className="text-[11px] text-[var(--color-text-muted)]">
                    Grounded in your dataset and trust scores
                  </p>
                </div>
              </div>
              <button
                aria-label="Close assistant"
                onClick={() => setOpen(false)}
                className="focus-ring inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-white/5 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </header>

            <div ref={scrollerRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={cn(
                    "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                    m.role === "user"
                      ? "ml-auto bg-blue-500/20 text-white ring-1 ring-blue-400/30"
                      : "bg-white/4 text-[var(--color-text)] ring-1 ring-[var(--color-border)]"
                  )}
                >
                  {m.content}
                </div>
              ))}
              {loading ? (
                <div className="bg-white/4 ring-1 ring-[var(--color-border)] inline-flex items-center gap-2 rounded-2xl px-3.5 py-2.5 text-sm text-[var(--color-text-muted)]">
                  <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-blue-400" />
                  Thinking…
                </div>
              ) : null}
            </div>

            <form
              className="flex items-center gap-2 border-t border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 py-3"
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Why is this facility trusted? Show ICU near me…"
                maxLength={400}
                className="h-10 flex-1 rounded-xl bg-[var(--color-surface)] px-3 text-sm text-white placeholder:text-[var(--color-text-dim)] outline-none ring-1 ring-[var(--color-border)] focus-ring"
              />
              <Button type="submit" size="icon" disabled={loading || !input.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
