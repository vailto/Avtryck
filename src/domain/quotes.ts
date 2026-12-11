/**
 * Från idé till budget: föreningen beskriver vad som behövs (delar), företag lämnar offerter på allt eller på delar,
 * och föreningen väljer offerter och lägger till egna poster. Det som blir kvar är budgeten, som blir grundnivån.
 * Rena funktioner; demosidorna räknar aldrig belopp själva.
 */
import { grossFromNet, type Ore } from "./money";

/** Hur föreningen vill ha hjälp med en del av projektet. */
export type NeedApproach = "material" | "install" | "turnkey";

export const needApproachLabel: Record<NeedApproach, string> = {
  material: "Bara material, vi bygger själva",
  install: "Material och montering",
  turnkey: "Hela åtagandet med leverans",
};

export const needApproachHint: Record<NeedApproach, string> = {
  material: "Föreningen och de ideella gör jobbet. Offerten gäller bara det som ska köpas in.",
  install: "Firman levererar och monterar. Föreningen sköter resten, till exempel markförberedelse eller städning.",
  turnkey: "Firman tar hela ansvaret från start till färdig leverans och besiktning.",
};

export interface NeedPart {
  id: string;
  label: string;
  approach: NeedApproach;
}

export interface Quote {
  id: string;
  supplier: string;
  scope: string;
  amountOre: Ore;
  /** Delarna som offerten täcker. Täcker den alla delar är det en offert på hela projektet. */
  partIds: string[];
}

export interface OwnItem {
  id: string;
  label: string;
  amountOre: Ore;
}

/** Om offerten gäller hela projektet, det vill säga täcker varje del. */
export function coversAll(quote: Quote, parts: NeedPart[]): boolean {
  return parts.length > 0 && parts.every((p) => quote.partIds.includes(p.id));
}

export interface PartCoverage {
  part: NeedPart;
  /** Valda offerter som täcker delen. */
  quoteIds: string[];
  status: "missing" | "covered" | "double";
}

/** Vilka delar som täcks av de valda offerterna: saknas, täcks en gång eller täcks dubbelt. */
export function partCoverage(parts: NeedPart[], quotes: Quote[], selectedIds: string[]): PartCoverage[] {
  const selected = quotes.filter((q) => selectedIds.includes(q.id));
  return parts.map((part) => {
    const quoteIds = selected.filter((q) => q.partIds.includes(part.id)).map((q) => q.id);
    return { part, quoteIds, status: quoteIds.length === 0 ? "missing" : quoteIds.length === 1 ? "covered" : "double" };
  });
}

export interface QuoteBudget {
  quotesOre: Ore;
  ownOre: Ore;
  /** Det projektet behöver, netto. */
  netOre: Ore;
  /** Grundnivån att samla in, där granskning, spridning och rapporter ingår. */
  grossOre: Ore;
  feeOre: Ore;
}

/** Budgeten ur valda offerter och föreningens egna poster. */
export function budgetFromQuotes(quotes: Quote[], selectedIds: string[], own: OwnItem[]): QuoteBudget {
  const quotesOre = quotes.filter((q) => selectedIds.includes(q.id)).reduce((s, q) => s + q.amountOre, 0);
  const ownOre = own.reduce((s, o) => s + Math.max(0, o.amountOre), 0);
  const netOre = quotesOre + ownOre;
  const grossOre = netOre > 0 ? grossFromNet(netOre) : 0;
  return { quotesOre, ownOre, netOre, grossOre, feeOre: grossOre - netOre };
}

/**
 * Väljer en offert. En offert på hela projektet ersätter valda offerter på delar, och tvärtom,
 * så att ingen del betalas två gånger av misstag.
 */
export function toggleQuote(quotes: Quote[], selectedIds: string[], id: string): string[] {
  if (selectedIds.includes(id)) return selectedIds.filter((s) => s !== id);
  const picked = quotes.find((q) => q.id === id);
  if (!picked) return selectedIds;
  const overlaps = (q: Quote) => q.partIds.some((p) => picked.partIds.includes(p));
  return [...selectedIds.filter((s) => !overlaps(quotes.find((q) => q.id === s)!)), id];
}
