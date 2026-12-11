import type { Dataset } from "@/domain/types";
import { kr, type Ore } from "@/domain/money";
import { periodize, prepaidAt, valuationSummary, type DeliverySlice, type Periodization, type ValuationSummary } from "@/domain/valuation";
import { backaFollowUp, exampleInitiative } from "./journey";
import { MAIN_PROJECT_ID } from "./seed/catalog";
import { feeExample, organizationById, projectById } from "./selectors";

/**
 * Exempel på den ekonomiska rapport ett företag får när det finansierar ett projekt via Avtryck.
 *
 * Projektet är demons Backaplan och dess siffror räknas fram ur demodatan. Företaget, avtalet, fakturorna och
 * marknadsvärdena är påhittade och märkta som illustrativa. Allt som rapporten visar byggs av tre delar som i den
 * riktiga plattformen redan finns i systemet: projektdatan, avtalet med valda motprestationer och Avtrycks prislista.
 */

export const REPORT_DATE = "2027-11-15";
export const REPORT_ID = "AVT-EKO-2027-0412";

/** Statusen för en motprestation vid rapportdatumet. */
export type DeliveryStatus = "delivered" | "ongoing" | "partly" | "contracted";

export const deliveryStatusLabel: Record<DeliveryStatus, string> = {
  delivered: "Levererad",
  ongoing: "Löpande",
  partly: "Delvis levererad",
  contracted: "Avtalad, kommande",
};

export type AttachmentId =
  | "avtal"
  | "faktura-1"
  | "faktura-2"
  | "betalning"
  | "skylt-foto"
  | "markagare"
  | "digital-skarm"
  | "artiklar"
  | "some"
  | "statistik"
  | "foto-film"
  | "nyttjanderatt"
  | "vardering"
  | "leveranser";

export interface Attachment {
  id: AttachmentId;
  ref: string;
  title: string;
  kind: string;
  date: string;
  /** Vad dokumentet styrker, i en mening. */
  proves: string;
}

export interface Counterperformance {
  id: string;
  /** Kort namn i löptext och listor. */
  short: string;
  title: string;
  /** Vad företaget får, konkret. */
  what: string;
  scope: string;
  /** Avtalsperiod i klartext. */
  period: string;
  marketValueOre: Ore;
  /** Hur värdet räknas fram ur prislistan: t.ex. "10 år × 7 500 kr". */
  formula: string;
  method: string;
  basis: string[];
  /** Hur dubbelräkning undviks mot andra rader. */
  overlap?: string;
  status: DeliveryStatus;
  progress: string;
  responsible: string;
  /** Vilken faktura motprestationen hör till. */
  invoice: "faktura-1" | "faktura-2";
  attachments: AttachmentId[];
  slices: DeliverySlice[];
  /** Föreslaget konto i BAS-kontoplanen. */
  account: string;
  /** Tidslinjen: avtalade leveranser (ISO-datum) och om de är gjorda. */
  timeline: { at: string; until?: string; label: string; done: boolean }[];
  /** Administrativ tjänst snarare än reklam: visas med en egen förklaring i värderingen. */
  administrative?: boolean;
}

export const company = {
  name: "Sörbacka Bygg & Service AB",
  initials: "SB",
  industry: "Bygg och fastighetsservice",
  municipality: "Göteborg",
  customerNo: "K-10482",
  costCenter: "610 Marknad",
  contacts: [
    { role: "Marknadschef", name: "Johanna Ek" },
    { role: "Ekonomichef", name: "Per Malm" },
  ],
};

export const agreement = {
  ref: "AVT-AVT-2026-1187",
  projectNo: "AVT-P-2026-0087",
  signedAt: "2026-12-18",
  startConfirmedAt: "2027-03-01",
  inaugurationAt: "2027-06-12",
  parties: ["Sörbacka Bygg & Service AB (sponsor)", "Kvarnbackens IF (projektägare)", "Avtryck AB (plattform och leverantör av kommunikationstjänster)"],
  sponsorshipOre: kr(100_000),
  premiumOre: kr(5_000),
};

export const invoices = [
  {
    id: "faktura-1" as const,
    ref: "AVT-F-2027-0311",
    title: "Projektfinansiering, Konstgräsplan i Backa",
    issuer: "Avtryck AB för Kvarnbackens IF:s räkning",
    issuedAt: "2027-03-05",
    dueAt: "2027-04-04",
    paidAt: "2027-03-28",
    amountOre: kr(100_000),
    vatRate: 0.25,
  },
  {
    id: "faktura-2" as const,
    ref: "AVT-F-2027-0312",
    title: "Premiumpaket: kommunikation, rapporter och dokumentation",
    issuer: "Avtryck AB",
    issuedAt: "2027-03-05",
    dueAt: "2027-04-04",
    paidAt: "2027-03-28",
    amountOre: kr(5_000),
    vatRate: 0.25,
  },
];

export const attachments: Attachment[] = [
  { id: "avtal", ref: agreement.ref, title: "Sponsoravtal med bilaga över motprestationer", kind: "Avtal", date: agreement.signedAt, proves: "Vad som är avtalat, med vem, för hur länge och till vilket pris." },
  { id: "faktura-1", ref: invoices[0].ref, title: "Faktura, projektfinansiering", kind: "Faktura", date: invoices[0].issuedAt, proves: "Utgiften för projektfinansieringen, med moms." },
  { id: "faktura-2", ref: invoices[1].ref, title: "Faktura, premiumpaket", kind: "Faktura", date: invoices[1].issuedAt, proves: "Utgiften för premiumpaketet, med moms." },
  { id: "betalning", ref: "BET-2027-03-28", title: "Betalningsbekräftelse", kind: "Betalning", date: "2027-03-28", proves: "Att båda fakturorna är betalda och när." },
  { id: "markagare", ref: "GBG-MARK-2026-0219", title: "Markägarens tillstånd för skylten", kind: "Tillstånd", date: "2026-11-20", proves: "Att skylten får sitta vid planen under hela avtalsperioden." },
  { id: "skylt-foto", ref: "LEV-2027-0612-01", title: "Foto på monterad skylt", kind: "Fotografi", date: "2027-06-12", proves: "Att skylten är monterad, var och hur den ser ut." },
  { id: "digital-skarm", ref: "LEV-2027-0301-02", title: "Skärmbilder på digital exponering", kind: "Skärmbilder", date: "2027-03-01", proves: "Logotyp och länk på projektsidan och på Avtrycks partnersida." },
  { id: "artiklar", ref: "LEV-ART-1-3", title: "Publicerade artiklar, före, under och efter", kind: "Publicering", date: "2027-10-15", proves: "Datum, kanal och länk för varje artikel." },
  { id: "some", ref: "LEV-SOME-1-6", title: "Publiceringar i sociala medier", kind: "Publicering", date: "2027-10-15", proves: "Kanal, datum och länk för varje inlägg." },
  { id: "statistik", ref: "STAT-2027-Q3", title: "Räckvidds- och exponeringsstatistik", kind: "Statistik", date: "2027-10-31", proves: "Uppmätt räckvidd för digitala kanaler och uppskattad fysisk exponering." },
  { id: "foto-film", ref: "LEV-2027-0703-03", title: "Levererat foto- och filmmaterial", kind: "Leverans", date: "2027-07-03", proves: "30 redigerade bilder, film och klipp med leveransdatum." },
  { id: "nyttjanderatt", ref: "NYT-2027-0301", title: "Nyttjanderättsavtal för projektmaterial", kind: "Avtal", date: "2027-03-01", proves: "Vad företaget får använda, i vilka kanaler och till och med när." },
  { id: "vardering", ref: "VAL-2026-1187", title: "Värderingsunderlag och referenspriser", kind: "Värdering", date: "2026-12-15", proves: "Hur varje marknadsvärde är beräknat och vilka priser det bygger på." },
  { id: "leveranser", ref: "LEV-LOGG-1187", title: "Leveransbekräftelser", kind: "Logg", date: REPORT_DATE, proves: "Varje leverans med datum och vem som bekräftat den." },
];

export const counterperformances: Counterperformance[] = [
  {
    id: "skylt",
    short: "skylt",
    title: "Fysisk reklamskylt vid anläggningen",
    what: "Skylt i aluminium, 200 × 100 cm, med logotyp vid planens entré mot gångvägen.",
    scope: "En skylt, placering enligt situationsplan",
    period: "12 jun 2027 – 11 jun 2037",
    marketValueOre: kr(75_000),
    formula: "10 år × 7 500 kr",
    method: "Jämförbara skyltplatser",
    basis: [
      "Tre referenspriser för skyltplatser av samma storlek hos idrottsföreningar i Göteborg: 6 500, 8 500 och 11 000 kr per år. Medianen 8 500 kr används.",
      "Placering vid entrén, synlig från gångväg och busshållplats. Uppskattad exponering: cirka 1 400 förbipasserande per dygn.",
      "Långtidsrabatt med 1 000 kr per år för avtal längre än fem år ger 7 500 kr per år.",
      "Skyltens tillverkning och montering ingår i projektets budget och räknas inte som en egen motprestation.",
    ],
    status: "ongoing",
    progress: "Monterad 12 jun 2027 · år 1 av 10",
    responsible: "Kvarnbackens IF",
    invoice: "faktura-1",
    attachments: ["avtal", "markagare", "skylt-foto", "statistik"],
    slices: [{ startMonth: "2027-06", months: 120, weight: 1 }],
    account: "5980",
    timeline: [{ at: "2027-06-12", until: "2037-06-11", label: "Skylten sitter vid planen", done: true }],
  },
  {
    id: "digital",
    short: "digital exponering",
    title: "Digital företagsexponering på Avtryck",
    what: "Logotyp och länk på projektsidan och på Avtrycks partnersida, med en kort text om ert engagemang.",
    scope: "Projektsida och partnersida",
    period: "1 mar 2027 – 28 feb 2030",
    marketValueOre: kr(9_000),
    formula: "3 år × 3 000 kr",
    method: "Avtrycks prislista, jämförd med lokal digital annonsering",
    basis: [
      "Avtrycks standardpris för partnerexponering är 3 000 kr per år.",
      "Jämförelse: en logotypplats på en lokal nyhetssajt kostar 3 500–6 000 kr per år.",
      "Uppmätt: 9 400 sidvisningar av projektsidan under de första åtta månaderna.",
    ],
    status: "ongoing",
    progress: "Publicerad 1 mar 2027 · år 1 av 3",
    responsible: "Avtryck",
    invoice: "faktura-1",
    attachments: ["digital-skarm", "statistik"],
    slices: [{ startMonth: "2027-03", months: 36, weight: 1 }],
    account: "5910",
    timeline: [{ at: "2027-03-01", until: "2030-02-28", label: "Logotyp och länk på Avtryck", done: true }],
  },
  {
    id: "foto",
    short: "foto",
    title: "Professionell fotografering",
    what: "Fotografering vid invigningen: 30 redigerade bilder i hög upplösning.",
    scope: "En halvdag, 30 bilder",
    period: "Engångsinsats, 12 jun 2027",
    marketValueOre: kr(6_000),
    formula: "Engångsinsats",
    method: "Marknadspris för motsvarande uppdrag",
    basis: ["Tre offerter för en halvdags eventfotografering i Göteborg: 5 200, 6 000 och 7 800 kr. Medianen används.", "Rätten att använda bilderna i er egen marknadsföring ingår i priset."],
    status: "delivered",
    progress: "Levererad 19 jun 2027",
    responsible: "Avtryck (fotograf på uppdrag)",
    invoice: "faktura-1",
    attachments: ["foto-film", "leveranser"],
    slices: [{ startMonth: "2027-06", months: 1, weight: 1 }],
    account: "5980",
    timeline: [{ at: "2027-06-12", label: "Fotografering vid invigningen", done: true }],
  },
  {
    id: "film",
    short: "film",
    title: "Professionell filmproduktion",
    what: "Film om projektet, 60–90 sekunder, och tre klipp på 15 sekunder för sociala medier.",
    scope: "En film och tre klipp",
    period: "Engångsinsats, levererad 3 jul 2027",
    marketValueOre: kr(12_000),
    formula: "Engångsinsats",
    method: "Marknadspris för motsvarande uppdrag",
    basis: ["Jämförbara produktioner av kortfilm med klipp kostar 10 000–18 000 kr hos produktionsbolag i regionen.", "Rätten att använda filmen i er egen marknadsföring ingår i priset."],
    status: "delivered",
    progress: "Levererad 3 jul 2027",
    responsible: "Avtryck (filmproducent på uppdrag)",
    invoice: "faktura-1",
    attachments: ["foto-film", "leveranser"],
    slices: [{ startMonth: "2027-07", months: 1, weight: 1 }],
    account: "5980",
    timeline: [{ at: "2027-07-03", label: "Filmen levereras", done: true }],
  },
  {
    id: "artiklar",
    short: "artiklar",
    title: "Artikelserie före, under och efter projektet",
    what: "Tre redaktionella artiklar på Avtryck och i föreningens kanaler, där ert företag nämns som partner.",
    scope: "3 artiklar",
    period: "Mar–okt 2027",
    marketValueOre: kr(9_000),
    formula: "3 artiklar × 3 000 kr",
    method: "Marknadspris för innehållsproduktion",
    basis: ["Pris per artikel enligt Avtrycks prislista, 3 000 kr. Innehållsbyråer tar 2 500–4 500 kr för en motsvarande artikel med publicering."],
    overlap: "När en artikel delas i sociala medier räknas delningen inte som en egen publicering.",
    status: "delivered",
    progress: "3 av 3 publicerade",
    responsible: "Avtryck",
    invoice: "faktura-1",
    attachments: ["artiklar", "statistik"],
    slices: [
      { startMonth: "2027-03", months: 1, weight: 1 },
      { startMonth: "2027-05", months: 1, weight: 1 },
      { startMonth: "2027-10", months: 1, weight: 1 },
    ],
    account: "5980",
    timeline: [
      { at: "2027-03-15", label: "Artikel 1: före bygget", done: true },
      { at: "2027-05-02", label: "Artikel 2: under bygget", done: true },
      { at: "2027-10-15", label: "Artikel 3: efter invigningen", done: true },
    ],
  },
  {
    id: "some",
    short: "sociala medier",
    title: "Publiceringar i sociala medier",
    what: "Sex inlägg i Avtrycks och föreningens kanaler där ni taggas, med egna bilder eller klipp.",
    scope: "6 publiceringar",
    period: "Mar 2027 – jun 2028",
    marketValueOre: kr(9_000),
    formula: "6 publiceringar × 1 500 kr",
    method: "Marknadspris för innehållsproduktion och publicering",
    basis: ["Produktion och publicering av ett inlägg med bild: 1 500 kr enligt Avtrycks prislista. Byråer tar 1 200–2 500 kr."],
    overlap: "Bilder och klipp tas från fotograferingen och filmen. Bara arbetet med inlägget och publiceringen värderas här.",
    status: "partly",
    progress: "5 av 6 publicerade",
    responsible: "Avtryck och Kvarnbackens IF",
    invoice: "faktura-1",
    attachments: ["some", "statistik"],
    slices: ["2027-03", "2027-04", "2027-06", "2027-07", "2027-10", "2028-06"].map((m) => ({ startMonth: m, months: 1, weight: 1 })),
    account: "5980",
    timeline: [
      { at: "2027-03-05", label: "Inlägg: projektet startar", done: true },
      { at: "2027-04-20", label: "Inlägg: bygget börjar", done: true },
      { at: "2027-06-12", label: "Inlägg: invigningen", done: true },
      { at: "2027-07-03", label: "Inlägg: filmen", done: true },
      { at: "2027-10-15", label: "Inlägg: så används planen", done: true },
      { at: "2028-06-12", label: "Inlägg: ett år senare", done: false },
    ],
  },
  {
    id: "rapport",
    short: "effektrapporter",
    title: "Årlig effekt- och uppföljningsrapport",
    what: "En rapport om året om hur planen används, med bilder och föreningens svar, klar att använda i er hållbarhetsredovisning.",
    scope: "3 rapporter",
    period: "Jun 2028, jun 2029, jun 2030",
    marketValueOre: kr(9_000),
    formula: "3 år × 3 000 kr",
    method: "Avtrycks prislista",
    basis: ["Pris per rapport enligt Avtrycks prislista, 3 000 kr. Den sista rapporten är treårsuppföljningen.", "Jämförelse: konsulttid för att ta fram motsvarande underlag själv, cirka 3–4 timmar per år."],
    status: "contracted",
    progress: "0 av 3 · första i juni 2028",
    responsible: "Avtryck, med underlag från föreningen",
    invoice: "faktura-2",
    attachments: ["avtal"],
    slices: ["2028-06", "2029-06", "2030-06"].map((m) => ({ startMonth: m, months: 1, weight: 1 })),
    account: "5980",
    timeline: [
      { at: "2028-06-12", label: "Effektrapport, år 1", done: false },
      { at: "2029-06-12", label: "Effektrapport, år 2", done: false },
      { at: "2030-06-12", label: "Treårsuppföljning", done: false },
    ],
  },
  {
    id: "nyttjanderatt",
    short: "nyttjanderätt",
    title: "Nyttjanderätt till projektmaterial för egen marknadsföring",
    what: "Rätt att använda projektets namn, föreningens logotyp, artikeltexter och citat i egna kanaler, också i betald annonsering.",
    scope: "Egna kanaler och betald annonsering",
    period: "1 mar 2027 – 28 feb 2030",
    marketValueOre: kr(5_000),
    formula: "3 år",
    method: "Licensvärde för material och varumärke",
    basis: ["Engångsbelopp för en treårig licens till föreningens logotyp och texter, jämfört med licenspriser för motsvarande material."],
    overlap: "Rätten till bilder och film ingår redan i priset för fotografering och film och räknas inte här.",
    status: "ongoing",
    progress: "Gäller till 28 feb 2030",
    responsible: "Kvarnbackens IF",
    invoice: "faktura-1",
    attachments: ["nyttjanderatt"],
    slices: [{ startMonth: "2027-03", months: 36, weight: 1 }],
    account: "5980",
    timeline: [{ at: "2027-03-01", until: "2030-02-28", label: "Nyttjanderätt till projektmaterial", done: true }],
  },
  {
    id: "dokumentation",
    short: "dokumentation",
    title: "Ekonomiskt dokumentationspaket",
    what: "Den här rapporten, med värderingsunderlag, periodiseringsplan och alla verifikationer samlade och uppdaterade inför varje bokslut.",
    scope: "Rapport och bilagor",
    period: "Engångsinsats, uppdateras till 2030",
    marketValueOre: kr(2_500),
    formula: "Engångsinsats",
    method: "Avtrycks prislista",
    basis: ["Pris enligt Avtrycks prislista. Jämförelse: 2–3 timmar för en redovisningskonsult att samla och stämma av motsvarande underlag."],
    overlap: "Tjänsten är administrativ och inte reklam. Den har ett pris och kan bedömas för sig, men den ökar inte er synlighet.",
    status: "delivered",
    progress: "Levererad 15 nov 2027",
    responsible: "Avtryck",
    invoice: "faktura-2",
    attachments: ["vardering", "leveranser"],
    slices: [{ startMonth: "2027-11", months: 1, weight: 1 }],
    account: "5980",
    timeline: [{ at: REPORT_DATE, label: "Ekonomisk rapport", done: true }],
    administrative: true,
  },
];

/** Förklaringar till de föreslagna kontona i BAS-kontoplanen. Ekonomin stämmer av mot sin egen kontoplan. */
export const accounts: Record<string, string> = {
  "5910": "Annonsering",
  "5980": "PR, institutionell reklam och sponsring",
  "1790": "Övriga förutbetalda kostnader och upplupna intäkter",
  "1380": "Andra långfristiga fordringar",
  "2641": "Debiterad ingående moms",
  "6992": "Övriga externa kostnader, ej avdragsgilla",
};

/** Grupper för diagrammet som jämför kostnad och värde. */
export const valueGroups = [
  { id: "exposure", label: "Exponering", items: ["skylt", "digital"] },
  { id: "content", label: "Innehåll och produktion", items: ["foto", "film", "artiklar", "some"] },
  { id: "rights", label: "Rapporter och rättigheter", items: ["rapport", "nyttjanderatt", "dokumentation"] },
] as const;

export interface SponsorReport {
  projectName: string;
  projectSlug: string;
  organizationName: string;
  location: string;
  projectBudgetOre: Ore;
  projectFinancingOre: Ore;
  companyCostOre: Ore;
  companyShare: number;
  summary: ValuationSummary;
  periodization: Periodization;
  prepaid2027: { shortTermOre: Ore; longTermOre: Ore };
  statusCounts: Record<DeliveryStatus, number>;
  /** Per faktura: marknadsvärdet av motprestationerna som hör till den, mot fakturans belopp. */
  coverage: { invoiceId: "faktura-1" | "faktura-2"; amountOre: Ore; valueOre: Ore; summary: ValuationSummary }[];
  valueByGroup: { id: string; label: string; valueOre: Ore }[];
  /** Premiumpaketet: listpris för tjänsterna var för sig, paketrabatt och paketpris. */
  premium: { listOre: Ore; discountOre: Ore; priceOre: Ore; discountShare: number };
  /** Fakturorna med moms, och kostnaden per föreslaget konto. */
  invoicesWithVat: { id: "faktura-1" | "faktura-2"; netOre: Ore; vatOre: Ore; grossOre: Ore }[];
  vatTotalOre: Ore;
  grossTotalOre: Ore;
  costByAccount: { account: string; label: string; ore: Ore }[];
  /** Det som kostnadsförs under det första räkenskapsåret, per konto. */
  firstYearByAccount: { account: string; label: string; ore: Ore }[];
  beforeAfter: { before: { src: string; alt: string }; after: { src: string; alt: string } } | null;
}

/** Rapportens siffror, framräknade ur demodatan och avtalet. Ingen siffra skrivs in för hand. */
export function sponsorReport(d: Dataset): SponsorReport | null {
  const project = projectById(d, MAIN_PROJECT_ID);
  const fee = feeExample(d);
  if (!project || !fee) return null;
  const org = organizationById(d, project.organizationId);
  const companyCostOre = agreement.sponsorshipOre + agreement.premiumOre;
  const items = counterperformances.map((c) => ({ id: c.id, marketValueOre: c.marketValueOre, slices: c.slices }));
  const periodization = periodize(companyCostOre, items);
  const invoicesWithVat = invoices.map((inv) => {
    const vatOre = Math.round(inv.amountOre * inv.vatRate);
    return { id: inv.id, netOre: inv.amountOre, vatOre, grossOre: inv.amountOre + vatOre };
  });
  const statusCounts = { delivered: 0, ongoing: 0, partly: 0, contracted: 0 } as Record<DeliveryStatus, number>;
  counterperformances.forEach((c) => (statusCounts[c.status] += 1));
  return {
    projectName: project.name,
    projectSlug: project.slug,
    organizationName: org?.name ?? "",
    location: `${project.location.area}, ${project.location.municipality}`,
    projectBudgetOre: project.budget.reduce((s, b) => s + b.amountOre, 0),
    // Projektets finansiering när insamlingen stängt, samma belopp som projektsidan visar efter Nordvik.
    projectFinancingOre: fee.afterOre,
    companyCostOre,
    // Andelen räknas på projektfinansieringen, inte på premiumpaketet som går till Avtryck.
    companyShare: agreement.sponsorshipOre / fee.afterOre,
    summary: valuationSummary(companyCostOre, counterperformances),
    periodization,
    prepaid2027: prepaidAt(periodization, 2027),
    statusCounts,
    coverage: invoices.map((inv) => {
      const items = counterperformances.filter((c) => c.invoice === inv.id);
      const summary = valuationSummary(inv.amountOre, items);
      return { invoiceId: inv.id, amountOre: inv.amountOre, valueOre: summary.marketValueOre, summary };
    }),
    valueByGroup: valueGroups.map((g) => ({
      id: g.id,
      label: g.label,
      valueOre: counterperformances.filter((c) => (g.items as readonly string[]).includes(c.id)).reduce((sum, c) => sum + c.marketValueOre, 0),
    })),
    premium: (() => {
      const listOre = counterperformances.filter((c) => c.invoice === "faktura-2").reduce((sum, c) => sum + c.marketValueOre, 0);
      const discountOre = listOre - agreement.premiumOre;
      return { listOre, discountOre, priceOre: agreement.premiumOre, discountShare: listOre > 0 ? discountOre / listOre : 0 };
    })(),
    invoicesWithVat,
    vatTotalOre: invoicesWithVat.reduce((sum, i) => sum + i.vatOre, 0),
    grossTotalOre: invoicesWithVat.reduce((sum, i) => sum + i.grossOre, 0),
    costByAccount: [...new Set(counterperformances.map((c) => c.account))].sort().map((account) => ({
      account,
      label: accounts[account] ?? "",
      ore: periodization.rows.filter((row) => counterperformances.find((c) => c.id === row.id)?.account === account).reduce((sum, row) => sum + row.allocatedOre, 0),
    })),
    firstYearByAccount: [...new Set(counterperformances.map((c) => c.account))].sort().map((account) => ({
      account,
      label: accounts[account] ?? "",
      ore: periodization.rows.filter((row) => counterperformances.find((c) => c.id === row.id)?.account === account).reduce((sum, row) => sum + (row.byYear[0] ?? 0), 0),
    })),
    beforeAfter: project.beforeAfter ?? null,
  };
}

/** Samhällsnyttan, separat från värderingen. Varje uppgift märks med hur säker den är. */
export type EvidenceLevel = "expected" | "estimated" | "measured" | "verified" | "planned";

export const evidenceLabel: Record<EvidenceLevel, string> = {
  expected: "Förväntat",
  estimated: "Uppskattat",
  measured: "Uppmätt",
  verified: "Verifierat",
  planned: "Kommande",
};

export const evidenceHelp: Record<Exclude<EvidenceLevel, "planned">, string> = {
  expected: "Det föreningen räknade med i projektplanen, innan något byggts.",
  estimated: "Räknat på ett stickprov, med uträkningen öppen.",
  measured: "Räknat eller mätt på plats, med datum och metod.",
  verified: "Kontrollerat av någon annan än föreningen, t.ex. vid slutbesiktning.",
};

export const impact = {
  facts: [
    { label: "Konstgräsyta", value: "1 300 m²", level: "verified" as const, note: "Enligt slutbesiktningen 5 jun 2027." },
    { label: "Användning, förväntad", value: `${backaFollowUp.usage.expected.figure} besök/mån`, level: "expected" as const, note: backaFollowUp.usage.expected.method },
    { label: "Användning, uppskattad", value: `${backaFollowUp.usage.estimated.figure} besök/mån`, level: "estimated" as const, note: backaFollowUp.usage.estimated.method },
    {
      label: "Aktivitetstimmar",
      value: "cirka 6 600 per år",
      level: "estimated" as const,
      note: "Härlett ur den uppskattade användningen: 550 besök i månaden à en timme, gånger tolv. Tar inte hänsyn till vintern och visas därför som en uppskattning.",
    },
    { label: "Ideellt arbete", value: "340 timmar", level: "measured" as const, note: "Föreningens tidrapporter från bygget och invigningen. Projektplanen räknade med 320 timmar." },
    { label: "Förväntad livslängd", value: "10–12 år", level: "expected" as const, note: "Konstgräsytan, enligt leverantörens offert." },
  ],
  access: [
    "Öppen för alla, utan bokning, avgift eller medlemskap.",
    "Mellan bostadshusen, nära hemmet för barn som inte har skjuts till träningar.",
    "Bollstaket som håller kvar bollen och gör platsen trygg för de yngsta.",
    "Konstgräs och dränering gör planen spelbar också efter regn.",
  ],
  goals: [
    {
      scope: "Globalt",
      label: "Agenda 2030, delmål 11.7",
      text: "Tillgång till säkra, inkluderande och tillgängliga grönområden och offentliga platser. En grusplan i ett bostadsområde har rustats upp och är öppen utan bokning.",
      source: { label: "Globala målen, mål 11", href: "https://www.globalamalen.se/om-globala-malen/mal-11-hallbara-stader-och-samhallen/" },
    },
    {
      scope: "Globalt",
      label: "Agenda 2030, mål 3",
      text: "God hälsa och välbefinnande. Barn rör sig mer när det finns sportytor nära hemmet.",
      source: backaFollowUp.research.source,
    },
    {
      scope: "Nationellt",
      label: exampleInitiative.goals[0].label,
      text: exampleInitiative.goals[0].why,
      source: exampleInitiative.goals[0].source,
    },
    {
      scope: "Kommunalt",
      label: "Göteborgs Stads mål",
      text: "Kopplas när Avtrycks målbibliotek finns. Rapporten visar bara mål som har en källa.",
      source: null,
    },
  ],
  followUp: [
    { at: "2027-10-31", label: "Räkning av spelare under oktober", done: true },
    { at: "2028-06-12", label: "Effektrapport år 1: samma frågor och en ny bild", done: false },
    { at: "2029-06-12", label: "Effektrapport år 2", done: false },
    { at: "2030-06-12", label: "Treårsuppföljning och reportage", done: false },
  ],
  /** Färdiga texter för olika användningar. */
  texts: [
    {
      use: "Hållbarhetsredovisning",
      text: `Under 2027 finansierade Sörbacka Bygg & Service 100 000 kr av upprustningen av en grusplan i Backa, Göteborg, till en konstgräsplan för spontanfotboll. Projektet genomfördes av Kvarnbackens IF tillsammans med de boende och har en total finansiering från flera företag. Planen är öppen för alla utan bokning. Föreningens räkning i oktober 2027 visar fler än 550 besök i månaden (uppskattat). Uppföljning sker årligen till och med 2030.`,
    },
    {
      use: "Intern kommunikation",
      text: "Nu används grusplanen i Backa varje dag, också när det regnat. Vi var med och finansierade upprustningen tillsammans med Kvarnbackens IF och flera andra företag. Barnen som förut fick kliva av föreningens plan när lagträningen började spelar nu klart här.",
    },
  ],
};

/** Det rapporten byggs av i den riktiga plattformen, och var uppgifterna kommer ifrån. */
export const automationSources = [
  { source: "Projektdata", from: "Föreningens ansökan och Avtrycks granskning", gives: "Projekt, budget, finansiering, status och mål" },
  { source: "Avtal och nivå", from: "Företagets val i Avtryck", gives: "Belopp, premiumpaket, avtalsperioder och referenser" },
  { source: "Prislista", from: "Avtrycks standardiserade prislista med referenspriser", gives: "Marknadsvärde och värderingsmetod per motprestation" },
  { source: "Fakturor och betalningar", from: "Avtrycks fakturering", gives: "Verifikationer, moms och betaldatum" },
  { source: "Leveranser", from: "Föreningens och Avtrycks leveransbekräftelser", gives: "Status, datum och bevis per motprestation" },
  { source: "Statistik", from: "Projektsidan, sociala medier och föreningens räkningar", gives: "Räckvidd och användning, märkt med hur säker den är" },
];

/**
 * Kundexemplet i korthet, för För företag. Allt räknas ur avtalet och motprestationerna ovan, så att siffrorna
 * alltid är desamma som i ekonomirapporten och Impact Report.
 */
export function exampleCustomerFacts(r: SponsorReport) {
  const months = (id: string) => counterperformances.find((c) => c.id === id)?.slices.reduce((s, x) => s + x.months, 0) ?? 0;
  const followUps = counterperformances.find((c) => c.id === "rapport")?.slices.length ?? 0;
  return {
    company,
    costOre: r.companyCostOre,
    sponsorshipOre: agreement.sponsorshipOre,
    premiumOre: agreement.premiumOre,
    marketValueOre: r.summary.marketValueOre,
    /** Mervärdet i procent av kostnaden, t.ex. 0,3. */
    surplusShare: r.summary.valueRatio - 1,
    signYears: months("skylt") / 12,
    digitalYears: months("digital") / 12,
    followUpYears: followUps,
    projectName: r.projectName,
    organizationName: r.organizationName,
    share: r.companyShare,
  };
}
