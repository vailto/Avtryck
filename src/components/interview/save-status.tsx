"use client";

import { AlertTriangle, Check, CloudOff, Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";
import type { SaveState } from "./use-interview-doc";

const time = new Intl.DateTimeFormat("sv-SE", { hour: "2-digit", minute: "2-digit" });

/** Tydlig sparstatus. Visar bara "Sparat" när servern har bekräftat sparningen. */
export function SaveStatus({ state, lastSavedAt, onRetry }: { state: SaveState; lastSavedAt: string | null; onRetry: () => void }) {
  const base = "inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold whitespace-nowrap";
  switch (state) {
    case "loading":
      return <span className={cn(base, "bg-sand-100 text-ink-muted")}>Hämtar…</span>;
    case "saved":
      return (
        <span className={cn(base, "bg-forest-50 text-forest-800")} role="status">
          <Check className="size-3.5" aria-hidden />
          Sparat{lastSavedAt ? ` ${time.format(new Date(lastSavedAt))}` : ""}
        </span>
      );
    case "dirty":
    case "saving":
      return (
        <span className={cn(base, "bg-sand-100 text-ink-muted")} role="status">
          <Loader2 className="size-3.5 animate-spin" aria-hidden />
          Sparar…
        </span>
      );
    case "offline":
      return (
        <button onClick={onRetry} className={cn(base, "bg-[#f6ecdc] text-warning")} role="status">
          <CloudOff className="size-3.5" aria-hidden />
          Ingen anslutning · sparas lokalt
        </button>
      );
    case "error":
      return (
        <button onClick={onRetry} className={cn(base, "bg-[#f5e3e0] text-critical")} role="status">
          <AlertTriangle className="size-3.5" aria-hidden />
          Ej sparat · försök igen
        </button>
      );
    case "conflict":
      return (
        <span className={cn(base, "bg-[#f5e3e0] text-critical")} role="status">
          <AlertTriangle className="size-3.5" aria-hidden />
          Ändrad på annan enhet
        </span>
      );
  }
}
