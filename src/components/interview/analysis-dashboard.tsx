"use client";

import { ArrowUpRight, Quote as QuoteIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import {
  benefitStats,
  budgetStats,
  itemStats,
  notesFor,
  offerStats,
  outcomeStats,
  optionShare,
  returnDrilldown,
  returnStats,
  sponsorshipOverview,
  type Count,
  type OutcomeStat,
  type ItemStat,
  type Quote,
} from "@/domain/interview/analysis";
import { ITEM_IDS, VALUE_OPTIONS } from "@/domain/interview/guide";
import type { InterviewRecord } from "@/domain/interview/types";
import { formatSek } from "@/domain/money";
import { cn } from "@/lib/cn";
import { FilterBar, useFilteredInterviews } from "./analysis-filters";
import { Distribution, DistributionLegend, fmtScore, NBadge, ScoreBar, ShareRow } from "./charts";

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

function CountList({ n, items, hideZero, empty = "Inga svar ännu." }: { n: number; items: Count[]; hideZero?: boolean; empty?: string }) {
  if (n === 0) return <p className="text-sm text-ink-subtle">{empty}</p>;
  return (
    <ul className="flex flex-col gap-3">
      {items
        .filter((o) => !hideZero || o.count > 0)
        .map((o) => (
          <ShareRow key={o.id} label={o.label} count={o.count} share={o.share} n={n} />
        ))}
    </ul>
  );
}

function ChoiceList({ stat }: { stat: ItemStat }) {
  return <CountList n={stat.n} items={stat.options} />;
}

function Sub({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 border-t border-line pt-4">
      <p className="text-sm font-medium">{title}</p>
      {children}
    </div>
  );
}

const pct = (v: number | null) => (v === null ? "–" : `${Math.round(v * 100)} %`);

function ScaleTable({ data, label, color = "#C9A64B", showLeast }: { data: { items: OutcomeStat[]; top3N: number }; label: string; color?: string; showLeast?: boolean }) {
  return (
        <div className="-mx-5 overflow-x-auto sm:-mx-6">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs text-ink-muted">
                <th className="w-10 px-5 py-2 font-medium sm:pl-6">#</th>
                <th className="py-2 font-medium">{label}</th>
                <th className="w-40 py-2 font-medium">Värde</th>
                <th className="w-28 py-2 font-medium">Fördelning 1–5</th>
                <th className="w-12 py-2 text-right font-medium">n</th>
                <th className="w-16 py-2 text-right font-medium" title="Andel som gett 4 eller 5">4–5</th>
                <th className="w-20 py-2 text-right font-medium">Topp 3</th>
                {showLeast && <th className="w-20 py-2 text-right font-medium">Minst roll</th>}
                <th className="w-20 py-2 pr-5 text-right font-medium sm:pr-6">Vet ej</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((o, i) => (
                <tr key={o.id} className="border-b border-line last:border-b-0">
                  <td className="tabular px-5 py-2.5 text-ink-muted sm:pl-6">{o.mean === null ? "–" : i + 1}</td>
                  <td className="py-2.5 pr-3 font-medium">{o.label}</td>
                  <td className="py-2.5 pr-4">
                    <div className="flex items-center gap-2">
                      <span className="tabular w-8 font-semibold">{fmtScore(o.mean)}</span>
                      <ScoreBar value={o.mean} color={color} />
                    </div>
                  </td>
                  <td className="py-2.5 pr-4">
                    <Distribution counts={o.distribution} />
                  </td>
                  <td className="tabular py-2.5 text-right">{o.n}</td>
                  <td className="tabular py-2.5 text-right">{pct(o.shareHigh)}</td>
                  <td className="tabular py-2.5 text-right">
                    {o.top3 || "–"}
                    {data.top3N ? <span className="text-xs text-ink-muted"> av {data.top3N}</span> : null}
                  </td>
                  {showLeast && <td className="tabular py-2.5 text-right text-ink-muted">{o.least || "–"}</td>}
                  <td className="tabular py-2.5 pr-5 text-right text-ink-muted sm:pr-6">{o.unknown || "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
          Uppdateras automatiskt med varje sparad intervju. Obesvarade och överhoppade frågor räknas aldrig som noll; n visar hur många svar varje resultat bygger på.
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
          <ReturnDialog records={filtered} returnId={drill} onClose={() => setDrill(null)} />
        </>
      )}
    </div>
  );
}

function Dashboard({ records, onDrill }: { records: InterviewRecord[]; onDrill: (id: string) => void }) {
  const over = useMemo(() => sponsorshipOverview(records), [records]);
  const returns = useMemo(() => returnStats(records), [records]);
  const benefits = useMemo(() => benefitStats(records), [records]);
  const offers = useMemo(() => outcomeStats(records), [records]);
  const offerList = useMemo(() => offerStats(records), [records]);
  const renewDrivers = useMemo(() => itemStats(records, ITEM_IDS.renewDrivers), [records]);
  const best = useMemo(() => itemStats(records, ITEM_IDS.best), [records]);
  const worst = useMemo(() => itemStats(records, ITEM_IDS.worst), [records]);
  const justify = useMemo(() => itemStats(records, ITEM_IDS.justify), [records]);
  const hinders = useMemo(() => itemStats(records, ITEM_IDS.hinders), [records]);
  const budgets = useMemo(() => budgetStats(records), [records]);
  const whyNot = useMemo(() => itemStats(records, ITEM_IDS.whyNot), [records]);
  const missing = useMemo(() => itemStats(records, ITEM_IDS.missing), [records]);
  const challenges = useMemo(() => itemStats(records, ITEM_IDS.challenges), [records]);
  const decider = useMemo(() => itemStats(records, ITEM_IDS.decider), [records]);
  const followUp = useMemo(() => itemStats(records, ITEM_IDS.followUpOk), [records]);
  const quotes = useMemo(
    () => notesFor(records, ["today", "missing", "challenges", ...offers.items.map((o) => `outcome_${o.id}`), "best", "worst", "renew_drivers", "justify", "hinders", "closing_anything_else"]),
    [records, offers],
  );
  const completed = records.filter((r) => r.status === "completed").length;
  const shown = returns.filter((r) => r.companies > 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Intervjuer i urvalet" value={String(records.length)} sub={`${completed} genomförda`} />
        <Kpi label="Sponsrar något i dag" value={pct(optionShare(over.today, "yes"))} sub={`n=${over.today.n}`} />
        <Kpi
          label="Sponsorskap per företag"
          value={over.perCompany === null ? "–" : over.perCompany.toLocaleString("sv-SE", { maximumFractionDigits: 1 })}
          sub={`${over.sponsorships} sponsorskap hos ${over.companies} företag`}
        />
        <Kpi label="Median sponsring per år" value={budgets.medianOre === null ? "–" : formatSek(budgets.medianOre)} sub={`n=${budgets.n} · mitten av spannen där exakt belopp saknas`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Vad de sponsrar" n={over.types.n} note="Per sponsorskap.">
          <CountList n={over.types.n} items={over.types.items} />
          {over.ranges.n > 0 && (
            <Sub title={`Belopp per år (n=${over.ranges.n})`}>
              <CountList n={over.ranges.n} items={over.ranges.items} />
            </Sub>
          )}
        </Card>
        <Card title="Varför de sponsrar" n={over.reasons.n} note="Per sponsorskap. Filtrera på ett skäl ovan för att jämföra grupperna.">
          <CountList n={over.reasons.n} items={over.reasons.items} />
        </Card>
        <Card title="Avtal och värde" n={over.agreements.n} note="Per sponsorskap.">
          <CountList n={over.agreements.n} items={over.agreements.items} />
          {over.lengths.n > 0 && (
            <Sub title={`Hur länge (n=${over.lengths.n})`}>
              <CountList n={over.lengths.n} items={over.lengths.items} />
            </Sub>
          )}
          <Sub title="Var det värt pengarna?">
            <p className="text-sm">
              <span className="display-number text-2xl">{fmtScore(over.satisfaction.mean)}</span> <span className="text-ink-muted">av 5 · n={over.satisfaction.n}</span>
            </p>
          </Sub>
          {whyNot.n > 0 && (
            <Sub title={`De som inte sponsrar: varför inte (n=${whyNot.n})`}>
              <ChoiceList stat={whyNot} />
            </Sub>
          )}
        </Card>
      </div>

      <Card title="Vad de får tillbaka och vad det är värt" note="Klicka på en motprestation för att se vilka företag som får den, hur de värderar den och vilken nytta de ser.">
        <div className="flex justify-end">
          <DistributionLegend />
        </div>
        {shown.length === 0 ? (
          <p className="text-sm text-ink-subtle">Inga motprestationer ifyllda ännu.</p>
        ) : (
          <div className="-mx-5 overflow-x-auto sm:-mx-6">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs text-ink-muted">
                  <th className="px-5 py-2 font-medium sm:pl-6">Motprestation</th>
                  <th className="w-24 py-2 text-right font-medium">Får den</th>
                  <th className="w-40 py-2 pl-4 font-medium">Värde</th>
                  <th className="w-28 py-2 font-medium">Fördelning 1–5</th>
                  <th className="w-12 py-2 text-right font-medium">n</th>
                  <th className="w-24 py-2 text-right font-medium">Används</th>
                  <th className="w-24 py-2 text-right font-medium">Ser effekt</th>
                  <th className="py-2 pr-5 pl-4 font-medium sm:pr-6">Vanligaste nytta</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((s) => (
                  <tr key={s.id} className="group border-b border-line last:border-b-0 hover:bg-sand-50">
                    <td className="px-5 py-2.5 sm:pl-6">
                      <button type="button" onClick={() => onDrill(s.id)} className="flex items-center gap-1.5 text-left font-medium group-hover:text-forest-800 hover:underline">
                        {s.label}
                        <ArrowUpRight className="size-3.5 opacity-0 group-hover:opacity-100" aria-hidden />
                      </button>
                    </td>
                    <td className="tabular py-2.5 text-right">
                      {s.companies} <span className="text-xs text-ink-muted">({pct(s.share)})</span>
                    </td>
                    <td className="py-2.5 pl-4 pr-4">
                      <div className="flex items-center gap-2">
                        <span className="tabular w-8 font-semibold">{fmtScore(s.value.mean)}</span>
                        <ScoreBar value={s.value.mean} />
                      </div>
                    </td>
                    <td className="py-2.5 pr-4">
                      <Distribution counts={s.value.distribution} />
                    </td>
                    <td className="tabular py-2.5 text-right">{s.value.n}</td>
                    <td className="tabular py-2.5 text-right">{pct(s.used.yes)}</td>
                    <td className="tabular py-2.5 text-right">{pct(s.seen.yes)}</td>
                    <td className="py-2.5 pr-5 pl-4 text-ink-muted sm:pr-6">
                      {s.benefits.items
                        .filter((b) => b.count > 0)
                        .slice(0, 2)
                        .map((b) => b.label)
                        .join(", ") || "–"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="text-xs text-ink-muted">Används och Ser effekt visar andelen som svarat Ja (Delvis räknas inte som Ja).</p>
      </Card>

      <Card title="Vad de vill få ut av sponsring" note="Hur viktigt varje resultat är för företagen, 1–5, oavsett vad de får i dag. Vet ej räknas inte i snittet. Högst först.">
        <div className="flex justify-end">
          <DistributionLegend />
        </div>
        <ScaleTable data={offers} label="Resultat" showLeast />
      </Card>

      <Card title="Det som går att få" note="Visas efter de spontana svaren. Hur värdefullt varje del är för företagen, 1–5. Vet ej räknas inte i snittet.">
        <div className="flex justify-end">
          <DistributionLegend />
        </div>
        <ScaleTable data={offerList} label="Del" color="#1B5E3A" />
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Förnyar de?" n={over.renew.n} note="Per sponsorskap.">
          <CountList n={over.renew.n} items={over.renew.items} />
          {over.origins.n > 0 && (
            <Sub title={`Hur det kom till (n=${over.origins.n})`}>
              <CountList n={over.origins.n} items={over.origins.items} />
            </Sub>
          )}
        </Card>
        <Card title="Vilken nytta de ser" n={benefits.n} note="Av det de får i dag. Ett företag räknas en gång per nytta.">
          <CountList n={benefits.n} items={benefits.items} />
        </Card>
        <Card title="Vad de saknar i dag" n={missing.n}>
          <ChoiceList stat={missing} />
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Vad avgör om de fortsätter" n={renewDrivers.n}>
          <ChoiceList stat={renewDrivers} />
        </Card>
        <Card title="Det bästa sponsorskapet" n={best.n}>
          <ChoiceList stat={best} />
        </Card>
        <Card title="Det sämsta sponsorskapet" n={worst.n}>
          <ChoiceList stat={worst} />
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Hur de motiverar sponsringen internt" n={justify.n}>
          <ChoiceList stat={justify} />
        </Card>
        <Card title="Vad hindrar dem från att sponsra mer" n={hinders.n}>
          <ChoiceList stat={hinders} />
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Vad som är krångligt i dag" n={challenges.n}>
          <ChoiceList stat={challenges} />
        </Card>
        <Card title="Vem beslutar" n={decider.n}>
          <ChoiceList stat={decider} />
          {followUp.n > 0 && (
            <Sub title="Får vi återkomma?">
              <p className="text-sm">
                <span className="display-number text-2xl">{pct(optionShare(followUp, "yes"))}</span> <span className="text-ink-muted">svarade Ja · n={followUp.n}</span>
              </p>
            </Sub>
          )}
        </Card>
      </div>

      <Card title="Med egna ord" note="Anteckningar från intervjuerna.">
        <QuoteList quotes={quotes} />
      </Card>
    </div>
  );
}

function ReturnDialog({ records, returnId, onClose }: { records: InterviewRecord[]; returnId: string | null; onClose: () => void }) {
  const d = returnId ? returnDrilldown(records, returnId) : null;
  return (
    <Dialog open={!!d} onClose={onClose} title={d?.stat.label ?? ""} className="max-w-2xl">
      {d && (
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-muted">
            <span>
              Får den: <strong className="text-ink">{d.stat.companies}</strong> företag
            </span>
            <span>
              Värde <strong className="tabular text-ink">{fmtScore(d.stat.value.mean)}</strong> (n={d.stat.value.n})
            </span>
            <span>Används: {pct(d.stat.used.yes)}</span>
            <span>Ser effekt: {pct(d.stat.seen.yes)}</span>
          </div>
          <div className="flex flex-col gap-2">
            <Distribution counts={d.stat.value.distribution} className="h-3" />
            <div className="grid grid-cols-5 text-center text-xs text-ink-muted">
              {d.stat.value.distribution.map((c, i) => (
                <span key={i}>
                  <strong className="tabular text-ink">{c}</strong> × {i + 1}
                  <br />
                  {VALUE_OPTIONS[i].label}
                </span>
              ))}
            </div>
          </div>
          {d.stat.benefits.n > 0 && (
            <div className="flex flex-col gap-2">
              <h3 className="font-semibold">Nytta</h3>
              <CountList n={d.stat.benefits.n} items={d.stat.benefits.items} hideZero />
            </div>
          )}
          <div className="flex flex-col gap-2">
            <h3 className="font-semibold">Företagen</h3>
            <ul className="flex max-h-[50dvh] flex-col gap-2 overflow-y-auto">
              {d.companies.map((c) => (
                <li key={c.interviewId} className="flex flex-col gap-1 rounded-lg border border-line p-3">
                  <div className="flex items-center justify-between gap-3">
                    <a href={`/intervju/${c.interviewId}`} className="font-semibold hover:underline">
                      {c.company}
                    </a>
                    {c.value !== null && <span className="tabular rounded-sm bg-forest-800 px-1.5 py-0.5 text-xs font-semibold text-white">{c.value}</span>}
                  </div>
                  <p className="text-xs text-ink-muted">{[c.industry, c.from.length ? `från ${c.from.join(", ")}` : ""].filter(Boolean).join(" · ")}</p>
                  <p className="text-sm">
                    {[c.benefits.length ? `Nytta: ${c.benefits.join(", ")}` : "", c.used ? `Används: ${c.used}` : "", c.seen ? `Ser effekt: ${c.seen}` : ""].filter(Boolean).join(" · ") ||
                      "Inga svar om den här motprestationen."}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </Dialog>
  );
}
