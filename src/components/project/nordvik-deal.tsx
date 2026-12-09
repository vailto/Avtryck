"use client";

import { ArrowRight, Check, Info } from "lucide-react";
import type { nordvikDeal } from "@/data/selectors";
import { formatPercent, formatSek } from "@/domain/money";

type Deal = NonNullable<ReturnType<typeof nordvikDeal>>;

/**
 * Presentationens starkaste ögonblick: Nordviks bidrag tar projektet över grundnivån.
 * Visar före och efter, vilken gräns som passerades och Avtrycks beräknade avgift. Alla siffror kommer från `nordvikDeal`.
 */
export function NordvikDealCard({ deal }: { deal: Deal }) {
  const scale = deal.top.grossOre;
  const pos = (ore: number) => `${Math.min(100, (ore / scale) * 100)}%`;
  const crossedGoal = deal.crossed.some((c) => c.level.kind === "goal");
  return (
    <section data-tour="affaren" aria-label="Nordviks bidrag" className="overflow-hidden rounded-xl border border-forest-100 bg-surface shadow-soft">
      <div className="flex flex-col gap-1 bg-forest-900 px-6 py-5 text-white md:px-8">
        <span className="text-xs font-semibold tracking-[0.08em] text-forest-300 uppercase">Affären</span>
        <h2 className="text-2xl leading-tight text-balance md:text-3xl">
          Nordviks {formatSek(deal.amountOre)} gör att planen blir av
        </h2>
      </div>

      <div className="flex flex-col gap-7 p-6 md:p-8">
        <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
          <div className="flex flex-col">
            <span className="text-xs text-ink-muted">Insamlat före</span>
            <span className="tabular text-2xl font-bold tracking-tight text-ink-muted">{formatSek(deal.beforeOre)}</span>
          </div>
          <ArrowRight className="mb-1.5 size-5 text-ink-subtle" aria-hidden />
          <div className="flex flex-col">
            <span className="text-xs text-ink-muted">Efter Nordvik, {deal.tierName}</span>
            <span className="tabular text-3xl font-bold tracking-tight text-forest-800">{formatSek(deal.afterOre)}</span>
          </div>
          <div className="flex flex-col border-l border-line pl-8">
            <span className="text-xs text-ink-muted">Avtrycks avgift, 5 %, om insamlingen stängde nu</span>
            <span className="tabular text-3xl font-bold tracking-tight">{formatSek(deal.feeIfClosedOre)}</span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="relative h-3 rounded-full bg-sand-200">
            <div className="absolute inset-y-0 left-0 rounded-l-full bg-forest-300" style={{ width: pos(deal.beforeOre) }} />
            <div className="absolute inset-y-0 bg-forest-800" style={{ left: pos(deal.beforeOre), width: `calc(${pos(deal.afterOre)} - ${pos(deal.beforeOre)})` }} />
            <span aria-hidden className="absolute -top-1.5 h-6 w-0.5 bg-ink" style={{ left: pos(deal.goal.grossOre) }} />
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink-muted">
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-forest-300" aria-hidden /> Andra företag
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-forest-800" aria-hidden /> Nordvik
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-0.5 bg-ink" aria-hidden /> Grundnivå {formatSek(deal.goal.grossOre)}
            </span>
            <span>Hela stapeln: finansieringsmålet {formatSek(deal.top.grossOre)}</span>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {crossedGoal && (
            <p className="flex items-start gap-2 rounded-lg bg-forest-50 p-4 text-sm leading-relaxed">
              <Check className="mt-0.5 size-4 shrink-0 text-forest-800" aria-hidden />
              <span>
                <span className="font-semibold">Grundnivån är passerad.</span> Den räcker för att bygga planen, så projektet blir av. Grundnivån är allt
                eller inget: utan Nordvik hade inga pengar dragits.
              </span>
            </p>
          )}
          <p className="flex items-start gap-2 rounded-lg bg-sand-50 p-4 text-sm leading-relaxed">
            <Info className="mt-0.5 size-4 shrink-0 text-ink-muted" aria-hidden />
            <span>
              <span className="font-semibold">Varför både &quot;Projektet blir av&quot; och &quot;{formatPercent(deal.ratioToTop)} finansierat&quot;?</span>{" "}
              Procenten räknas mot det högre finansieringsmålet, som också omfattar belysning och en komplett anläggning.
            </span>
          </p>
          <div className="flex flex-col gap-2 rounded-lg border border-line p-4 text-sm leading-relaxed">
            <dl className="flex flex-col gap-1">
              <div className="flex justify-between gap-3">
                <dt className="text-ink-muted">Beräknad avgift</dt>
                <dd className="tabular font-semibold">{formatSek(deal.feeIfClosedOre)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-muted">Fått in hittills</dt>
                <dd className="tabular font-semibold">{formatSek(deal.feeCollectedOre)}</dd>
              </div>
            </dl>
            <span className="text-xs text-ink-muted">
              Avgiften tas ut först när insamlingen stänger och företagen betalar. Till dess är den en beräkning, inte en intäkt. Belopp och företag är
              fiktiva.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
