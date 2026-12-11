import { assertOre, type Ore } from "./money";

/**
 * Räknemodeller för effektrapporten (Avtryck Impact Report). Rena funktioner så att samma regler
 * gäller för ett projekt eller hundra, och så att varje siffra i rapporten går att räkna om.
 */

/** Aktivitetstimmar per år ur besök i månaden. En person som spelar en timme räknas som ett besök. */
export function activityHoursPerYear(visitsPerMonth: number, hoursPerVisit = 1, activeMonths = 12): number {
  if (visitsPerMonth < 0 || hoursPerVisit < 0 || activeMonths < 0 || activeMonths > 12) throw new Error("Ogiltigt underlag för aktivitetstimmar");
  return Math.round(visitsPerMonth * hoursPerVisit * activeMonths);
}

/** Kostnad per enhet i hela kronor (öre ut), avrundat till närmaste krona. 0 enheter ger null. */
export function costPerUnit(costOre: Ore, units: number): Ore | null {
  assertOre(costOre);
  if (units <= 0) return null;
  return Math.round(costOre / units / 100) * 100;
}

/**
 * Fördelar en effekt mellan finansiärer efter finansieringsandel, i hela enheter, så att summan blir exakt projektets
 * effekt. Största-resten-metoden. Det är en fördelningsmodell för transparens, inte ett påstående om orsakssamband,
 * och den garanterar att projektets effekt aldrig räknas mer än en gång när flera finansierar samma projekt.
 */
export function allocateImpact(total: number, contributionsOre: Ore[]): number[] {
  if (!Number.isInteger(total) || total < 0) throw new Error("Effekten ska vara ett heltal");
  contributionsOre.forEach(assertOre);
  const sum = contributionsOre.reduce((s, c) => s + c, 0);
  if (sum <= 0) return contributionsOre.map(() => 0);
  const exact = contributionsOre.map((c) => (total * c) / sum);
  const floors = exact.map(Math.floor);
  let rest = total - floors.reduce((s, f) => s + f, 0);
  const order = exact.map((e, i) => ({ i, r: e - Math.floor(e) })).sort((a, b) => b.r - a.r || a.i - b.i);
  for (const { i } of order) {
    if (rest <= 0) break;
    floors[i] += 1;
    rest -= 1;
  }
  return floors;
}

/** Uppskattning över flera år, som intervall när livslängden är ett intervall. */
export function overYears(perYear: number, years: number | [number, number]): [number, number] {
  const [lo, hi] = typeof years === "number" ? [years, years] : years;
  return [Math.round(perYear * lo), Math.round(perYear * hi)];
}

/** Certifieringsnivåer i Avtrycks egen verifieringsmodell. Nivån beror på dokumentation och uppföljning, aldrig på belopp. */
export type CertLevel = "partner" | "certified" | "verified_impact";

export interface CertEvidence {
  fundingVerified: boolean;
  publicPurposeDocumented: boolean;
  participationRegistered: boolean;
  projectCompleted: boolean;
  resultDocumented: boolean;
  goalsReviewed: boolean;
  impactReportCompiled: boolean;
  followedUpAfterCompletion: boolean;
  actualUseDocumented: boolean;
  reviewedByMethod: boolean;
}

/** Högsta nivå som underlaget räcker till, eller null om inte ens Avtryck Partner är uppfylld. */
export function certificationLevel(e: CertEvidence): CertLevel | null {
  const partner = e.fundingVerified && e.publicPurposeDocumented && e.participationRegistered;
  if (!partner) return null;
  const certified = e.projectCompleted && e.resultDocumented && e.goalsReviewed && e.impactReportCompiled;
  if (!certified) return "partner";
  const verified = e.followedUpAfterCompletion && e.actualUseDocumented && e.reviewedByMethod;
  return verified ? "verified_impact" : "certified";
}
