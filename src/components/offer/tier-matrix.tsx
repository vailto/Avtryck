import { Check, Minus } from "lucide-react";
import { Fragment } from "react";
import { TierMark } from "@/components/ui/tier-mark";
import { deliverables, deliverableTitle, matrixCell, premiumPackage, TIER_ORDER, valueAreas, type PlaceTerms } from "@/data/offer";
import { formatSek } from "@/domain/money";
import type { SponsorshipTier } from "@/domain/types";

/**
 * Jämförelse av partnernivåerna, grupperad efter de fyra kundvärdena.
 * Raderna kommer från katalogen i `src/data/offer.ts`; kolumnerna är projektets egna nivåer och belopp.
 */
export function TierMatrix({ tiers, terms }: { tiers: SponsorshipTier[]; terms?: PlaceTerms }) {
  const columns = TIER_ORDER.map((tone) => tiers.find((t) => t.tone === tone)).filter((t): t is SponsorshipTier => Boolean(t));
  return (
    <div className="relative overflow-x-auto rounded-lg border border-line bg-surface">
      <table className="w-full min-w-[620px] sm:min-w-[760px] text-sm">
        <caption className="sr-only">Vad som ingår på varje partnernivå</caption>
        <thead>
          <tr className="border-b border-line bg-sand-50 align-bottom">
            <th scope="col" className="sticky left-0 z-10 w-40 bg-sand-50 sm:w-[38%] px-4 py-3 text-left text-xs font-medium text-ink-muted">
              Leverabel
            </th>
            {columns.map((t) => (
              <th key={t.id} scope="col" className="px-2 py-3 text-center font-normal">
                <TierMark tone={t.tone} name={t.name.replace(" Partner", "")} className="justify-center text-sm" />
                <span className="tabular mt-1 block text-xs text-ink-muted">{formatSek(t.amountOre)}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {valueAreas.map((area) => (
            <Fragment key={area.id}>
              <tr className="border-b border-line bg-forest-50/60">
                <th scope="colgroup" colSpan={columns.length + 1} className="sticky left-0 px-4 py-2 text-left text-xs font-semibold tracking-wide text-forest-800 uppercase">
                  {area.title}
                </th>
              </tr>
              {deliverables
                .filter((d) => d.area === area.id)
                .map((d) => (
                  <tr key={d.id} className="border-b border-line last:border-0">
                    <th scope="row" className="sticky left-0 z-10 bg-surface px-4 py-2.5 text-left font-normal">
                      <span className="block">{deliverableTitle(d, terms)}</span>
                      {d.detail && <span className="hidden text-xs text-ink-subtle sm:block">{d.detail}</span>}
                    </th>
                    {columns.map((t) => {
                      const cell = matrixCell(d, t.tone);
                      return (
                        <td key={t.id} className="px-2 py-2.5 text-center">
                          {cell === "included" ? (
                            <Check className="mx-auto size-4 text-forest-700" aria-label="Ingår" />
                          ) : cell === "addon" ? (
                            <span className="rounded-full border border-line px-2 py-0.5 text-xs text-ink-muted">Tillval</span>
                          ) : (
                            <Minus className="mx-auto size-4 text-line-strong" aria-label="Ingår inte" />
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
            </Fragment>
          ))}
        </tbody>
      </table>
      <p className="sr-only">{premiumPackage.priceNote}</p>
    </div>
  );
}
