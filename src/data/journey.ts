import { grossFromNet, kr, type Ore } from "@/domain/money";

/**
 * Exempel för den kommande initiativresan: idé → projektplan → finansiering → genomfört.
 * Allt är fiktivt och visas bara som förhandsvisning; inget av detta finns i datamodellen ännu.
 */

export const journeyStages = [
  { id: "idea", title: "Idé", body: "Föreningen presenterar initiativet. Grannar, medlemmar och företag gillar, kommenterar och anmäler att de vill hjälpa till." },
  { id: "plan", title: "Projektplan", body: "Med stödet i ryggen tar föreningen in offerter och gör en budget. Avtryck granskar planen." },
  { id: "funding", title: "Finansiering", body: "Budgeten blir grundnivån. Insamlingen startar, och de som lämnat offert bjuds in att vara med." },
  { id: "done", title: "Genomfört", body: "Projektet byggs, invigs och rapporterar resultat. Partners får plakett, diplom och material." },
] as const;

export const exampleInitiative = {
  name: "Belyst pulkabacke i Backa",
  organization: "Kvarnbackens IF",
  pitch: "Backen bakom Kvarnbacksskolan används av hundratals barn varje vinter, men är mörk redan vid tre. Vi vill sätta upp belysning och en trygg avåkningszon.",
  likes: 214,
  comments: 37,
  volunteers: 12,
  quotes: [
    { id: "q1", supplier: "Backaby Mark AB", scope: "Markarbete, avåkningszon och kabeldragning", amountOre: kr(186_000), chosen: true },
    { id: "q2", supplier: "Ljusverket Väst AB", scope: "Sex belysningsstolpar med LED och timer", amountOre: kr(142_000), chosen: true },
    { id: "q3", supplier: "Elkraft Hisingen AB", scope: "Sex belysningsstolpar med LED", amountOre: kr(158_000), chosen: false },
  ],
  /** Föreningens egna poster utöver offerterna. */
  otherCosts: [
    { id: "o1", label: "Skyltar och skyddsnät", amountOre: kr(18_000) },
    { id: "o2", label: "Invigning och information till skolan", amountOre: kr(6_000) },
  ],
};

/** Budgeten som blir grundnivå: valda offerter plus övriga poster, och vad som behöver samlas in brutto. */
export function exampleBudget(): { netOre: Ore; grossOre: Ore; feeOre: Ore } {
  const quotes = exampleInitiative.quotes.filter((q) => q.chosen).reduce((s, q) => s + q.amountOre, 0);
  const other = exampleInitiative.otherCosts.reduce((s, o) => s + o.amountOre, 0);
  const netOre = quotes + other;
  const grossOre = grossFromNet(netOre);
  // Avgiften visas som skillnaden så att raderna summerar exakt; avrundningen till hela kronor hamnar hos föreningen.
  return { netOre, grossOre, feeOre: grossOre - netOre };
}
