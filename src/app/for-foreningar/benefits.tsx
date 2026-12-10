"use client";

import { ArrowRight, Check, X } from "lucide-react";
import { useState } from "react";
import { SectionHeading } from "@/components/ui/section-heading";
import { avoided, calculatorDefaults, givebacks, reuseFlow } from "@/data/benefits";
import { compareFunding } from "@/domain/calculator";
import { formatSek, kr } from "@/domain/money";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";

/** Det föreningen slipper: egen insamling jämfört med Avtryck, rad för rad. */
export function AvoidedWork() {
  return (
    <section className="flex flex-col gap-8">
      <SectionHeading eyebrow="Det här slipper ni" title="Ni bygger. Vi sköter resten.">
        Det mesta av arbetet med en insamling handlar inte om projektet. Så här skiljer det sig att samla in själva mot att göra det via Avtryck.
      </SectionHeading>
      <div className="overflow-hidden rounded-lg border border-line bg-surface">
        <div className="hidden grid-cols-[180px_1fr_1fr] gap-6 border-b border-line bg-sand-50 px-6 py-3 text-xs font-medium text-ink-muted md:grid">
          <span />
          <span>På egen hand</span>
          <span>Med Avtryck</span>
        </div>
        <ul className="divide-y divide-line">
          {avoided.map((a) => (
            <li key={a.title} className="grid gap-1.5 px-5 py-4 text-sm md:grid-cols-[180px_1fr_1fr] md:gap-6 md:px-6">
              <span className="font-semibold">{a.title}</span>
              <span className="hidden gap-2.5 text-ink-muted md:flex">
                <X className="mt-0.5 size-4 shrink-0 text-ink-subtle" aria-hidden />
                <span>
                  <span className="sr-only">På egen hand: </span>
                  {a.own}
                </span>
              </span>
              <span className="flex gap-2.5">
                <Check className="mt-0.5 size-4 shrink-0 text-forest-700" aria-hidden />
                <span>
                  <span className="sr-only">Med Avtryck: </span>
                  {a.avtryck}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function NumberField({ label, value, onChange, suffix, step }: { label: string; value: number; onChange: (v: number) => void; suffix: string; step: number }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="text-ink-muted">{label}</span>
      <span className="flex items-center rounded-md border border-line-strong bg-surface focus-within:border-forest-700">
        <input
          type="number"
          inputMode="numeric"
          min={0}
          step={step}
          value={value}
          onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
          className="tabular w-full bg-transparent px-3 py-2.5 outline-none"
        />
        <span className="pr-3 text-ink-subtle">{suffix}</span>
      </span>
    </label>
  );
}

/** Kalkylator: avgiften, nettot och tiden föreningen sparar. Förvalen är ett räkneexempel. */
export function FeeCalculator() {
  const [via, setVia] = useState(calculatorDefaults.viaAvtryckOre / 100);
  const [own, setOwn] = useState(calculatorDefaults.ownFundraisingOre / 100);
  const [ownHours, setOwnHours] = useState(calculatorDefaults.ownHours);
  const [avtryckHours, setAvtryckHours] = useState(calculatorDefaults.avtryckHours);
  const r = compareFunding({ viaAvtryckOre: kr(via), ownFundraisingOre: kr(own), ownHours, avtryckHours });
  const reset = () => {
    setVia(calculatorDefaults.viaAvtryckOre / 100);
    setOwn(calculatorDefaults.ownFundraisingOre / 100);
    setOwnHours(calculatorDefaults.ownHours);
    setAvtryckHours(calculatorDefaults.avtryckHours);
  };

  return (
    <section id="kalkylator" className="grid scroll-mt-24 gap-10 rounded-lg border border-line bg-surface p-6 md:p-10 lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col gap-6">
        <SectionHeading eyebrow="Kalkylator" title="Räkna på ert projekt">
          Avtrycks del, 8 % av det insamlade, betalar för granskning, spridning och rapporter som gör att fler företag går in, och med mer. Jämför med vad ni tror att ni hade fått ihop själva, och hur mycket tid det hade tagit.
        </SectionHeading>
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField label="Insamlat via Avtryck" value={via} onChange={setVia} suffix="kr" step={50_000} />
          <NumberField label="Egen insamling, uppskattat" value={own} onChange={setOwn} suffix="kr" step={50_000} />
          <NumberField label="Er tid, egen insamling" value={ownHours} onChange={setOwnHours} suffix="timmar" step={10} />
          <NumberField label="Er tid, med Avtryck" value={avtryckHours} onChange={setAvtryckHours} suffix="timmar" step={10} />
        </div>
        <p className="text-xs leading-relaxed text-ink-subtle">
          Räkneexempel. Förvalen är ett exempel och timmarna är uppskattningar, inte mätta värden. Ändra siffrorna så
          att de passar ert projekt.{" "}
          <button onClick={reset} className="underline underline-offset-2 hover:text-ink">
            Återställ exemplet
          </button>
        </p>
      </div>
      <div className="flex flex-col justify-between gap-6 rounded-lg bg-forest-900 p-6 text-white md:p-8">
        <dl className="flex flex-col divide-y divide-white/15 text-sm">
          <div className="flex justify-between gap-4 pb-3">
            <dt className="text-white/70">Insamlat via Avtryck</dt>
            <dd className="tabular">{formatSek(kr(via))}</dd>
          </div>
          <div className="flex justify-between gap-4 py-3">
            <dt className="text-white/70">Avtrycks del, 8 %</dt>
            <dd className="tabular">−{formatSek(r.feeOre)}</dd>
          </div>
          <div className="flex justify-between gap-4 py-3 font-semibold">
            <dt>Till projektet</dt>
            <dd className="tabular">{formatSek(r.netOre)}</dd>
          </div>
          <div className="flex justify-between gap-4 pt-3">
            <dt className="text-white/70">Egen insamling</dt>
            <dd className="tabular text-white/70">{formatSek(kr(own))}</dd>
          </div>
        </dl>
        <div className="grid gap-6 border-t border-white/15 pt-6 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <span className="display-number text-4xl">
              {r.differenceOre >= 0 ? "+" : "−"}
              {formatSek(Math.abs(r.differenceOre))}
            </span>
            <span className="text-sm text-white/70">{r.differenceOre >= 0 ? "mer till projektet" : "mindre till projektet"}</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="display-number text-4xl">{formatNumber(r.hoursSaved)} h</span>
            <span className="text-sm text-white/70">ideell tid som går till bygget i stället</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Uppgifterna skrivs en gång och används överallt. */
export function ReuseFlow() {
  return (
    <section className="flex flex-col gap-8">
      <SectionHeading eyebrow="Skriv det en gång" title="Samma uppgifter, hela vägen.">
        Det ni fyller i när ni ansöker följer med till projektsidan, avtalen, materialet och rapporten. Ni skriver aldrig samma sak två gånger.
      </SectionHeading>
      <ul className="flex flex-col gap-3">
        {reuseFlow.map((r) => (
          <li key={r.input} className="grid items-center gap-3 rounded-lg border border-line bg-surface p-4 md:grid-cols-[280px_32px_1fr]">
            <span className="text-sm font-semibold">{r.input}</span>
            <ArrowRight className="hidden size-4 text-ink-subtle md:block" aria-hidden />
            <span className="flex flex-wrap gap-2">
              {r.outputs.map((o) => (
                <span key={o} className="rounded-full bg-forest-50 px-3 py-1 text-xs font-medium text-forest-800">
                  {o}
                </span>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Vad föreningen får tillbaka, och en röst från en förening som gjort det. */
export function Givebacks() {
  return (
    <section className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
      <div className="flex flex-col gap-8">
        <SectionHeading eyebrow="Det ni får" title="Mer än pengarna." />
        <ul className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
          {givebacks.map((g) => (
            <li key={g.title} className="flex flex-col gap-1.5 border-t-2 border-forest-700 pt-4">
              <span className="font-semibold">{g.title}</span>
              <span className="hidden text-sm leading-relaxed text-ink-muted sm:block">{g.body}</span>
            </li>
          ))}
        </ul>
      </div>
      <figure className={cn("flex flex-col justify-between gap-6 rounded-lg bg-sand-100 p-6 sm:p-8")}>
        <blockquote className="font-display font-semibold text-2xl leading-snug text-balance">
          ”Vi är föräldrar, inte projektledare. Avtryck gjorde budgeten och rapporteringen begriplig, så vi kunde lägga tiden på bygget.”
        </blockquote>
        <figcaption className="flex flex-col gap-1 text-sm">
          <span className="font-medium">Emma Nilsson, Mölndals Föräldranätverk</span>
          <span className="text-ink-muted">Byggde Lekplats för alla i Mölndal</span>
          <span className="text-xs text-ink-subtle">Citatet och personen är fiktiva.</span>
        </figcaption>
      </figure>
    </section>
  );
}
