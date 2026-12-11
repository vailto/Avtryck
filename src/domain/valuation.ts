import { assertOre, type Ore } from "./money";

/**
 * Värdering och periodisering av motprestationer i ett sponsoravtal.
 * Rena funktioner: samma regler ska kunna generera rapporten för ett företag eller för hundra.
 */

/** En leverans som kostnadsförs linjärt över ett antal månader, från och med en startmånad ("2027-06"). */
export interface DeliverySlice {
  startMonth: string;
  months: number;
  /** Relativ vikt mot andra leveranser av samma motprestation, t.ex. tre artiklar med vikt 1 vardera. */
  weight: number;
}

export interface ValuedItem {
  id: string;
  marketValueOre: Ore;
  slices: DeliverySlice[];
}

export interface ValuationSummary {
  costOre: Ore;
  marketValueOre: Ore;
  /** Marknadsvärde minus kostnad. Positivt betyder att motprestationerna värderas högre än det som betalats. */
  differenceOre: Ore;
  /** Marknadsvärde / kostnad, t.ex. 1,3. */
  valueRatio: number;
}

export function valuationSummary(costOre: Ore, items: Pick<ValuedItem, "marketValueOre">[]): ValuationSummary {
  assertOre(costOre);
  const marketValueOre = items.reduce((s, i) => s + i.marketValueOre, 0);
  return {
    costOre,
    marketValueOre,
    differenceOre: marketValueOre - costOre,
    valueRatio: costOre > 0 ? marketValueOre / costOre : 0,
  };
}

/**
 * Fördelar ett belopp i proportion till vikter, i hela kronor, så att summan blir exakt beloppet.
 * Största-resten-metoden: avrunda nedåt och ge de återstående kronorna till de största resterna.
 */
export function allocateProportionally(totalOre: Ore, weights: number[]): Ore[] {
  assertOre(totalOre);
  if (totalOre % 100 !== 0) throw new Error("Beloppet ska vara hela kronor");
  const totalKr = totalOre / 100;
  const sum = weights.reduce((s, w) => s + w, 0);
  if (sum <= 0) return weights.map(() => 0);
  const exact = weights.map((w) => (totalKr * w) / sum);
  const floors = exact.map(Math.floor);
  let rest = totalKr - floors.reduce((s, f) => s + f, 0);
  const order = exact.map((e, i) => ({ i, r: e - Math.floor(e) })).sort((a, b) => b.r - a.r || a.i - b.i);
  for (const { i } of order) {
    if (rest <= 0) break;
    floors[i] += 1;
    rest -= 1;
  }
  return floors.map((k) => k * 100);
}

/**
 * Företagets kostnad fördelad på motprestationerna efter deras marknadsvärde.
 * Det är kostnaden, inte marknadsvärdet, som bokförs och periodiseras.
 */
export function allocateCost(costOre: Ore, items: ValuedItem[]): Map<string, Ore> {
  const parts = allocateProportionally(
    costOre,
    items.map((i) => i.marketValueOre),
  );
  return new Map(items.map((item, idx) => [item.id, parts[idx]]));
}

function addMonths(month: string, n: number): string {
  const [y, m] = month.split("-").map(Number);
  const total = y * 12 + (m - 1) + n;
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, "0")}`;
}

/** Kostnad per månad för en motprestation: varje leverans får sin andel, fördelad linjärt över sina månader. */
export function monthlyCost(allocatedOre: Ore, slices: DeliverySlice[]): Map<string, Ore> {
  const perSlice = allocateProportionally(
    allocatedOre,
    slices.map((s) => s.weight),
  );
  const out = new Map<string, Ore>();
  slices.forEach((slice, idx) => {
    const months = Array.from({ length: slice.months }, (_, k) => addMonths(slice.startMonth, k));
    const perMonth = allocateProportionally(
      perSlice[idx],
      months.map(() => 1),
    );
    months.forEach((m, k) => out.set(m, (out.get(m) ?? 0) + perMonth[k]));
  });
  return out;
}

export interface PeriodizationRow {
  id: string;
  allocatedOre: Ore;
  /** Kostnad per räkenskapsår (kalenderår), i samma ordning som `years`. */
  byYear: Ore[];
}

export interface Periodization {
  years: number[];
  rows: PeriodizationRow[];
  totalByYear: Ore[];
  totalOre: Ore;
}

/**
 * Periodiseringsplan per kalenderår: kostnaden fördelas på motprestationerna efter marknadsvärde och
 * kostnadsförs när de levereras, linjärt över avtalsperioden för det som löper över flera år.
 */
export function periodize(costOre: Ore, items: ValuedItem[]): Periodization {
  const allocation = allocateCost(costOre, items);
  const monthly = items.map((item) => ({ item, months: monthlyCost(allocation.get(item.id) ?? 0, item.slices) }));
  const yearSet = new Set<number>();
  monthly.forEach(({ months }) => months.forEach((_, m) => yearSet.add(Number(m.slice(0, 4)))));
  const years = [...yearSet].sort((a, b) => a - b);
  if (years.length > 0) {
    // Inga hål i tabellen, även om ett år saknar leveranser.
    const full = Array.from({ length: years[years.length - 1] - years[0] + 1 }, (_, i) => years[0] + i);
    years.splice(0, years.length, ...full);
  }
  const rows = monthly.map(({ item, months }) => {
    const byYear = years.map((y) => [...months].filter(([m]) => m.startsWith(`${y}-`)).reduce((s, [, v]) => s + v, 0));
    return { id: item.id, allocatedOre: allocation.get(item.id) ?? 0, byYear };
  });
  const totalByYear = years.map((_, i) => rows.reduce((s, r) => s + r.byYear[i], 0));
  return { years, rows, totalByYear, totalOre: totalByYear.reduce((s, v) => s + v, 0) };
}

/** Den del av kostnaden som ännu inte kostnadsförts vid ett bokslut, dvs. förutbetald kostnad i balansräkningen. */
export function prepaidAt(p: Periodization, closingYear: number): { shortTermOre: Ore; longTermOre: Ore } {
  const after = p.years.map((y, i) => ({ y, v: p.totalByYear[i] })).filter((r) => r.y > closingYear);
  const shortTermOre = after.find((r) => r.y === closingYear + 1)?.v ?? 0;
  const longTermOre = after.filter((r) => r.y > closingYear + 1).reduce((s, r) => s + r.v, 0);
  return { shortTermOre, longTermOre };
}
