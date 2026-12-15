"use client";

import { ArrowUpRight, Quote as QuoteIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import {
  areaPointsStats,
  areaStats,
  budgetStats,
  choiceStats,
  missingOfferingQuotes,
  notesFor,
  offeringDrilldown,
  offeringStats,
  rankOfferings,
  scaleMean,
  top3Stats,
  wtpStats,
  type ChoiceStat,
  type Quote,
} from "@/domain/interview/analysis";
import { AREA_BY_ID, OFFERING_AREAS, QUESTION_IDS, RATING_LABELS, WTP_BASE_KR } from "@/domain/interview/guide";
import type { InterviewRecord } from "@/domain/interview/types";
import { formatSek, kr } from "@/domain/money";
import { cn } from "@/lib/cn";
import { FilterBar, useFilteredInterviews } from "./analysis-filters";
import { AREA_COLORS, Distribution, DistributionLegend, fmtScore, NBadge, PointsStack, ScoreBar, ShareRow } from "./charts";

const areaIndex = new Map(OFFERING_AREAS.map((a, i) => [a.id, i]));

function Card({ title, n, children, className, note }: { title: string; n?: number; children: React.ReactNode; className?: string; note?: string }) {
  return (
    <section className={cn("flex flex-col gap-4 rounded-lg border border-line bg-surface p-5 sm:p-6", className)}>
      <header className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg">{title}</h2>
          {note && <p className="mt-0.5 text-sm text-ink-muted">{note}</p>}
        </div>
        {n !== undefined && <NBadge n={n} className="mt-1" />}
      </header>
      {children}
    </section>
  );
}

function Kpi({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-lg border border-line bg-surface p-4 sm:p-5">
      <p className="display-number text-3xl">{value}</p>
      <p className="text-sm font-medium">{label}</p>
      {sub && <p className="mt-0.5 text-xs text-ink-muted">{sub}</p>}
    </div>
  );
}

function ChoiceList({ stat, empty = "Inga svar ännu." }: { stat: ChoiceStat; empty?: string }) {
  if (stat.n === 0) return <p className="text-sm text-ink-subtle">{empty}</p>;
  return (
    <ul className="flex flex-col gap-3">
      {stat.options.map((o) => (
        <ShareRow key={o.id} label={o.label} count={o.count} share={o.share} n={stat.n} />
      ))}
    </ul>
  );
}

export function QuoteList({ quotes, limit = 6 }: { quotes: Quote[]; limit?: number }) {
  const [all, setAll] = useState(false);
  if (quotes.length === 0) return <p className="text-sm text-ink-subtle">Inga anteckningar ännu.</p>;
  const shown = all ? quotes : quotes.slice(0, limit);
  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-3">
        {shown.map((q, i) => (
          <li key={`${q.interviewId}-${i}`} className="flex gap-3 rounded-lg bg-sand-50 p-3">
            <QuoteIcon className="mt-0.5 size-4 shrink-0 text-forest-500" aria-hidden />
            <div className="flex min-w-0 flex-col gap-1">
              <p className="text-[15px] leading-relaxed whitespace-pre-line">{q.text}</p>
              <p className="text-xs text-ink-muted">
                <a href={`/intervju/${q.interviewId}`} className="font-semibold hover:underline">
                  {q.company}
                </a>{" "}
                · {q.source}
              </p>
            </div>
          </li>
        ))}
      </ul>
      {quotes.length > limit && (
        <button type="button" onClick={() => setAll((a) => !a)} className="self-start text-sm font-semibold text-forest-700 hover:underline">
          {all ? "Visa färre" : `Visa alla ${quotes.length}`}
        </button>
      )}
    </div>
  );
}

/** Dashboarden som sammanställer samtliga intervjuer automatiskt. */
export function AnalysisDashboard() {
  const { items, error, filters, setFilters, filtered } = useFilteredInterviews();
  const [drill, setDrill] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <p className="eyebrow">Kundvalidering</p>
        <h1 className="text-3xl">Analys av företagsintervjuerna</h1>
        <p className="max-w-2xl text-ink-muted">
          Uppdateras automatiskt med varje sparad intervju. Obesvarade frågor, överhoppade frågor och Ej relevant räknas aldrig som noll; n visar hur många svar varje resultat bygger på.
        </p>
      </header>
      {error && <p className="rounded-lg bg-[#f5e3e0] px-4 py-3 text-sm text-critical">{error}</p>}
      {!items ? (
        <p className="py-10 text-center text-ink-muted">Hämtar intervjuer…</p>
      ) : (
        <>
          <FilterBar filters={filters} onChange={setFilters} total={items.length} shown={filtered.length} />
          {filtered.length === 0 ? (
            <EmptyState title="Inga intervjuer i urvalet">
              {items.length === 0 ? "Genomför den första intervjun så fylls analysen på automatiskt." : "Ändra filtren, eller ta med påbörjade intervjuer."}
            </EmptyState>
          ) : (
            <Dashboard records={filtered} onDrill={setDrill} />
          )}
          <OfferingDialog records={filtered} offeringId={drill} onClose={() => setDrill(null)} />
        </>
      )}
    </div>
  );
}

function Dashboard({ records, onDrill }: { records: InterviewRecord[]; onDrill: (id: string) => void }) {
  const stats = useMemo(() => offeringStats(records), [records]);
  const ranked = useMemo(() => rankOfferings(stats), [stats]);
  const areas = useMemo(() => areaStats(records), [records]);
  const top3 = useMemo(() => top3Stats(records), [records]);
  const points = useMemo(() => areaPointsStats(records), [records]);
  const wtp = useMemo(() => wtpStats(records), [records]);
  const budgets = useMemo(() => budgetStats(records), [records]);
  const network = useMemo(() => ({ dist: choiceStats(records, QUESTION_IDS.networkInterest), mean: scaleMean(records, QUESTION_IDS.networkInterest) }), [records]);
  const scenario = useMemo(() => choiceStats(records, QUESTION_IDS.scenarioChoice), [records]);
  const challenges = useMemo(() => choiceStats(records, QUESTION_IDS.challenges), [records]);
  const motives = useMemo(() => choiceStats(records, QUESTION_IDS.motives), [records]);
  const budgetDrivers = useMemo(() => choiceStats(records, QUESTION_IDS.budgetDrivers), [records]);
  const engagement = useMemo(() => choiceStats(records, QUESTION_IDS.engagementTypes), [records]);
  const needQuotes = useMemo(() => notesFor(records, [QUESTION_IDS.challenges, "value_satisfied", "finance_docs_importance"]), [records]);
  const missing = useMemo(() => missingOfferingQuotes(records), [records]);
  const completed = records.filter((r) => r.status === "completed").length;
  const membership = wtp.find((w) => w.id === "network_membership")!;
  const bShare = scenario.options.find((o) => o.id === "B");
  const maxTop = Math.max(1, ...top3.items.map((t) => t.weighted));
  const maxWtp = Math.max(1, ...wtp.map((w) => w.meanOre ?? 0));

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Intervjuer i urvalet" value={String(records.length)} sub={`${completed} genomförda`} />
        <Kpi label="Intresse för företagsnätverk" value={`${fmtScore(network.mean.mean)} / 5`} sub={`n=${network.mean.n}`} />
        <Kpi label="Median sponsringsbudget" value={budgets.medianOre === null ? "–" : formatSek(budgets.medianOre)} sub={`n=${budgets.n}`} />
        <Kpi label="Föredrar projektsponsring (B)" value={bShare && scenario.n ? `${Math.round(bShare.share * 100)} %` : "–"} sub={`n=${scenario.n}`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Genomsnittligt kundvärde per huvudområde" note="Snitt per företag inom området, sedan över företagen. Skala 1–5." n={Math.max(0, ...areas.map((a) => a.n))}>
          <ul className="flex flex-col gap-4">
            {areas.map((a, i) => (
              <li key={a.id} className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2">
                    <span className="size-3 rounded-sm" style={{ background: AREA_COLORS[i] }} />
                    {a.title}
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="tabular text-base font-semibold">{fmtScore(a.mean)}</span>
                    <NBadge n={a.n} />
                  </span>
                </div>
                <ScoreBar value={a.mean} color={AREA_COLORS[i]} />
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Fördelning av 100 prioriteringspoäng" note="Snitt bland företag vars fördelning summerar till exakt 100." n={points.n}>
          {points.n ? <PointsStack items={points.items.map((p) => ({ id: p.id, title: p.title, value: p.mean }))} /> : <p className="text-sm text-ink-subtle">Inga kompletta fördelningar ännu.</p>}
        </Card>
      </div>

      <Card title="Ranking av samtliga motprestationer" note="Klicka på en motprestation för att se vilka företag som värderat den högt och deras kommentarer.">
        <div className="flex justify-end">
          <DistributionLegend />
        </div>
        <div className="-mx-5 overflow-x-auto sm:-mx-6">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs text-ink-muted">
                <th className="w-10 px-5 py-2 font-medium sm:pl-6">#</th>
                <th className="py-2 font-medium">Motprestation</th>
                <th className="w-40 py-2 font-medium">Snitt</th>
                <th className="w-32 py-2 font-medium">Fördelning 1–5</th>
                <th className="w-14 py-2 text-right font-medium">n</th>
                <th className="w-20 py-2 text-right font-medium" title="Andel som gett 4 eller 5">4–5</th>
                <th className="w-16 py-2 text-right font-medium">Topp 3</th>
                <th className="w-20 py-2 text-right font-medium">Ej relev.</th>
                <th className="w-24 py-2 pr-5 text-right font-medium sm:pr-6">Kan vara utan</th>
              </tr>
            </thead>
            <tbody>
              {ranked.map((s, i) => {
                const color = AREA_COLORS[areaIndex.get(s.areaId) ?? 0];
                return (
                  <tr key={s.id} className="group border-b border-line last:border-b-0 hover:bg-sand-50">
                    <td className="tabular px-5 py-2.5 text-ink-muted sm:pl-6">{s.mean === null ? "–" : i + 1}</td>
                    <td className="py-2.5 pr-3">
                      <button type="button" onClick={() => onDrill(s.id)} className="flex items-center gap-2 text-left font-medium group-hover:text-forest-800 hover:underline">
                        <span className="size-2.5 shrink-0 rounded-sm" style={{ background: color }} title={AREA_BY_ID.get(s.areaId)?.title} />
                        {s.label}
                        <ArrowUpRight className="size-3.5 opacity-0 group-hover:opacity-100" aria-hidden />
                      </button>
                    </td>
                    <td className="py-2.5 pr-4">
                      <div className="flex items-center gap-2">
                        <span className="tabular w-8 font-semibold">{fmtScore(s.mean)}</span>
                        <ScoreBar value={s.mean} color={color} />
                      </div>
                    </td>
                    <td className="py-2.5 pr-4">
                      <Distribution counts={s.distribution} />
                    </td>
                    <td className="tabular py-2.5 text-right">{s.n}</td>
                    <td className="tabular py-2.5 text-right">{s.shareHigh === null ? "–" : `${Math.round(s.shareHigh * 100)} %`}</td>
                    <td className="tabular py-2.5 text-right">{s.top3Count || "–"}</td>
                    <td className="tabular py-2.5 text-right text-ink-muted">{s.notRelevant || "–"}</td>
                    <td className="tabular py-2.5 pr-5 text-right text-ink-muted sm:pr-6">{s.canDoWithoutCount || "–"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Mest valda i topp tre" note="Viktat: förstaplats 3 poäng, andra 2, tredje 1." n={top3.n}>
          {top3.items.length === 0 ? (
            <p className="text-sm text-ink-subtle">Inga val ännu.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {top3.items.slice(0, 10).map((t) => (
                <li key={t.id} className="flex flex-col gap-1">
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <button type="button" onClick={() => onDrill(t.id)} className="text-left hover:text-forest-800 hover:underline">
                      {t.label}
                    </button>
                    <span className="tabular shrink-0 text-ink-muted">
                      <span className="font-semibold text-ink">{t.count}</span> val · {t.first} som etta
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-sand-100">
                    <div className="h-full rounded-full bg-forest-800" style={{ width: `${(t.weighted / maxTop) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Betalningsvilja per tjänst" note={`Extra utöver ${formatSek(kr(WTP_BASE_KR))} i sponsring. Snitt inklusive 0 kr; Vet ej räknas inte.`}>
          <ul className="flex flex-col gap-3">
            {wtp.map((w) => (
              <li key={w.id} className="flex flex-col gap-1">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span>{w.label}</span>
                  <span className="flex shrink-0 items-center gap-2">
                    <span className="tabular font-semibold">{w.meanOre === null ? "–" : formatSek(w.meanOre)}</span>
                    <NBadge n={w.n} />
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-sand-100">
                  {w.meanOre !== null && <div className="h-full rounded-full bg-gold" style={{ width: `${(w.meanOre / maxWtp) * 100}%` }} />}
                </div>
                <p className="tabular text-xs text-ink-muted">
                  {w.shareWilling === null ? "Inga svar" : `${Math.round(w.shareWilling * 100)} % vill betala något`}
                  {w.medianOre !== null ? ` · median ${formatSek(w.medianOre)}` : ""}
                  {w.meanWillingOre !== null ? ` · snitt bland betalande ${formatSek(w.meanWillingOre)}` : ""}
                  {w.unknown ? ` · ${w.unknown} vet ej` : ""}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Intresse för företagsnätverket" n={network.dist.n}>
          <ChoiceList stat={network.dist} />
          <div className="grid grid-cols-2 gap-3 border-t border-line pt-4 text-sm">
            <div>
              <p className="display-number text-2xl">{fmtScore(areas.find((a) => a.id === "network")?.mean ?? null)}</p>
              <p className="text-ink-muted">Snitt för nätverksmotprestationer</p>
            </div>
            <div>
              <p className="display-number text-2xl">{membership.shareWilling === null ? "–" : `${Math.round(membership.shareWilling * 100)} %`}</p>
              <p className="text-ink-muted">vill betala för medlemskap (n={membership.n})</p>
            </div>
          </div>
        </Card>
        <Card title="Företagens sponsringsbudgetar" n={budgets.n}>
          <ul className="flex flex-col gap-3">
            {budgets.buckets.map((b) => (
              <ShareRow key={b.id} label={b.label} count={b.count} share={budgets.n ? b.count / budgets.n : 0} n={budgets.n} />
            ))}
          </ul>
          <p className="tabular border-t border-line pt-3 text-sm text-ink-muted">
            Median {budgets.medianOre === null ? "–" : formatSek(budgets.medianOre)} · snitt {budgets.meanOre === null ? "–" : formatSek(budgets.meanOre)}
          </p>
        </Card>
        <Card title="Scenario: traditionell sponsring (A) eller projekt via Avtryck (B)" n={scenario.n}>
          <ChoiceList stat={scenario} />
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Återkommande utmaningar" n={challenges.n}>
          <ChoiceList stat={challenges} />
        </Card>
        <Card title="Varför företagen sponsrar" n={motives.n}>
          <ChoiceList stat={motives} />
        </Card>
        <Card title="Vad skulle öka budgeten" n={budgetDrivers.n}>
          <ChoiceList stat={budgetDrivers} />
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Behov och utmaningar med egna ord" note="Anteckningar från frågorna om utmaningar, nöjdhet och ekonomiskt underlag.">
          <QuoteList quotes={needQuotes} />
        </Card>
        <Card title="Efterfrågat men saknas i erbjudandet" note="Motprestationer som saknas, vad som skulle göra sponsringen mer värdefull och det perfekta paketet.">
          <QuoteList quotes={missing} />
        </Card>
      </div>

      <Card title="Typ av samhällsengagemang som företagen helst stöttar" n={engagement.n}>
        <div className="grid gap-x-8 sm:grid-cols-2">
          <ChoiceList stat={engagement} />
        </div>
      </Card>
    </div>
  );
}

function OfferingDialog({ records, offeringId, onClose }: { records: InterviewRecord[]; offeringId: string | null; onClose: () => void }) {
  const d = offeringId ? offeringDrilldown(records, offeringId) : null;
  return (
    <Dialog open={!!d} onClose={onClose} title={d?.offering.label ?? ""} className="max-w-2xl">
      {d && (
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-muted">
            <span>{d.offering.areaTitle}</span>
            <span>
              Snitt <strong className="tabular text-ink">{fmtScore(d.stat.mean)}</strong> (n={d.stat.n})
            </span>
            <span>Topp 3: {d.stat.top3Count}</span>
            <span>Ej relevant: {d.stat.notRelevant}</span>
          </div>
          <div className="flex flex-col gap-2">
            <Distribution counts={d.stat.distribution} className="h-3" />
            <div className="grid grid-cols-5 text-center text-xs text-ink-muted">
              {d.stat.distribution.map((c, i) => (
                <span key={i}>
                  <strong className="tabular text-ink">{c}</strong> × {i + 1}
                  <br />
                  {RATING_LABELS[(i + 1) as 1 | 2 | 3 | 4 | 5]}
                </span>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <h3 className="font-semibold">Företag som värderat den högt (4–5)</h3>
            {d.companies.length === 0 ? (
              <p className="text-sm text-ink-subtle">Inget företag i urvalet har gett 4 eller 5.</p>
            ) : (
              <ul className="flex max-h-[50dvh] flex-col gap-2 overflow-y-auto">
                {d.companies.map((c) => (
                  <li key={c.interviewId} className="flex flex-col gap-1 rounded-lg border border-line p-3">
                    <div className="flex items-center justify-between gap-3">
                      <a href={`/intervju/${c.interviewId}`} className="font-semibold hover:underline">
                        {c.company}
                      </a>
                      <span className="flex items-center gap-2 text-xs">
                        {c.inTop3 && <span className="rounded-sm bg-forest-50 px-1.5 py-0.5 font-semibold text-forest-800">Topp {c.inTop3}</span>}
                        <span className="tabular rounded-sm bg-forest-800 px-1.5 py-0.5 font-semibold text-white">{c.rating}</span>
                      </span>
                    </div>
                    {c.industry && <p className="text-xs text-ink-muted">{c.industry}</p>}
                    {c.comment ? <p className="text-[15px] whitespace-pre-line">{c.comment}</p> : <p className="text-sm text-ink-subtle">Ingen kommentar.</p>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </Dialog>
  );
}
