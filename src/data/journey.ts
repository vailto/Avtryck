import { grossFromNet, kr, type Ore } from "@/domain/money";
import type { NeedPart, OwnItem, Quote } from "@/domain/quotes";

/**
 * Exempel för den kommande initiativresan: idé → projektplan → finansiering → genomfört.
 * Allt är fiktivt och visas bara som förhandsvisning; inget av detta finns i datamodellen ännu.
 */

export const journeyStages = [
  {
    id: "idea",
    title: "Idé",
    body: "Föreningen skriver idén, som en intresseanmälan. Ingen budget behövs. Grannar, medlemmar och företag kan visa att de vill vara med.",
  },
  {
    id: "need",
    title: "Behovet",
    body: "Avtryck hjälper till att dela upp idén i delar och välja hur mycket hjälp som behövs, från bara material till ett helt åtagande med leverans.",
  },
  { id: "quotes", title: "Offerter", body: "Idén publiceras, och företag lämnar offerter på allt eller på delar." },
  { id: "budget", title: "Budget", body: "Föreningen väljer offerterna och lägger till egna poster. Då finns budgeten, och den blir grundnivån." },
  { id: "funding", title: "Finansiering", body: "Avtryck granskar planen. Sedan söker föreningen sponsorer och backare, och de som lämnat offert bjuds in att vara med." },
  { id: "done", title: "Genomfört", body: "Projektet byggs, invigs och rapporterar resultat. Partners får rapporter om nyttan och pengarna, och material att dela." },
] as const;

export const exampleInitiative = {
  name: "Konstgräsplan i Backa",
  organization: "Kvarnbackens IF",
  pitch:
    "Grusplanen mellan husen används knappt. Tillsammans med de boende i området vill vi lägga konstgräs, så att barn och unga kan gå ner med en boll och spela när de vill, utan bokning.",
  quote: "Barnen spelar på gruset ändå, men det dammar och bollen studsar fel. Med konstgräs skulle hela gården vara där.",
  likes: 214,
  comments: 37,
  volunteers: 12,
  /** Idén som den skrevs, innan det fanns någon budget. */
  idea: {
    place: "Grusplanen mellan husen i Backa, Hisingen",
    who: "Barn och unga som bor i området, och de boende som vill hjälpa till",
  },
  /** Delarna som Avtryck hjälpte föreningen att dela upp idén i, och hur mycket hjälp föreningen vill ha med varje. */
  parts: [
    { id: "mark", label: "Markarbete och dränering under gruset", approach: "turnkey" },
    { id: "grass", label: "Konstgräs med installation", approach: "turnkey" },
    { id: "fence", label: "Bollstaket, nät och två mål", approach: "install" },
  ] as NeedPart[],
  /** Offerterna som kom in, på hela projektet eller på delar. `chosen` är föreningens val, som blev budgeten. */
  quotes: [
    {
      id: "q5",
      supplier: "Hisingens Idrottsbygg AB",
      scope: "Hela planen nyckelfärdig: markarbete, dränering, konstgräs, staket och mål",
      amountOre: kr(1_185_000),
      partIds: ["mark", "grass", "fence"],
      chosen: false,
    },
    { id: "q1", supplier: "Grönplan Konstgräs AB", scope: "Konstgräs på grusplanen inklusive installation", amountOre: kr(640_000), partIds: ["grass"], chosen: true },
    { id: "q2", supplier: "Sportytor Väst AB", scope: "Konstgräs på grusplanen inklusive installation", amountOre: kr(695_000), partIds: ["grass"], chosen: false },
    { id: "q3", supplier: "Backaby Mark AB", scope: "Markarbete och dränering under gruset", amountOre: kr(310_000), partIds: ["mark"], chosen: true },
    { id: "q4", supplier: "Stängselteamet Hisingen AB", scope: "Bollstaket, nät och två mål", amountOre: kr(190_000), partIds: ["fence"], chosen: true },
  ] as (Quote & { chosen: boolean })[],
  /** Föreningens egna poster utöver offerterna. */
  otherCosts: [
    { id: "o1", label: "Oförutsett", amountOre: kr(25_000) },
    { id: "o2", label: "Skyltar och plakett", amountOre: kr(20_000) },
    { id: "o3", label: "Invigning", amountOre: kr(15_000) },
  ] as OwnItem[],
  /** Vad som behövs, i en mening. Inleder beskrivningen som företagen får. */
  need: "Konstgräs, dränering, bollstaket och två mål på grusplanen i bostadsområdet, så att barn och unga kan spela spontant utan bokning.",
  /** Delar av planen som ett företag kan ta på sig, utifrån offerterna. */
  fundableParts: "konstgräset, markarbetet eller staketet och målen",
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
      detail: "Två offerter på konstgräset jämfördes. Grönplan Konstgräs valdes och var 55 000 kr lägre. Markarbete och staket har egna offerter, och tillsammans var delarna 45 000 kr billigare än offerten på hela planen.",
    },
    {
      check: "landowner",
      title: "Markägaren har sagt ja",
      detail: "Göteborgs Stad äger marken och har godkänt att grusplanen rustas upp. Föreningen sköter planen enligt ett avtal med staden.",
    },
    {
      check: "benefits_deliverable",
      title: "Motprestationerna går att leverera",
      detail: "Skylten får sitta vid planen i tio år enligt avtalet med staden, och artikelserien följer föreningens tidsplan.",
    },
  ],
  /** Mottagare i exempelmailet. */
  mailTo: "Grönplan Konstgräs AB",
};

/**
 * Uppföljningen av Backaplanen: frågan som följer besökaren hela vägen, initiativtagarens svar före och efter,
 * vad som byggts och, när det finns underlag, en avrundad uppskattning av användningen med uträkningen öppen.
 * Forskningen hålls skild från det som följts upp på platsen.
 */
export const backaFollowUp = {
  question: "Vad förändrades för barnen och ungdomarna som bor här?",
  /** Platsen före och efter, i korta rader för grafik och film. */
  then: "En grusplan som knappt användes",
  now: "Konstgräs där barn och unga spelar utan bokning",
  goal: "Barn och unga ska kunna gå ner med en boll och spela spontant, utan bokning eller organiserad träning.",
  together: "Kvarnbackens IF tillsammans med de boende i området",
  before: {
    question: "Hur används grusplanen i dag, och vad skulle göra att fler vill spela här?",
    short: "Några barn spelar där när det är torrt, men gruset blir lerigt och det finns bara ett mål. Med konstgräs och två mål tror vi att fler går ner och spelar.",
    answer:
      "Några barn spelar där efter skolan när det är torrt, men gruset blir lerigt när det regnar och det finns bara ett mål. Föreningens egen plan är bokad för lagens träningar. Med konstgräs, två mål och ett staket som håller kvar bollen tror vi att fler går ner och spelar.",
  },
  after: {
    question: "Vad har ni märkt sedan planen fick konstgräs?",
    /** Kort version för inlägg, film och press. */
    short: "Planen används varje dag, också när det har regnat. När lagträningen börjar spelar barnen klart här.",
    answer:
      "Planen används varje dag, också när det har regnat. Barnen som förut fick kliva av föreningens plan när lagträningen började går nu hit och spelar klart. På kvällarna kommer äldre ungdomar, och flera föräldrar säger att barnen spelar nära hemmet.",
  },
  /** Det som byggts, enligt offerterna och slutbesiktningen. */
  built: ["Konstgräs på hela grusplanen, cirka 1\u00a0300\u00a0m²", "Ny dränering under ytan", "Bollstaket, nät och två mål"],
  /** Användningen som ett avrundat intervall eller ett golv, med uträkningen bakom "Så har vi räknat". */
  usage: {
    expected: {
      label: "Förväntat",
      figure: "400–700",
      unit: "besök i månaden",
      method:
        "Föreningen räknade spelarna på sin egen konstgräsplan när den inte var bokad: 4–7 i snitt. Med tre timmars spel om dagen i 30 dagar blir det 360–630 besök, avrundat till 400–700. En person som spelar en timme räknas som ett besök.",
    },
    estimated: {
      label: "Uppskattat",
      figure: "550+",
      unit: "besök i månaden",
      method:
        "Föreningen och de boende räknade spelarna vid 20 tillfällen under oktober, eftermiddag och kväll, vardag och helg. Snittet var 6 spelare. Planen användes minst tre timmar om dagen, så 6 × 3 × 31 dagar ger cirka 558 besök. Vi visar 550+ eftersom räkningen bara täcker en månad och ingen räknade på förmiddagarna.",
    },
  },
  /** Allmän kunskap med kontrollerad källa. Säger inget om vad som har följts upp i Backa. */
  research: {
    text: "Barn rör sig mer när det finns lekplatser och sportytor nära hemmet. I en norsk studie av åttaåringar var det närheten till många lekplatser och sportytor som mest främjade en aktiv fritid och lek med vänner.",
    source: {
      label: "Folkhälsomyndigheten, Grönskans kvaliteter och barns hälsa (2024), s. 30",
      href: "https://www.folkhalsomyndigheten.se/contentassets/96b79377bc224dfcb94de3b4996b2d4a/gronskans-kvaliteter-barns-halsa-kunskapsstod.pdf",
    },
  },
  /** Budskap som huvudpartnern kan använda i egna kanaler. */
  sponsorMessage:
    "Tillsammans med Kvarnbackens IF och de boende i Backa har vi varit med och rustat upp områdets grusplan till en konstgräsplan för spontanfotboll.",
};

export type FollowUp = typeof backaFollowUp;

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

/**
 * Förhandsvisning: mål som en idé kan kopplas till och bidrag som kan sökas. Kommer senare; inget matchas på riktigt ännu.
 * Bidragen är exempel att undersöka, villkoren är inte kontrollerade mot projektet.
 */
export const ideaMatches = {
  goals: [
    { label: "Nationella folkhälsomålet, målområde Levnadsvanor", note: "Med källa i projektplanen" },
    { label: "Agenda 2030, mål 3: Hälsa och välbefinnande", note: "Vägledande" },
    { label: "Agenda 2030, mål 11: Hållbara städer och samhällen", note: "Vägledande" },
  ],
  grants: [
    { label: "Göteborgs Stads föreningsbidrag", note: "Idrotts- och föreningsnämnden ger bidrag till föreningar. Villkoren behöver kontrolleras." },
    { label: "Allmänna arvsfonden", note: "Stödjer projekt och lokaler för barn och unga. Villkoren behöver kontrolleras." },
  ],
};
