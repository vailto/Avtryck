"use client";

import { useState } from "react";
import { CATEGORY_COLORS } from "@/components/charts/charts";
import { cn } from "@/lib/cn";

/**
 * Grafer för intervjuanalysen. Värdet och antalet svar skrivs alltid ut,
 * så att färg aldrig bär informationen ensam.
 */

export const AREA_COLORS = CATEGORY_COLORS;

export function fmtScore(v: number | null): string {
  return v === null ? "–" : v.toLocaleString("sv-SE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export function NBadge({ n, className }: { n: number; className?: string }) {
  return (
    <span className={cn("tabular inline-flex shrink-0 items-center rounded-sm bg-sand-100 px-1.5 py-0.5 text-[11px] font-medium text-ink-muted", className)} title={`Bygger på ${n} svar`}>
      n={n}
    </span>
  );
}

/** Horisontell stapel för ett snitt på skalan 1–5. Tom när ingen har svarat. */
export function ScoreBar({ value, color = "#1B5E3A", max = 5 }: { value: number | null; color?: string; max?: number }) {
  return (
    <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-sand-100">
      {value !== null && <div className="h-full rounded-full" style={{ width: `${(value / max) * 100}%`, background: color }} />}
    </div>
  );
}

/** Fördelningen 1–5 som en staplad remsa, ljus till mörk grön. */
const DIST_COLORS = ["#e3e6df", "#c9d9c8", "#a6c4a4", "#5b906e", "#1b5e3a"];
export function Distribution({ counts, className }: { counts: number[]; className?: string }) {
  const total = counts.reduce((a, b) => a + b, 0);
  if (!total) return <div className={cn("h-2.5 rounded-full bg-sand-100", className)} />;
  return (
    <div className={cn("flex h-2.5 overflow-hidden rounded-full", className)} aria-label={counts.map((c, i) => `${i + 1}: ${c}`).join(", ")}>
      {counts.map((c, i) => (c ? <div key={i} style={{ width: `${(c / total) * 100}%`, background: DIST_COLORS[i] }} title={`${i + 1}: ${c} st`} /> : null))}
    </div>
  );
}

export function DistributionLegend() {
  return (
    <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted">
      {DIST_COLORS.map((c, i) => (
        <span key={i} className="inline-flex items-center gap-1">
          <span className="size-2.5 rounded-sm" style={{ background: c }} />
          {i + 1}
        </span>
      ))}
    </div>
  );
}

/** 100 poäng som en staplad stapel med namn och värde. */
export function PointsStack({ items, total = 100 }: { items: { id: string; title: string; value: number | null }[]; total?: number }) {
  const [active, setActive] = useState<string | null>(null);
  const sum = items.reduce((a, i) => a + (i.value ?? 0), 0);
  const scale = Math.max(total, sum) || 1;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex h-8 w-full overflow-hidden rounded-lg bg-sand-100">
        {items.map((it, i) =>
          it.value ? (
            <div
              key={it.id}
              className={cn("flex items-center justify-center text-xs font-semibold text-white transition-opacity", active && active !== it.id && "opacity-60")}
              style={{ width: `${(it.value / scale) * 100}%`, background: AREA_COLORS[i % AREA_COLORS.length] }}
              onMouseEnter={() => setActive(it.id)}
              onMouseLeave={() => setActive(null)}
              title={`${it.title}: ${Math.round(it.value)}`}
            >
              {it.value / scale > 0.07 ? Math.round(it.value) : ""}
            </div>
          ) : null,
        )}
      </div>
      <ul className="grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
        {items.map((it, i) => (
          <li key={it.id} className="flex items-center gap-2" onMouseEnter={() => setActive(it.id)} onMouseLeave={() => setActive(null)}>
            <span className="size-3 shrink-0 rounded-sm" style={{ background: AREA_COLORS[i % AREA_COLORS.length] }} />
            <span className="flex-1 text-ink-muted">{it.title}</span>
            <span className="tabular font-semibold">{it.value === null ? "–" : (Math.round(it.value * 10) / 10).toLocaleString("sv-SE")}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Enkel stapel med andel (0–1) och etikett, för val-frågor. */
export function ShareRow({ label, count, share, n }: { label: string; count: number; share: number; n: number }) {
  return (
    <li className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span>{label}</span>
        <span className="tabular shrink-0 text-ink-muted">
          <span className="font-semibold text-ink">{count}</span> av {n} · {Math.round(share * 100)} %
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-sand-100">
        <div className="h-full rounded-full bg-forest-500" style={{ width: `${share * 100}%` }} />
      </div>
    </li>
  );
}
