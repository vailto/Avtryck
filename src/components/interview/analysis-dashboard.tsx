"use client";

import { Quote as QuoteIcon } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/ui/empty-state";
import { entriesOf, evidenceByMost, nonZero, quotes, spontaneousNeeds, tally, valueToday, type Tally } from "@/domain/interview/insights";
import { MUTED_OPTIONS, PROJECT_ANSWERS, PROJECT_FOLLOW_UPS, SOURCE_LABEL, VIEWS, labelOf, missingTitle, summaryLines } from "@/domain/interview/template";
import type { InterviewRecord } from "@/domain/interview/types";
import { cn } from "@/lib/cn";
import { FilterBar, useFilteredInterviews } from "./analysis-filters";

export function Card({ title, children, className, note }: { title: string; children: React.ReactNode; className?: string; note?: string }) {
  return (
    <section className={cn("flex flex-col gap-4 rounded-lg border border-line bg-surface p-5 sm:p-6", className)}>
      <header>
        <h2 className="text-lg">{title}</h2>
        {note && <p className="mt-0.5 text-sm text-ink-muted">{note}</p>}
      </header>
      {children}
    </section>
  );
}

/** "3 av 5" med en stapel. Vid små underlag är antalet viktigare än procenten. */
export function CountRow({ label, count, of, muted }: { label: string; count: number; of: number; muted?: boolean }) {
  const share = of > 0 ? count / of : 0;
  return (
    <li className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className={muted ? "text-ink-muted" : undefined}>{label}</span>
        <span className="tabular shrink-0 text-ink-muted">
          <span className="font-semibold text-ink">{count}</span> av {of}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-sand-100">
        <div className={cn("h-full rounded-full", muted ? "bg-sand-300" : "bg-forest-500")} style={{ width: `${share * 100}%` }} />
      </div>
    </li>
  );
}

/** Hur många fick frågan och hur många som inte svarade. */
export function AskedNote({ t }: { t: Pick<Tally, "asked" | "answered"> }) {
  const missing = t.asked - t.answered;
  return (
    <p className="text-xs text-ink-muted">
      {t.asked} fick frågan{missing > 0 ? ` · ${missing} inte besvarat` : ""}
    </p>
  );
}

export function TallyList({ t, empty = "Ingen har fått frågan ännu." }: { t: Tally; empty?: string }) {
  if (t.asked === 0) return <p className="text-sm text-ink-subtle">{empty}</p>;
  const rows = nonZero(t);
  return (
    <div className="flex flex-col gap-3">
      {rows.length === 0 ? (
        <p className="text-sm text-ink-subtle">Inga svar ännu.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {rows.map((r) => (
            <CountRow key={r.id} label={r.label} count={r.count} of={t.answered} muted={MUTED_OPTIONS.has(r.id)} />
          ))}
        </ul>
      )}
      <AskedNote t={t} />
    </div>
  );
}

function Sub({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 border-t border-line pt-4">
      <p className="text-sm font-medium">{title}</p>
      {children}
    </div>
  );
}

type QuoteItem = { id: string; company: string; view: string; text: string };

export function QuoteList({ items, limit = 6 }: { items: QuoteItem[]; limit?: number }) {
  const [all, setAll] = useState(false);
  if (items.length === 0) return <p className="text-sm text-ink-subtle">Inga citat ännu.</p>;
  const shown = all ? items : items.slice(0, limit);
  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-3">
        {shown.map((q) => (
          <li key={q.id} className="flex gap-3 rounded-lg bg-sand-50 p-3">
            <QuoteIcon className="mt-0.5 size-4 shrink-0 text-forest-500" aria-hidden />
            <div className="flex min-w-0 flex-col gap-1">
              <p className="text-[15px] leading-relaxed whitespace-pre-line">{q.text}</p>
              <p className="text-xs text-ink-muted">
                <span className="font-semibold">{q.company}</span> · {q.view}
              </p>
            </div>
          </li>
        ))}
      </ul>
      {items.length > limit && (
        <button type="button" onClick={() => setAll((a) => !a)} className="self-start text-sm font-semibold text-forest-700 hover:underline">
          {all ? "Visa färre" : `Visa alla ${items.length}`}
        </button>
      )}
    </div>
  );
}

/** Dashboarden som sammanställer intervjuerna automatiskt. */
export function AnalysisDashboard() {
  const { items, legacy, error, filters, setFilters, filtered } = useFilteredInterviews();
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <p className="eyebrow">Kundvalidering</p>
        <h1 className="text-3xl">Analys av företagsintervjuerna</h1>
        <p className="max-w-2xl text-ink-muted">Allt visas som antal av dem som fick frågan. Inte besvarat, Vet ej och Annat hålls isär.</p>
      </header>
      {error && <p className="rounded-lg bg-[#f5e3e0] px-4 py-3 text-sm text-critical">{error}</p>}
      {!items ? (
        <p className="py-10 text-center text-ink-muted">Hämtar intervjuer…</p>
      ) : (
        <>
          <FilterBar filters={filters} onChange={setFilters} total={items.length} shown={filtered.length} legacy={legacy} />
          {filtered.length === 0 ? (
            <EmptyState title="Inga intervjuer i urvalet">
              {items.length === 0 ? "Genomför den första intervjun så fylls analysen på automatiskt." : "Ändra filtren, eller ta med påbörjade intervjuer."}
            </EmptyState>
          ) : (
            <Dashboard records={filtered} />
          )}
        </>
      )}
    </div>
  );
}

function Dashboard({ records }: { records: InterviewRecord[] }) {
  const entries = useMemo(() => entriesOf(records), [records]);
  const value = useMemo(() => valueToday(entries), [entries]);
  const evidence = useMemo(() => evidenceByMost(entries), [entries]);
  const needs = useMemo(() => spontaneousNeeds(entries), [entries]);
  const t = (id: string) => tally(entries, id);
  const allQuotes = useMemo(() => quotes(entries, VIEWS.map((v) => v.id)), [entries]);

  return (
    <div className="flex flex-col gap-6">
      <Card title="Intervju för intervju" note="Vad styrde beslutet, vad gav värde, vad saknades, vad valde de och vad skulle det påverka.">
        <ul className="flex flex-col divide-y divide-line">
          {records.map((rec) => {
            const lines = summaryLines(rec.answers, rec.source).filter((l) => l.key !== "today");
            return (
              <li key={rec.id} className="flex flex-col gap-1.5 py-3">
                <Link href={`/intervju/${rec.id}`} className="font-semibold hover:underline">
                  {rec.answers.company.name || "Namnlöst företag"}
                </Link>
                <span className="text-xs text-ink-muted">{SOURCE_LABEL[rec.source ?? "interview"]}</span>
                <p className="text-[15px] leading-relaxed text-ink-muted">
                  {lines
                    .filter((l) => l.answer !== "Inte besvarat" && l.answer !== "Inte tillämpligt.")
                    .map((l) => l.answer)
                    .join(" ")}
                </p>
              </li>
            );
          })}
        </ul>
      </Card>

      <h2 className="pt-2 text-xl">Del 1 · Sponsringen i dag</h2>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Vad de stöttat det senaste året">
          <TallyList t={t("supported")} />
          <Sub title="Hur de bidragit">
            <TallyList t={t("contribution")} />
          </Sub>
          <Sub title="Ungefär per år">
            <TallyList t={t("amount")} />
          </Sub>
        </Card>
        <Card title="Senaste beslutet">
          <TallyList t={t("decision_kind")} />
          <Sub title="Avgjorde vid ja">
            <TallyList t={t("reason_yes")} />
          </Sub>
          <Sub title="Avgjorde vid nej eller avslut">
            <TallyList t={t("reason_no")} />
          </Sub>
          <Sub title="Vem beslutade">
            <TallyList t={t("decider")} />
          </Sub>
        </Card>
        <Card title="Vad samarbetet gav" note="Fick, använde och betydde mest, bland dem med ett genomfört samarbete." className="lg:col-span-2">
          {value.answered === 0 ? (
            <p className="text-sm text-ink-subtle">Inga svar ännu.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[30rem] text-sm">
                <thead>
                  <tr className="border-b border-line text-left text-ink-muted">
                    <th className="py-2 font-medium">Sak</th>
                    <th className="w-20 py-2 text-right font-medium">Fick</th>
                    <th className="w-24 py-2 text-right font-medium">Använde</th>
                    <th className="w-28 py-2 text-right font-medium">Betydde mest</th>
                  </tr>
                </thead>
                <tbody>
                  {value.rows.map((r) => (
                    <tr key={r.id} className="border-b border-line last:border-b-0">
                      <td className="py-2.5">{r.label}</td>
                      <td className="tabular py-2.5 text-right">
                        {r.got} av {value.answered}
                      </td>
                      <td className="tabular py-2.5 text-right">{r.id === "continued" || r.id === "other" ? "–" : `${r.used} av ${r.got}`}</td>
                      <td className="tabular py-2.5 text-right font-semibold">{r.most}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {value.nothing > 0 && <p className="mt-2 text-xs text-ink-muted">{value.nothing} fick inget särskilt.</p>}
            </div>
          )}
          <AskedNote t={value} />
        </Card>
        <Card title="Hur det märktes" note="Följdfrågan om det som betydde mest.">
          {evidence.length === 0 ? (
            <p className="text-sm text-ink-subtle">Inga svar ännu.</p>
          ) : (
            evidence.map((e, i) =>
              i === 0 ? (
                <div key={e.id} className="flex flex-col gap-3">
                  <p className="text-sm font-medium">{e.label}</p>
                  <TallyList t={e.tally} />
                </div>
              ) : (
                <Sub key={e.id} title={e.label}>
                  <TallyList t={e.tally} />
                </Sub>
              ),
            )
          )}
        </Card>
        <Card
          title={missingTitle(needs.formNeeds.asked > 0 ? "mixed" : "interview")}
          note="I intervjun svarar företaget innan några alternativ visas. I enkäten ser de alternativen direkt, så där vet vi att de känner igen behovet men inte om de hade nämnt det själva."
        >
          {needs.needs.asked > 0 && (
            <div className="flex flex-col gap-3">
              <p className="text-sm font-medium">Intervju: spontant uttryckt behov</p>
              <TallyList t={needs.needs} />
              <Sub title="Vad hände">
                <TallyList t={needs.why} />
              </Sub>
            </div>
          )}
          {needs.formNeeds.asked > 0 && (
            <Sub title="Enkät: valt bland alternativen">
              <TallyList t={needs.formNeeds} />
              <Sub title="Vad hände">
                <TallyList t={needs.formWhy} />
              </Sub>
            </Sub>
          )}
          {needs.needs.asked + needs.formNeeds.asked === 0 && <p className="text-sm text-ink-subtle">Ingen har fått frågan ännu.</p>}
        </Card>
      </div>

      <h2 className="pt-2 text-xl">Del 2 · Projektet och exemplen</h2>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Svar på förfrågan om 25 000 kr" note="Innan exemplen visades.">
          <TallyList t={t("project_answer")} />
          {Object.entries(PROJECT_FOLLOW_UPS).map(([answer, f]) => {
            const ft = t(f.id);
            return ft.asked > 0 ? (
              <Sub key={answer} title={`${labelOf(PROJECT_ANSWERS, answer)}: ${f.text.toLowerCase()}`}>
                <TallyList t={ft} />
              </Sub>
            ) : null;
          })}
          {t("project_reaction").asked > 0 && (
            <Sub title="Mall 2: vad skulle de göra med förfrågan (utan belopp)">
              <TallyList t={t("project_reaction")} />
            </Sub>
          )}
        </Card>
        <Card title="Valen efter visningen" note="Högst två per företag. Se Produktinsikter för jämförelsen med spontana behov.">
          <TallyList t={t("offers_picked")} />
          <Sub title="Vad det skulle förändra (förstahandsvalet)">
            <TallyList t={t("impact")} />
          </Sub>
          <Sub title="Varför de valde bort motprestationerna">
            <TallyList t={t("optout_reason")} />
          </Sub>
        </Card>
      </div>

      <Card title="Deras egna ord">
        <QuoteList items={allQuotes} />
      </Card>
    </div>
  );
}
