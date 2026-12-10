import { grossFromNet, kr, type Ore } from "@/domain/money";

/**
 * Exempel för den kommande initiativresan: idé → projektplan → finansiering → genomfört.
 * Allt är fiktivt och visas bara som förhandsvisning; inget av detta finns i datamodellen ännu.
 */

export const journeyStages = [
  {
    id: "idea",
    title: "Idé",
    body: "Föreningen presenterar initiativet. Grannar, medlemmar och företag gillar, kommenterar och anmäler att de vill hjälpa till.",
  },
  { id: "plan", title: "Projektplan", body: "Med stödet i ryggen tar föreningen in offerter och gör en budget. Avtryck granskar planen." },
  { id: "funding", title: "Finansiering", body: "Budgeten blir grundnivån. Insamlingen startar, och de som lämnat offert bjuds in att vara med." },
  { id: "done", title: "Genomfört", body: "Projektet byggs, invigs och rapporterar resultat. Partners får plakett, diplom och material." },
] as const;

export const exampleInitiative = {
  name: "Konstgräsplan i Backa",
  organization: "Kvarnbackens IF",
  pitch:
    "Vi har fler lag än träningstider, och de yngsta får bara träna en gång i veckan. Vi vill bygga en 7-manna konstgräsplan vid Backavallen som är öppen för skolor och spontanspel.",
  quote: "Äntligen! Mina barn spelar på grusplanen varje dag. En riktig plan skulle betyda allt för området.",
  likes: 214,
  comments: 37,
  volunteers: 12,
  quotes: [
    { id: "q1", supplier: "Grönplan Konstgräs AB", scope: "Konstgräs för 7-manna inklusive installation", amountOre: kr(640_000), chosen: true },
    { id: "q2", supplier: "Sportytor Väst AB", scope: "Konstgräs för 7-manna inklusive installation", amountOre: kr(695_000), chosen: false },
    { id: "q3", supplier: "Backaby Mark AB", scope: "Markarbete och dränering", amountOre: kr(310_000), chosen: true },
    { id: "q4", supplier: "Stängselteamet Hisingen AB", scope: "Staket, nät och två mål", amountOre: kr(190_000), chosen: true },
  ],
  /** Föreningens egna poster utöver offerterna. */
  otherCosts: [
    { id: "o1", label: "Oförutsett", amountOre: kr(25_000) },
    { id: "o2", label: "Skyltar och plakett", amountOre: kr(20_000) },
    { id: "o3", label: "Invigning", amountOre: kr(15_000) },
  ],
  /** Vad som behövs, i en mening. Inleder beskrivningen som företagen får. */
  need: "En 7-manna konstgräsplan med mål, staket och dränering vid Backavallen, öppen för föreningen, två skolor och spontanspel.",
  /** Delar av planen som ett företag kan ta på sig, utifrån offerterna. */
  fundableParts: "konstgräset, markarbetet eller staketet och målen",
  /** Genomfört projekt som föreningen utgår från. */
  similar: { name: "Skateparken i Angered", slug: "skatepark-angered" },
  /**
   * Avtrycks fråga om nuläget och föreningens svar. Blir projektets mått att följa upp.
   * `outcome` är vad föreningen rapporterar efter invigningen och visas i slutrapporten.
   */
  baseline: {
    question: "Hur används planen i dag?",
    answers: [
      { label: "Träningar i veckan för de yngsta lagen", now: "1", target: "2", outcome: "2" },
      { label: "Kvällstimmar i veckan öppna för spontanspel", now: "0", target: "10", outcome: "12" },
    ],
  },
  /**
   * Beslutade mål som projektet kan kopplas till, med källa. Förhandsvisning av målbiblioteket.
   * Bara mål med riktig källa; kommunala mål väntar tills biblioteket finns.
   */
  goals: [
    {
      label: "Nationella folkhälsomålet, målområde Levnadsvanor",
      why: "Fler barn kan röra sig efter skolan.",
      source: {
        label: "Riksdagens beslut 2018 (prop. 2017/18:249)",
        href: "https://www.riksdagen.se/sv/dokument-och-lagar/dokument/betankande/god-och-jamlik-halsa-en-utvecklad_h501sou26/",
      },
    },
  ],
  /** Tre av Avtrycks elva kontroller, med vad som faktiskt kontrollerades. Visas i granskningen. */
  reviewHighlights: [
    {
      check: "budget_reasonable",
      title: "Budgeten bygger på riktiga offerter",
      detail: "Två offerter på konstgräset jämfördes. Grönplan Konstgräs valdes och var 55 000 kr lägre. Markarbete och staket har egna offerter.",
    },
    {
      check: "landowner",
      title: "Markägaren har sagt ja",
      detail: "Göteborgs Stad äger Backavallen och har godkänt att planen byggs där. Bygglovet var sökt när insamlingen öppnade.",
    },
    {
      check: "benefits_deliverable",
      title: "Motprestationerna går att leverera",
      detail: "Skylten får sitta vid planen i tre år enligt avtalet med staden, och artikelserien följer föreningens tidsplan.",
    },
  ],
  /** Mottagare i exempelmailet. */
  mailTo: "Grönplan Konstgräs AB",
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

/** Budgetraderna i hela kronor, netto: valda offerter och övriga poster. Huvudprojektets budget i demodatan. */
export function exampleBudgetLines(): { label: string; kr: number }[] {
  return [
    ...exampleInitiative.quotes.filter((q) => q.chosen).map((q) => ({ label: `${q.scope}, ${q.supplier}`, kr: q.amountOre / 100 })),
    ...exampleInitiative.otherCosts.map((o) => ({ label: o.label, kr: o.amountOre / 100 })),
  ];
}
