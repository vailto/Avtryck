"use client";

import { useState } from "react";
import { SectionHeading } from "@/components/ui/section-heading";
import { calculatorDefaults } from "@/data/benefits";
import { compareFunding } from "@/domain/calculator";
import { formatSek, kr } from "@/domain/money";
import { formatNumber } from "@/lib/format";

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
        <SectionHeading eyebrow="Kalkylator" title="Lönar sig avgiften för initiativtagaren?">
          Avgiften, 8 % av det insamlade, betalar för granskning, spridning och rapporter som gör att fler företag går in, och med mer. Jämför med vad en förening hade fått ihop själv, och hur mycket tid det hade tagit.
        </SectionHeading>
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField label="Insamlat via Avtryck" value={via} onChange={setVia} suffix="kr" step={50_000} />
          <NumberField label="Egen insamling, uppskattat" value={own} onChange={setOwn} suffix="kr" step={50_000} />
          <NumberField label="Föreningens tid, egen insamling" value={ownHours} onChange={setOwnHours} suffix="timmar" step={10} />
          <NumberField label="Föreningens tid, med Avtryck" value={avtryckHours} onChange={setAvtryckHours} suffix="timmar" step={10} />
        </div>
        <p className="text-xs leading-relaxed text-ink-subtle">
          Räkneexempel. Förvalen är ett exempel och timmarna är uppskattningar, inte mätta värden. Ändra siffrorna
          för att pröva andra fall.{" "}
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
            <dt className="text-white/70">Avtrycks avgift, 8 %</dt>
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
