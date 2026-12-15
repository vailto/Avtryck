"use client";

import { Info } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/ui/empty-state";
import {
  INSIGHT_LABELS,
  INSIGHT_THRESHOLDS,
  networkInsight,
  rankOfferings,
  offeringStats,
  serviceInsights,
  type InsightCategory,
  type ServiceInsight,
} from "@/domain/interview/analysis";
import { WTP_BASE_KR } from "@/domain/interview/guide";
import type { InterviewRecord } from "@/domain/interview/types";
import { formatSek, kr } from "@/domain/money";
import { cn } from "@/lib/cn";
import { FilterBar, useFilteredInterviews } from "./analysis-filters";
import { fmtScore, NBadge } from "./charts";
import { QuoteList } from "./analysis-dashboard";
import { missingOfferingQuotes } from "@/domain/interview/analysis";

const CATEGORY_STYLE: Record<InsightCategory, string> = {
  premium: "border-forest-300 bg-forest-50",
  base: "border-[#e2d3a6] bg-[#f8f1dd]",
  explore: "border-[#bcd0da] bg-[#eaf1f4]",
  low_priority: "border-line bg-sand-50",
  too_few: "border-dashed border-line-strong bg-surface",
};

const DOT_COLOR: Record<InsightCategory, string> = {
  premium: "#1B5E3A",
  base: "#C9A64B",
  explore: "#3E7C9A",
  low_priority: "#8a948d",
  too_few: "#c9d2c8",
};

/** Produktinsikter: vad intervjuerna betyder för Avtrycks utveckling. Beslutsunderlag, inte beslut. */
export function ProductInsights() {
  const { items, error, filters, setFilters, filtered } = useFilteredInterviews();
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <p className="eyebrow">Beslutsunderlag</p>
        <h1 className="text-3xl">Produktinsikter</h1>
        <p className="max-w-2xl text-ink-muted">
          Upplevt kundvärde ställt mot faktisk betalningsvilja. Indelningen är en tumregel för att se mönster, inte ett automatiskt produktbeslut. Läs alltid kommentarerna bakom siffrorna.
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
  const services = useMemo(() => serviceInsights(records), [records]);
  const network = useMemo(() => networkInsight(records), [records]);
  const ranked = useMemo(() => rankOfferings(offeringStats(records)).filter((s) => s.mean !== null), [records]);
  const missing = useMemo(() => missingOfferingQuotes(records), [records]);
  const strengths = ranked.slice(0, 5);
  const weakest = ranked.filter((s) => s.n >= 1).slice(-5).reverse();
  const groups = (["premium", "base", "explore", "low_priority", "too_few"] as InsightCategory[]).map((c) => ({ c, items: services.filter((s) => s.category === c) }));

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-5 sm:p-6">
          <header>
            <h2 className="text-lg">Kundvärde i förhållande till betalningsvilja</h2>
            <p className="mt-0.5 text-sm text-ink-muted">
              Varje punkt är en tjänst. Vågrätt: snittpoäng för motprestationerna tjänsten motsvarar. Lodrätt: andel som vill betala något extra utöver {formatSek(kr(WTP_BASE_KR))}.
            </p>
          </header>
          <Scatter items={services} />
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
                        värde {fmtScore(s.value)} · {s.wtp.shareWilling === null ? "–" : `${Math.round(s.wtp.shareWilling * 100)} %`} betalar
                        {s.wtp.meanWillingOre !== null ? ` · ${formatSek(s.wtp.meanWillingOre)}` : ""}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
        </section>
      </div>

      <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-5 sm:p-6">
        <h2 className="text-lg">Underlag per tjänst</h2>
        <div className="-mx-5 overflow-x-auto sm:-mx-6">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs text-ink-muted">
                <th className="px-5 py-2 font-medium sm:pl-6">Tjänst</th>
                <th className="py-2 text-right font-medium">Kundvärde</th>
                <th className="py-2 text-right font-medium">Vill betala</th>
                <th className="py-2 text-right font-medium">Snitt (alla)</th>
                <th className="py-2 text-right font-medium">Snitt (betalande)</th>
                <th className="py-2 text-right font-medium">Vet ej</th>
                <th className="py-2 text-right font-medium" title="Företag med både poäng och betalningsvilja">Jämförbara</th>
                <th className="py-2 pr-5 pl-4 font-medium sm:pr-6">Tolkning</th>
              </tr>
            </thead>
            <tbody>
              {services.map((s) => (
                <tr key={s.id} className="border-b border-line last:border-b-0">
                  <td className="px-5 py-2.5 font-medium sm:pl-6">{s.label}</td>
                  <td className="tabular py-2.5 text-right">
                    {fmtScore(s.value)} <span className="text-xs text-ink-muted">(n={s.valueN})</span>
                  </td>
                  <td className="tabular py-2.5 text-right">
                    {s.wtp.shareWilling === null ? "–" : `${Math.round(s.wtp.shareWilling * 100)} %`} <span className="text-xs text-ink-muted">(n={s.wtp.n})</span>
                  </td>
                  <td className="tabular py-2.5 text-right">{s.wtp.meanOre === null ? "–" : formatSek(s.wtp.meanOre)}</td>
                  <td className="tabular py-2.5 text-right">{s.wtp.meanWillingOre === null ? "–" : formatSek(s.wtp.meanWillingOre)}</td>
                  <td className="tabular py-2.5 text-right text-ink-muted">{s.wtp.unknown || "–"}</td>
                  <td className="tabular py-2.5 text-right">{s.comparableN}</td>
                  <td className="py-2.5 pr-5 pl-4 sm:pr-6">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-2.5 rounded-full" style={{ background: DOT_COLOR[s.category] }} />
                      {INSIGHT_LABELS[s.category].title}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="flex gap-2 text-xs text-ink-muted">
          <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          Högt kundvärde = snitt {String(INSIGHT_THRESHOLDS.highValue).replace(".", ",")} eller mer. Hög betalningsvilja = minst {INSIGHT_THRESHOLDS.highWillingness * 100} % vill betala något. Under{" "}
          {INSIGHT_THRESHOLDS.minAnswers} jämförbara svar dras ingen slutsats.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className={cn("flex flex-col gap-3 rounded-lg border p-5 sm:p-6", network.strong ? "border-forest-300 bg-forest-50" : "border-line bg-surface")}>
          <h2 className="text-lg">Företagsnätverk som intäktsmodell</h2>
          <p className="text-sm text-ink-muted">
            {network.strong
              ? "Stort intresse och en tydlig andel som vill betala. Värt att utreda som egen intäktsmodell."
              : network.interest.n < INSIGHT_THRESHOLDS.minAnswers
                ? "För få svar ännu för att bedöma intresset."
                : "Intresset räcker ännu inte för en egen intäktsmodell. Följ hur det utvecklas."}
          </p>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-ink-muted">Intresse</dt>
              <dd className="display-number text-2xl">{fmtScore(network.interest.mean)}</dd>
              <dd className="text-xs text-ink-muted">av 5 · n={network.interest.n}</dd>
            </div>
            <div>
              <dt className="text-ink-muted">Vill betala</dt>
              <dd className="display-number text-2xl">{network.membership.shareWilling === null ? "–" : `${Math.round(network.membership.shareWilling * 100)} %`}</dd>
              <dd className="text-xs text-ink-muted">
                {network.membership.meanWillingOre !== null ? `snitt ${formatSek(network.membership.meanWillingOre)}/år · ` : ""}n={network.membership.n}
              </dd>
            </div>
          </dl>
        </section>
        <section className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-5 sm:p-6">
          <h2 className="text-lg">Starkast värde</h2>
          <p className="text-sm text-ink-muted">Bra kandidater för säljargument och grundpaket.</p>
          <ol className="flex flex-col gap-2">
            {strengths.map((s) => (
              <li key={s.id} className="flex items-baseline justify-between gap-3 text-sm">
                <span>{s.label}</span>
                <span className="flex items-center gap-2">
                  <span className="tabular font-semibold">{fmtScore(s.mean)}</span>
                  <NBadge n={s.n} />
                </span>
              </li>
            ))}
          </ol>
        </section>
        <section className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-5 sm:p-6">
          <h2 className="text-lg">Lägst värde</h2>
          <p className="text-sm text-ink-muted">Lägre utvecklingsprioritet, om mönstret håller i fler intervjuer.</p>
          <ol className="flex flex-col gap-2">
            {weakest.map((s) => (
              <li key={s.id} className="flex items-baseline justify-between gap-3 text-sm">
                <span>
                  {s.label}
                  {s.canDoWithoutCount ? <span className="text-xs text-ink-muted"> · {s.canDoWithoutCount} kan vara utan</span> : null}
                </span>
                <span className="flex items-center gap-2">
                  <span className="tabular font-semibold">{fmtScore(s.mean)}</span>
                  <NBadge n={s.n} />
                </span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-5 sm:p-6">
        <h2 className="text-lg">Efterfrågat men saknas i erbjudandet</h2>
        <QuoteList quotes={missing} limit={8} />
      </section>
    </div>
  );
}

/** Spridningsdiagram i SVG. Punkter utan jämförbara svar visas inte. */
function Scatter({ items }: { items: ServiceInsight[] }) {
  const [active, setActive] = useState<string | null>(null);
  const W = 560;
  const H = 380;
  const pad = { l: 48, r: 16, t: 16, b: 44 };
  const x = (v: number) => pad.l + ((v - 1) / 4) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - v) * (H - pad.t - pad.b);
  const pts = items.filter((s) => s.value !== null && s.wtp.shareWilling !== null);
  const hx = x(INSIGHT_THRESHOLDS.highValue);
  const hy = y(INSIGHT_THRESHOLDS.highWillingness);
  const hidden = items.length - pts.length;
  // Flytta etiketter som annars skulle hamna ovanpå varandra.
  const labelY = new Map<string, number>();
  const placed: { x: number; y: number }[] = [];
  for (const s of [...pts].sort((a, b) => b.wtp.shareWilling! - a.wtp.shareWilling!)) {
    const lx = x(s.value!);
    let ly = y(s.wtp.shareWilling!) + 4;
    while (placed.some((p) => Math.abs(p.x - lx) < 150 && Math.abs(p.y - ly) < 13)) ly += 13;
    placed.push({ x: lx, y: ly });
    labelY.set(s.id, ly);
  }

  return (
    <figure className="flex flex-col gap-2">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Kundvärde mot betalningsvilja per tjänst">
        <rect x={hx} y={pad.t} width={W - pad.r - hx} height={hy - pad.t} fill="#edf4ee" />
        <rect x={hx} y={hy} width={W - pad.r - hx} height={H - pad.b - hy} fill="#f8f1dd" />
        <rect x={pad.l} y={pad.t} width={hx - pad.l} height={hy - pad.t} fill="#eef3f6" />
        <text x={W - pad.r - 8} y={pad.t + 16} textAnchor="end" className="fill-forest-800 text-[11px] font-semibold">
          Premium
        </text>
        <text x={W - pad.r - 8} y={H - pad.b - 8} textAnchor="end" className="fill-[#6d5414] text-[11px] font-semibold">
          Grundpaket
        </text>
        <text x={pad.l + 8} y={pad.t + 16} className="fill-[#3E7C9A] text-[11px] font-semibold">
          Undersök vidare
        </text>
        <text x={pad.l + 8} y={H - pad.b - 8} className="fill-ink-muted text-[11px] font-semibold">
          Lägre prioritet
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
          Upplevt kundvärde (snitt 1–5)
        </text>
        <text transform={`translate(12 ${(H - pad.b + pad.t) / 2}) rotate(-90)`} textAnchor="middle" className="fill-ink text-[12px] font-medium">
          Andel som vill betala extra
        </text>
        {pts.map((s) => {
          const cx = x(s.value!);
          const cy = y(s.wtp.shareWilling!);
          const r = 6 + Math.min(10, s.comparableN);
          const on = active === s.id;
          return (
            <g key={s.id} onMouseEnter={() => setActive(s.id)} onMouseLeave={() => setActive(null)} onFocus={() => setActive(s.id)} onBlur={() => setActive(null)} tabIndex={0}>
              <circle cx={cx} cy={cy} r={r} fill={DOT_COLOR[s.category]} fillOpacity={on ? 1 : 0.85} stroke="#fff" strokeWidth={2} />
              <text x={cx + r + 4} y={labelY.get(s.id) ?? cy + 4} className={cn("text-[11px]", on ? "fill-ink font-semibold" : "fill-ink-muted")}>
                {s.label.replace(" med samtliga tjänster", "").replace(" (per år)", "")}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="text-xs text-ink-muted">
        Punktens storlek visar antalet jämförbara svar.{hidden ? ` ${hidden} tjänster saknar ännu jämförbara svar och visas inte.` : ""}
      </figcaption>
    </figure>
  );
}
