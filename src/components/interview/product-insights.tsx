"use client";

import { useMemo } from "react";
import { EmptyState } from "@/components/ui/empty-state";
import { entriesOf, offerInsights, optOuts, projectVsOffers, quotes } from "@/domain/interview/insights";
import type { InterviewRecord } from "@/domain/interview/types";
import { Card, CountRow, QuoteList } from "./analysis-dashboard";
import { FilterBar, useFilteredInterviews } from "./analysis-filters";

/** Det ledningen främst vill kunna följa. */
const KEY_OFFERS = [
  { id: "material", label: "Vill ha material att publicera själva" },
  { id: "avtryck_channels", label: "Värderar att Avtryck sköter publiceringen" },
  { id: "sustainability", label: "Efterfrågar ett hållbarhetsunderlag" },
];

const ordinal = (n: number) => `${n}:${n === 1 || n === 2 ? "a" : "e"}`;

export function ProductInsights() {
  const { items, legacy, error, filters, setFilters, filtered } = useFilteredInterviews();
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <p className="eyebrow">Beslutsunderlag</p>
        <h1 className="text-3xl">Produktinsikter</h1>
        <p className="max-w-2xl text-ink-muted">
          Hur ofta ett behov kom upp spontant, hur ofta motsvarande exempel valdes efter visning och vad företagen trodde att det skulle påverka. Alla siffror är antal av dem som fick frågan.
        </p>
      </header>
      {error && <p className="rounded-lg bg-[#f5e3e0] px-4 py-3 text-sm text-critical">{error}</p>}
      {!items ? (
        <p className="py-10 text-center text-ink-muted">Hämtar intervjuer…</p>
      ) : (
        <>
          <FilterBar filters={filters} onChange={setFilters} total={items.length} shown={filtered.length} legacy={legacy} />
          {filtered.length === 0 ? <EmptyState title="Inga intervjuer i urvalet">Genomför intervjuer eller ändra filtren.</EmptyState> : <Insights records={filtered} />}
        </>
      )}
    </div>
  );
}

function Insights({ records }: { records: InterviewRecord[] }) {
  const entries = useMemo(() => entriesOf(records), [records]);
  const offers = useMemo(() => offerInsights(entries), [entries]);
  const outs = useMemo(() => optOuts(entries), [entries]);
  const cross = useMemo(() => projectVsOffers(entries), [entries]);
  const words = useMemo(() => quotes(entries, ["more", "offers", "first"]), [entries]);
  const pickedAsked = offers[0]?.pickedAsked ?? 0;
  const spontAsked = offers[0]?.spontaneousAsked ?? 0;
  const statedAsked = offers[0]?.statedAsked ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <section className="grid gap-3 sm:grid-cols-3" aria-label="Tre nyckeltal">
        {KEY_OFFERS.map((k) => {
          const o = offers.find((x) => x.id === k.id);
          return (
            <div key={k.id} className="rounded-lg border border-line bg-surface p-4 sm:p-5">
              <p className="display-number text-3xl">
                {o?.picked ?? 0} <span className="text-lg text-ink-muted">av {o?.pickedAsked ?? 0}</span>
              </p>
              <p className="text-sm font-medium">{k.label}</p>
              <p className="mt-0.5 text-xs text-ink-muted">Valde kortet efter visning · {o?.first ?? 0} som förstahandsval</p>
            </div>
          );
        })}
      </section>
      <Card
        title="Från behov till val"
        note={[
          spontAsked > 0 && `Intervju: ${spontAsked} svarade med egna ord innan några alternativ visades (spontant uttryckt behov).`,
          statedAsked > 0 && `Enkät: ${statedAsked} valde bland alternativen, så där vet vi att de känner igen behovet men inte om de hade nämnt det själva.`,
          `${pickedAsked} såg exemplen och valde. En utebliven kommentar betyder inte att behovet saknas.`,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <ol className="flex flex-col divide-y divide-line">
          {offers.map((o) => (
            <li key={o.id} className="grid gap-3 py-4 md:grid-cols-[12rem_1fr_1fr]">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs font-semibold text-ink-muted">
                  {o.first + o.picked === 0 ? "Inte vald" : `${ordinal(o.rank)} plats${o.sharedRank ? " (delad)" : ""}`}
                </span>
                <span className="font-semibold">{o.label}</span>
                {!o.current && <span className="text-xs text-ink-muted">Bara i mall 2</span>}
                {o.gotAsked > 0 && (
                  <span className="text-xs text-ink-muted">
                    Fick något liknande i dag: {o.gotToday} av {o.gotAsked}
                  </span>
                )}
              </div>
              <ul className="flex flex-col gap-2.5">
                {o.spontaneousAsked > 0 && <CountRow label="Saknades spontant (intervju)" count={o.spontaneous} of={o.spontaneousAsked} muted />}
                {o.statedAsked > 0 && <CountRow label="Uppgav att det saknades (enkät)" count={o.stated} of={o.statedAsked} muted />}
                {o.spontaneousAsked + o.statedAsked === 0 && <li className="text-sm text-ink-subtle">Inget motsvarande behov i del 1 att jämföra med</li>}
                <CountRow label="Valdes efter visning" count={o.picked} of={o.pickedAsked} />
                <CountRow label="Förstahandsval" count={o.first} of={o.pickedAsked} />
              </ul>
              <div className="flex flex-col gap-1.5 text-sm">
                {o.first === 0 ? (
                  <p className="text-ink-subtle">Ingen har valt det först.</p>
                ) : (
                  <>
                    <p className="font-medium">Skulle påverka ({o.first} som valt det först)</p>
                    {o.impacts.length === 0 ? (
                      <p className="text-ink-subtle">Inte besvarat.</p>
                    ) : (
                      <ul className="flex flex-col gap-0.5">
                        {o.impacts.map((x) => (
                          <li key={x.id} className="flex justify-between gap-3">
                            <span>{x.label}</span>
                            <span className="tabular font-semibold">{x.count}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {o.details.length > 0 && (
                      <p className="pt-1 text-ink-muted">I praktiken: {o.details.map((d) => `${d.label.toLowerCase()} (${d.count})`).join(", ")}</p>
                    )}
                  </>
                )}
              </div>
            </li>
          ))}
        </ol>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="När inget av exemplen valdes" note="Tre svar med olika betydelse, redovisade var för sig.">
          {outs.asked === 0 ? (
            <p className="text-sm text-ink-subtle">Inga svar ännu.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              <CountRow label="Vill bara bidra till projektet" count={outs.justContribute} of={outs.asked} />
              <CountRow label="Inget av detta är relevant" count={outs.noneRelevant} of={outs.asked} muted />
              <CountRow label="Vill ha något annat" count={outs.somethingElse} of={outs.asked} muted />
            </ul>
          )}
        </Card>
        <Card title="Projektet eller tillägget?" note="Reaktionen på projektet innan exemplen, mot om de sedan valde något exempel först.">
          {cross.n === 0 ? (
            <p className="text-sm text-ink-subtle">Inga svar ännu.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-ink-muted">
                  <th className="py-2 font-medium" />
                  <th className="py-2 text-right font-medium">Valde ett exempel</th>
                  <th className="py-2 text-right font-medium">Valde inget</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-line">
                  <td className="py-2.5">Intresserade av projektet</td>
                  <td className="tabular py-2.5 text-right font-semibold">{cross.projectAndOffer}</td>
                  <td className="tabular py-2.5 text-right font-semibold">{cross.projectOnly}</td>
                </tr>
                <tr>
                  <td className="py-2.5">Nej eller svårt att bedöma</td>
                  <td className="tabular py-2.5 text-right font-semibold">{cross.offerOnly}</td>
                  <td className="tabular py-2.5 text-right font-semibold">{cross.neither}</td>
                </tr>
              </tbody>
            </table>
          )}
          {cross.n > 0 && <p className="text-xs text-ink-muted">{cross.n} företag svarade på båda.</p>}
        </Card>
      </div>

      <Card title="Deras egna ord om behov och val">
        <QuoteList items={words} />
      </Card>
    </div>
  );
}
