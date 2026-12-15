"use client";

import { Info } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/ui/empty-state";
import {
  INSIGHT_LABELS,
  INSIGHT_THRESHOLDS,
  insightCategory,
  itemStats,
  notesFor,
  offerStats,
  outcomeStats,
  returnStats,
  type InsightCategory,
  type ReturnStat,
} from "@/domain/interview/analysis";
import { ITEM_IDS } from "@/domain/interview/guide";
import type { InterviewRecord } from "@/domain/interview/types";
import { cn } from "@/lib/cn";
import { FilterBar, useFilteredInterviews } from "./analysis-filters";
import { QuoteList } from "./analysis-dashboard";
import { fmtScore, NBadge, ShareRow } from "./charts";

const CATEGORY_STYLE: Record<InsightCategory, string> = {
  core: "border-forest-300 bg-forest-50",
  habit: "border-[#e2d3a6] bg-[#f8f1dd]",
  opportunity: "border-[#bcd0da] bg-[#eaf1f4]",
  low: "border-line bg-sand-50",
  too_few: "border-dashed border-line-strong bg-surface",
};

const DOT_COLOR: Record<InsightCategory, string> = {
  core: "#1B5E3A",
  habit: "#C9A64B",
  opportunity: "#3E7C9A",
  low: "#8a948d",
  too_few: "#c9d2c8",
};

const pct = (v: number | null) => (v === null ? "–" : `${Math.round(v * 100)} %`);

/** Produktinsikter: vad intervjuerna betyder för Avtrycks utveckling. Beslutsunderlag, inte beslut. */
export function ProductInsights() {
  const { items, error, filters, setFilters, filtered } = useFilteredInterviews();
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <p className="eyebrow">Beslutsunderlag</p>
        <h1 className="text-3xl">Produktinsikter</h1>
        <p className="max-w-2xl text-ink-muted">
          Hur vanligt det företagen får i dag är, ställt mot hur värdefullt de tycker att det är, och vad de vill få ut av sponsring. Indelningen är en tumregel för att se mönster, inte ett automatiskt produktbeslut.
        </p>
      </header>
      {error && <p className="rounded-lg bg-[#f5e3e0] px-4 py-3 text-sm text-critical">{error}</p>}
      {!items ? (
        <p className="py-10 text-center text-ink-muted">Hämtar intervjuer…</p>
      ) : (
        <>
          <FilterBar filters={filters} onChange={setFilters} total={items.length} shown={filtered.length} />
          {filtered.length === 0 ? <EmptyState title="Inga intervjuer i urvalet">Genomför intervjuer eller ändra filtren.</EmptyState> : <Insights records={filtered} />}
        </>
      )}
    </div>
  );
}

function Insights({ records }: { records: InterviewRecord[] }) {
  const stats = useMemo(() => returnStats(records).filter((s) => s.companies > 0), [records]);
  const offers = useMemo(() => outcomeStats(records), [records]);
  const missing = useMemo(() => itemStats(records, ITEM_IDS.missing), [records]);
  const quotes = useMemo(() => notesFor(records, ["missing", "best", "worst", "hinders", "closing_anything_else"]), [records]);
  const withCat = stats.map((s) => ({ ...s, category: insightCategory(s) }));
  const groups = (["core", "opportunity", "habit", "low", "too_few"] as InsightCategory[]).map((c) => ({ c, items: withCat.filter((s) => s.category === c) }));
  const rated = offers.items.filter((o) => o.mean !== null);
  const offerList = useMemo(() => offerStats(records), [records]);
  const offersRated = offerList.items.filter((o) => o.mean !== null);
  const top = rated[0];

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-5 sm:p-6">
          <header>
            <h2 className="text-lg">Vad företagen får, och vad det är värt</h2>
            <p className="mt-0.5 text-sm text-ink-muted">Varje punkt är en motprestation. Vågrätt: hur värdefull den är (snitt 1–5). Lodrätt: andel av de sponsrande företagen som får den.</p>
          </header>
          {stats.length === 0 ? <p className="text-sm text-ink-subtle">Inga motprestationer ifyllda ännu.</p> : <Scatter items={withCat} />}
        </section>
        <section className="flex flex-col gap-3">
          {groups
            .filter((g) => g.items.length > 0)
            .map((g) => (
              <div key={g.c} className={cn("flex flex-col gap-2 rounded-lg border p-4", CATEGORY_STYLE[g.c])}>
                <div className="flex items-center gap-2">
                  <span className="size-3 rounded-full" style={{ background: DOT_COLOR[g.c] }} />
                  <h3 className="font-semibold">{INSIGHT_LABELS[g.c].title}</h3>
                </div>
                <p className="text-sm text-ink-muted">{INSIGHT_LABELS[g.c].text}</p>
                <ul className="flex flex-col gap-1.5">
                  {g.items.map((s) => (
                    <li key={s.id} className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="font-medium">{s.label}</span>
                      <span className="tabular shrink-0 text-xs text-ink-muted">
                        värde {fmtScore(s.value.mean)} · {pct(s.share)} får
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
        </section>
      </div>
      <p className="-mt-3 flex gap-2 text-xs text-ink-muted">
        <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
        Högt värde = snitt {String(INSIGHT_THRESHOLDS.highValue).replace(".", ",")} eller mer. Vanlig = minst {INSIGHT_THRESHOLDS.common * 100} % av de sponsrande företagen får den. Under {INSIGHT_THRESHOLDS.minAnswers}{" "}
        värderingar dras ingen slutsats.
      </p>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="flex flex-col gap-3 rounded-lg border border-forest-300 bg-forest-50 p-5 sm:p-6">
          <h2 className="text-lg">Vad de vill få ut</h2>
          {rated.length === 0 ? (
            <p className="text-sm text-ink-subtle">Inga värderingar ännu.</p>
          ) : (
            <>
              <p className="text-[15px]">
                Viktigast: <strong>{top.label.toLowerCase()}</strong> ({fmtScore(top.mean)} av 5, n={top.n}).
              </p>
              <ul className="flex flex-col gap-2.5">
                {offers.items.map((o) => (
                  <li key={o.id} className="flex flex-col gap-1">
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <span>{o.label}</span>
                      <span className="tabular shrink-0 text-ink-muted">
                        <span className="font-semibold text-ink">{fmtScore(o.mean)}</span> · topp 3 för {o.top3} · n={o.n}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-white/70">
                      {o.mean !== null && <div className="h-full rounded-full bg-forest-700" style={{ width: `${(o.mean / 5) * 100}%` }} />}
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
        <section className="flex flex-col gap-3 rounded-lg border border-[#e2d3a6] bg-[#f8f1dd] p-5 sm:p-6">
          <h2 className="text-lg">Det som går att få</h2>
          {offersRated.length === 0 ? (
            <p className="text-sm text-ink-subtle">Inga värderingar ännu.</p>
          ) : (
            <>
              <p className="text-[15px]">
                Mest värdefullt: <strong>{offersRated[0].label.toLowerCase()}</strong> ({fmtScore(offersRated[0].mean)} av 5, n={offersRated[0].n}).
              </p>
              <ul className="flex flex-col gap-2.5">
                {offerList.items.map((o) => (
                  <li key={o.id} className="flex flex-col gap-1">
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <span>{o.label}</span>
                      <span className="tabular shrink-0 text-ink-muted">
                        <span className="font-semibold text-ink">{fmtScore(o.mean)}</span> · topp 3 för {o.top3} · n={o.n}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-white/70">
                      {o.mean !== null && <div className="h-full rounded-full bg-forest-700" style={{ width: `${(o.mean / 5) * 100}%` }} />}
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
        <section className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-lg">Vad de saknar i dag</h2>
            <NBadge n={missing.n} />
          </div>
          {missing.n === 0 ? (
            <p className="text-sm text-ink-subtle">Inga svar ännu.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {missing.options.map((o) => (
                <ShareRow key={o.id} label={o.label} count={o.count} share={o.share} n={missing.n} />
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-5 sm:p-6">
        <h2 className="text-lg">Med egna ord</h2>
        <QuoteList quotes={quotes} limit={8} />
      </section>
    </div>
  );
}

/** Spridningsdiagram i SVG. Motprestationer utan värdering visas inte. */
function Scatter({ items }: { items: (ReturnStat & { category: InsightCategory })[] }) {
  const [active, setActive] = useState<string | null>(null);
  const W = 560;
  const H = 380;
  const pad = { l: 48, r: 16, t: 16, b: 44 };
  const x = (v: number) => pad.l + ((v - 1) / 4) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - v) * (H - pad.t - pad.b);
  const pts = items.filter((s) => s.value.mean !== null && s.share !== null);
  const hx = x(INSIGHT_THRESHOLDS.highValue);
  const hy = y(INSIGHT_THRESHOLDS.common);
  const hidden = items.length - pts.length;
  // Flytta etiketter som annars skulle hamna ovanpå varandra.
  const labelY = new Map<string, number>();
  const placed: { x: number; y: number }[] = [];
  for (const s of [...pts].sort((a, b) => b.share! - a.share!)) {
    const lx = x(s.value.mean!);
    let ly = y(s.share!) + 4;
    while (placed.some((p) => Math.abs(p.x - lx) < 150 && Math.abs(p.y - ly) < 13)) ly += 13;
    placed.push({ x: lx, y: ly });
    labelY.set(s.id, ly);
  }

  return (
    <figure className="flex flex-col gap-2">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Värde mot hur vanlig motprestationen är">
        <rect x={hx} y={pad.t} width={W - pad.r - hx} height={hy - pad.t} fill="#edf4ee" />
        <rect x={pad.l} y={pad.t} width={hx - pad.l} height={hy - pad.t} fill="#f8f1dd" />
        <rect x={hx} y={hy} width={W - pad.r - hx} height={H - pad.b - hy} fill="#eef3f6" />
        <text x={W - pad.r - 8} y={pad.t + 16} textAnchor="end" className="fill-forest-800 text-[11px] font-semibold">
          Kärnvärde
        </text>
        <text x={pad.l + 8} y={pad.t + 16} className="fill-[#6d5414] text-[11px] font-semibold">
          Vana snarare än värde
        </text>
        <text x={W - pad.r - 8} y={H - pad.b - 8} textAnchor="end" className="fill-[#3E7C9A] text-[11px] font-semibold">
          Möjlighet
        </text>
        <text x={pad.l + 8} y={H - pad.b - 8} className="fill-ink-muted text-[11px] font-semibold">
          Låg prioritet
        </text>
        {[1, 2, 3, 4, 5].map((v) => (
          <g key={v}>
            <line x1={x(v)} x2={x(v)} y1={pad.t} y2={H - pad.b} stroke="#e3e6df" />
            <text x={x(v)} y={H - pad.b + 16} textAnchor="middle" className="fill-ink-muted text-[11px]">
              {v}
            </text>
          </g>
        ))}
        {[0, 0.25, 0.5, 0.75, 1].map((v) => (
          <g key={v}>
            <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="#e3e6df" />
            <text x={pad.l - 8} y={y(v) + 4} textAnchor="end" className="fill-ink-muted text-[11px]">
              {v * 100} %
            </text>
          </g>
        ))}
        <text x={(W + pad.l) / 2} y={H - 6} textAnchor="middle" className="fill-ink text-[12px] font-medium">
          Hur värdefull (snitt 1–5)
        </text>
        <text transform={`translate(12 ${(H - pad.b + pad.t) / 2}) rotate(-90)`} textAnchor="middle" className="fill-ink text-[12px] font-medium">
          Andel som får den
        </text>
        {pts.map((s) => {
          const cx = x(s.value.mean!);
          const cy = y(s.share!);
          const r = 6 + Math.min(10, s.value.n);
          const on = active === s.id;
          // Etiketter nära högerkanten skrivs till vänster om punkten så att de inte klipps.
          const left = cx > W * 0.62;
          return (
            <g key={s.id} onMouseEnter={() => setActive(s.id)} onMouseLeave={() => setActive(null)} onFocus={() => setActive(s.id)} onBlur={() => setActive(null)} tabIndex={0}>
              <circle cx={cx} cy={cy} r={r} fill={DOT_COLOR[s.category]} fillOpacity={on ? 1 : 0.85} stroke="#fff" strokeWidth={2} />
              <text x={left ? cx - r - 4 : cx + r + 4} textAnchor={left ? "end" : "start"} y={labelY.get(s.id) ?? cy + 4} className={cn("text-[11px]", on ? "fill-ink font-semibold" : "fill-ink-muted")}>
                {s.label}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="text-xs text-ink-muted">
        Punktens storlek visar antalet värderingar.{hidden ? ` ${hidden} motprestationer saknar ännu värdering och visas inte.` : ""}
      </figcaption>
    </figure>
  );
}
