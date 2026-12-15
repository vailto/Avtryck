import type { Ore } from "@/domain/money";
import { kr } from "@/domain/money";
import { AMOUNT_RANGES, ITEM_IDS, RETURNS, returnItemId } from "./guide";
import type { InterviewAnswers, Sponsorship } from "./types";

/** Sponsorskapen räknas bara när företaget svarat att de sponsrar något i dag. */
export function activeSponsorships(a: InterviewAnswers): Sponsorship[] {
  return a.choices[ITEM_IDS.sponsorsToday]?.[0] === "yes" ? a.sponsorships : [];
}

/**
 * Årsbelopp för ett sponsorskap: exakt belopp om det finns, annars mitten av spannet.
 * Över 1 miljon räknas som 1 miljon (lägsta värdet), så att uppskattningen inte blåses upp.
 */
export function sponsorshipAmount(s: Sponsorship): { ore: Ore; exact: boolean } | null {
  if (s.amountOre !== null && Number.isFinite(s.amountOre)) return { ore: s.amountOre, exact: true };
  const r = AMOUNT_RANGES.find((x) => x.id === s.amountRange);
  if (!r) return null;
  return { ore: kr(r.maxKr === null ? r.minKr : (r.minKr + r.maxKr) / 2), exact: false };
}

/** Uppskattat totalbelopp per år för företaget. null om inget belopp angetts. */
export function totalAmount(a: InterviewAnswers): { ore: Ore; exact: boolean } | null {
  const amounts = activeSponsorships(a).map(sponsorshipAmount).filter((x): x is { ore: Ore; exact: boolean } => x !== null);
  if (amounts.length === 0) return null;
  return { ore: amounts.reduce((sum, x) => sum + x.ore, 0), exact: amounts.every((x) => x.exact) };
}

/** Motprestationerna företaget får, samlat från alla sponsorskap, i guidens ordning. "Inget särskilt" ingår inte. */
export function returnsInUse(a: InterviewAnswers): string[] {
  const used = new Set(activeSponsorships(a).flatMap((s) => s.returns));
  return RETURNS.map((r) => r.id).filter((id) => id !== "nothing" && used.has(id));
}

/** Svar på en delfråga om en motprestation, bara om motprestationen fortfarande används. */
export function returnAnswer(a: InterviewAnswers, returnId: string, key: string): string[] {
  if (!returnsInUse(a).includes(returnId)) return [];
  return a.choices[returnItemId(returnId, key)] ?? [];
}
