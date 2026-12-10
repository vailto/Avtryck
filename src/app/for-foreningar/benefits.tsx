"use client";

import { ArrowRight, Check, X } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { avoided, givebacks, reuseFlow } from "@/data/benefits";
import { cn } from "@/lib/cn";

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
