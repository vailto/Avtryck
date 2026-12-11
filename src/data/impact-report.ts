import type { Dataset } from "@/domain/types";
import { kr, type Ore } from "@/domain/money";
import { activityHoursPerYear, allocateImpact, certificationLevel, costPerUnit, overYears, type CertEvidence, type CertLevel } from "@/domain/impact-metrics";
import { backaFollowUp } from "./journey";
import { activeSponsorships } from "@/domain/funding";
import { MAIN_PROJECT_ID } from "./seed/catalog";
import { agreement, company, REPORT_DATE, sponsorReport, type EvidenceLevel } from "./sponsor-report";

/**
 * Avtryck Impact Report och Avtryck Certified: exemplet för Sörbacka Bygg & Service AB och Backaplanen.
 *
 * Samma företag, avtal, datum och projektsiffror som den ekonomiska exempelrapporten (`sponsor-report.ts`), så att
 * båda rapporterna hör ihop. Effektsiffrorna räknas fram ur demons uppföljning (`backaFollowUp`) med funktionerna i
 * `src/domain/impact-metrics.ts`. Varje uppgift märks med hur säker den är. Målen och citaten ur styrdokument är
 * kontrollerade mot officiella källor den 11 december 2026 (`SOURCES_CHECKED_AT`).
 */

export const IMPACT_REPORT_ID = "AVT-IMP-2027-0412";
export const IMPACT_REPORT_DATE = REPORT_DATE;
export const SOURCES_CHECKED_AT = "2026-12-11";
export const CERTIFICATE_ID = "AVT-C-2027-0087-03";
export const VERIFY_PATH = `/verifiera/${CERTIFICATE_ID}`;
export const COMPLETED_AT = agreement.inaugurationAt;
export const CERTIFIED_AT = REPORT_DATE;
export const NEXT_FOLLOW_UP = "2028-06-12";

/** Antaganden bakom effektsiffrorna. Ändras de här ändras hela rapporten. */
export const assumptions = {
  /** Uppskattad användning efter räkningen i oktober 2027 (`backaFollowUp.usage.estimated`). */
  visitsPerMonth: 550,
  hoursPerVisit: 1,
  /** Förväntad livslängd för konstgräset enligt leverantörens offert. */
  lifetimeYears: [10, 12] as [number, number],
  followUpYears: 3,
};

export const certLevelName: Record<CertLevel, string> = {
  partner: "Avtryck Partner",
  certified: "Avtryck Certified",
  verified_impact: "Avtryck Verified Impact",
};

/** Kriterierna för de tre nivåerna. Samma lista på certifikatsidan, i rapporten och på verifieringssidan. */
export const certLevels: { level: CertLevel; when: string; criteria: { key: keyof CertEvidence; label: string }[] }[] = [
  {
    level: "partner",
    when: "När finansieringen är betald och projektet godkänt",
    criteria: [
      { key: "fundingVerified", label: "Finansieringen är verifierad mot faktura och betalning" },
      { key: "publicPurposeDocumented", label: "Projektet har ett dokumenterat allmännyttigt syfte, granskat av Avtryck" },
      { key: "participationRegistered", label: "Företagets medverkan är registrerad i projektet" },
    ],
  },
  {
    level: "certified",
    when: "När projektet är genomfört och resultatet dokumenterat",
    criteria: [
      { key: "projectCompleted", label: "Projektet är genomfört och slutbesiktigat" },
      { key: "resultDocumented", label: "Projektets resultat är dokumenterat med bilder och uppgifter" },
      { key: "goalsReviewed", label: "Kopplingarna till hållbarhetsmål är granskade mot officiella källor" },
      { key: "impactReportCompiled", label: "En effektrapport är sammanställd" },
    ],
  },
  {
    level: "verified_impact",
    when: "Tidigast efter uppföljningen tolv månader efter invigningen",
    criteria: [
      { key: "followedUpAfterCompletion", label: "Projektet är följt upp efter genomförandet" },
      { key: "actualUseDocumented", label: "Faktisk användning eller andra resultat är dokumenterade" },
      { key: "reviewedByMethod", label: "Effekten är granskad enligt Avtrycks fastställda metod" },
    ],
  },
];

/** Läget för Sörbackas medverkan i Backaplanen vid rapportdatumet. */
export const evidence: CertEvidence = {
  fundingVerified: true,
  publicPurposeDocumented: true,
  participationRegistered: true,
  projectCompleted: true,
  resultDocumented: true,
  goalsReviewed: true,
  impactReportCompiled: true,
  followedUpAfterCompletion: false,
  actualUseDocumented: false,
  reviewedByMethod: false,
};

/** Underlaget bakom varje uppfyllt kriterium, som det visas på den publika verifieringssidan. */
export const criterionBasis: Partial<Record<keyof CertEvidence, string>> = {
  fundingVerified: "Faktura AVT-F-2027-0311, betald 28 mar 2027",
  publicPurposeDocumented: "Avtrycks granskning av ansökan, elva kontroller godkända",
  participationRegistered: `Avtal ${agreement.ref}`,
  projectCompleted: "Slutbesiktning 5 jun 2027, invigning 12 jun 2027",
  resultDocumented: "Före- och efterbilder, uppgifter om det som byggts",
  goalsReviewed: `Källor kontrollerade ${"11 dec 2026"}, se effektrapporten`,
  impactReportCompiled: `Effektrapport ${"AVT-IMP-2027-0412"}`,
  followedUpAfterCompletion: "Planerad juni 2028",
  actualUseDocumented: "Föreningens räkning oktober 2027 finns, uppföljningen efter tolv månader återstår",
  reviewedByMethod: "Görs efter uppföljningen",
};

export interface Goal {
  framework: "global" | "national" | "local";
  code: string;
  title: string;
  /** Kort ordagrant utdrag ur den officiella formuleringen. */
  quote: string;
  /** Hur starkt projektet hänger ihop med målet. */
  strength: "direkt" | "indirekt" | "svag";
  why: string;
  action: string;
  indicators: string[];
  basis: string;
  source: { label: string; href: string };
  /** Något att veta om källan, t.ex. att den gäller ett visst år. */
  caveat?: string;
}

/** Agenda 2030. Svensk lydelse enligt FN-förbundet och regeringen. */
export const globalGoals: Goal[] = [
  {
    framework: "global",
    code: "11.7",
    title: "Mål 11 Hållbara städer och samhällen",
    quote: "Senast 2030 tillhandahålla universell tillgång till säkra, inkluderande och tillgängliga grönområden och offentliga platser",
    strength: "direkt",
    why: "Planen ligger mellan bostadshusen och är öppen för alla, utan bokning, avgift eller medlemskap. Delmålet nämner barn särskilt.",
    action: "En lerig grusplan har rustats upp till cirka 1 300 m² konstgräs med dränering, bollstaket och två mål.",
    indicators: ["Öppettider och villkor för tillträde", "Planens skick vid varje uppföljning", "Uppskattade besök i månaden"],
    basis: "Slutbesiktning, avtal med markägaren, föreningens räkning oktober 2027",
    source: { label: "FN-förbundet, Arbetsbok Agenda 2030 (2023)", href: "https://fn.se/wp-content/uploads/2023/04/Arbetsbok-Agenda-2030-uppdaterad-och-kortad-2023.pdf" },
  },
  {
    framework: "global",
    code: "10.2",
    title: "Mål 10 Minskad ojämlikhet",
    quote: "Till 2030 möjliggöra och verka för att alla människor, oavsett ålder, kön, funktionsnedsättning […] blir inkluderade i det sociala, ekonomiska och politiska livet",
    strength: "indirekt",
    why: "Spontanidrott utan kostnad sänker trösklarna för barn vars familjer inte har råd med avgifter eller skjuts till träningar.",
    action: "Planen kostar inget att använda och kräver inget medlemskap.",
    indicators: ["Kostnad för användaren (0 kr)", "Vilka som använder planen: ålder, kön, boende i området (enkät vid uppföljningen)"],
    basis: "Villkoren i avtalet med markägaren. Vilka som faktiskt använder planen är ännu inte undersökt.",
    source: { label: "FN-förbundet, Arbetsbok Agenda 2030 (2023)", href: "https://fn.se/wp-content/uploads/2023/04/Arbetsbok-Agenda-2030-uppdaterad-och-kortad-2023.pdf" },
    caveat: "Att planen är gratis visar att trösklarna är låga, inte att ojämlikheten har minskat.",
  },
  {
    framework: "global",
    code: "3.4",
    title: "Mål 3 Hälsa och välbefinnande",
    quote: "Till 2030 genom förebyggande insatser och behandling minska det antal människor som dör i förtid av icke smittsamma sjukdomar […] samt främja psykisk hälsa och välbefinnande",
    strength: "indirekt",
    why: "Fysisk aktivitet är en av de förebyggande faktorer delmålet bygger på. Projektet ger fler möjligheter till rörelse nära hemmet.",
    action: "Cirka 6 600 aktivitetstimmar per år på en plats som tidigare knappt användes (uppskattat).",
    indicators: ["Aktivitetstimmar per år", "Andel användare under 18 år"],
    basis: "Uppskattning ur föreningens räkning. Forskningsunderlag: Folkhälsomyndigheten (2024).",
    source: { label: "Regeringen, Globala målen: Hälsa och välbefinnande", href: "https://www.regeringen.se/regeringens-politik/globala-malen-och-agenda-2030/halsa-och-valbefinnande/" },
    caveat: "Delmålet mäts i dödlighet på nationell nivå. Rapporten påstår inte att projektet påverkar hälsan, bara att det ger förutsättningar för fysisk aktivitet.",
  },
  {
    framework: "global",
    code: "17.17",
    title: "Mål 17 Genomförande och globalt partnerskap",
    quote: "Uppmuntra och främja effektiva offentliga och offentlig-privata partnerskap samt partnerskap inom det civila samhället",
    strength: "direkt",
    why: "Projektet är ett partnerskap mellan företag, en ideell förening, de boende och staden som markägare.",
    action: "Flera företag har finansierat projektet som Kvarnbackens IF driver på stadens mark.",
    indicators: ["Antal finansiärer och parter", "Ideella timmar (340, uppmätt)"],
    basis: "Avtal, finansieringsöversikt och föreningens tidrapporter",
    source: { label: "FN-förbundet, Arbetsbok Agenda 2030 (2023)", href: "https://fn.se/wp-content/uploads/2023/04/Arbetsbok-Agenda-2030-uppdaterad-och-kortad-2023.pdf" },
  },
];

const BUDGET_2026_URL =
  "https://www4.goteborg.se/prod/intraservice/namndhandlingar/samrumportal.nsf/9E8ED3837BFC583BC1258D56004559A9/$File/14.%20Budget%202026%20S%20V%20MP%20Antagen.pdf";
const SPORT_PROGRAM_URL =
  "https://www4.goteborg.se/prod/intraservice/namndhandlingar/samrumportal.nsf/366A969B04525C3BC1258A140035100E/$File/122.%20Goteborgs%20Stads%20idrottspolitiska%20program%202023_2030.pdf";
const SPORT_PROGRAM_DECISION_URL =
  "https://www4.goteborg.se/prod/intraservice/namndhandlingar/samrumportal.nsf/1CF91E7B8F3BE025C1258A8300367283/$File/20%20Protokollsutdrag%20KF%2020231207%20Goteborgs%20Stads%20idrottspolitiska%20program%2020232030.pdf";

export const nationalGoals: Goal[] = [
  {
    framework: "national",
    code: "Målområde 5",
    title: "Folkhälsopolitiken: Boende och närmiljö",
    quote: "skapa samhälleliga förutsättningar för en god och jämlik hälsa i hela befolkningen",
    strength: "direkt",
    why: "En närmiljö med en spelbar yta mellan husen är precis den sortens samhälleliga förutsättning målområdet handlar om.",
    action: "Grusplanen i bostadsområdet har blivit en plan som går att använda året om.",
    indicators: ["Avstånd från bostäderna", "Planens skick och tillgänglighet"],
    basis: "Projektets placering och slutbesiktning",
    source: { label: "Folkhälsomyndigheten, Folkhälsopolitikens mål, ramverk och genomförande (2025)", href: "https://www.folkhalsomyndigheten.se/contentassets/94818c561f2b4e089731038d99eb6a56/folkhalsopolitikens-mal-ramverk-genomforande.pdf" },
  },
  {
    framework: "national",
    code: "Målområde 6",
    title: "Folkhälsopolitiken: Levnadsvanor",
    quote: "I genomsnitt minst 60 minuter per dag",
    strength: "direkt",
    why: "Folkhälsomyndighetens rekommendation för barn och unga 6–17 år är i genomsnitt minst 60 minuter pulshöjande fysisk aktivitet per dag. En plan nära hemmet gör det lättare.",
    action: "Spontanfotboll varje dag, också efter regn, enligt föreningen.",
    indicators: ["Aktivitetstimmar per år", "Hur länge en genomsnittlig spelare stannar (stickprov)"],
    basis: "Föreningens räkning oktober 2027 (uppskattat)",
    source: { label: "Folkhälsomyndigheten, Riktlinjer och rekommendationer för fysisk aktivitet och stillasittande (2021)", href: "https://www.folkhalsomyndigheten.se/contentassets/ef15f23c5be6408aacc160accde92722/framja-fysisk-aktivitet-och-minska-stillasittandet-riktlinjer.pdf" },
  },
  {
    framework: "national",
    code: "Målområde 7",
    title: "Folkhälsopolitiken: Kontroll, inflytande och delaktighet",
    quote: "Kontroll, inflytande och delaktighet",
    strength: "indirekt",
    why: "De boende har tagit initiativet tillsammans med föreningen och sköter planen ideellt.",
    action: "340 ideella timmar under bygget och invigningen (uppmätt).",
    indicators: ["Ideella timmar", "Antal boende som deltar i skötseln"],
    basis: "Föreningens tidrapporter",
    source: { label: "Folkhälsomyndigheten, Folkhälsopolitikens mål, ramverk och genomförande (2025)", href: "https://www.folkhalsomyndigheten.se/contentassets/94818c561f2b4e089731038d99eb6a56/folkhalsopolitikens-mal-ramverk-genomforande.pdf" },
  },
  {
    framework: "national",
    code: "Artikel 31",
    title: "Barnkonventionen, svensk lag sedan 2020",
    quote: "Konventionsstaterna erkänner barnets rätt till vila och fritid, till lek och rekreation anpassad till barnets ålder",
    strength: "direkt",
    why: "Barnen som förut fick kliva av föreningens plan när lagträningen började har nu en egen plats att spela på.",
    action: "En plats för fri lek och spontanidrott, öppen utan bokning.",
    indicators: ["Andel användare under 18 år", "Barnens egna svar vid uppföljningen"],
    basis: "Föreningens beskrivning före och efter",
    source: { label: "Lag (2018:1197) om FN:s konvention om barnets rättigheter", href: "https://lagen.nu/2018:1197" },
  },
  {
    framework: "national",
    code: "Idrottspolitiken",
    title: "Statens stöd till idrotten",
    quote: "bidrar till att väcka ett livslångt intresse för motion och därmed främjar en god hälsa hos alla människor",
    strength: "svag",
    why: "Formuleringen gäller syftet med statens bidrag till idrottsrörelsen. Projektet stärker en idrottsförening men finansieras inte av staten.",
    action: "Kvarnbackens IF har drivit projektet och sköter planen.",
    indicators: ["Nya kontakter mellan föreningen och barn i området"],
    basis: "Visas för fullständighetens skull, används inte i sammanfattningen",
    source: { label: "Prop. 2008/09:126 Statens stöd till idrotten, avsnitt 5.2", href: "https://lagen.nu/prop/2008/09:126" },
  },
];

export const localGoals: Goal[] = [
  {
    framework: "local",
    code: "Idrottsprogrammet",
    title: "Göteborgs Stads idrottsprogram 2023–2030",
    quote: "Ett ökat och mer jämlikt idrottande på egen hand",
    strength: "direkt",
    why: "Ett av programmets fyra mål. Programmet säger också att bokningsbara anläggningar ska kompletteras med ytor för spontanidrott, och att privatekonomin inte ska avgöra om man kan idrotta på egen hand.",
    action: "En yta för spontanidrott, gratis och utan bokning, bredvid föreningens bokade plan.",
    indicators: ["Uppskattade besök i månaden", "Kostnad för användaren"],
    basis: "Antaget av kommunfullmäktige 7 dec 2023, § 84 (dnr SLK-2022-01428)",
    source: { label: "Göteborgs Stads idrottsprogram 2023–2030 (förslaget som antogs)", href: SPORT_PROGRAM_URL },
    caveat: "Antaget med ändrat namn och språklig översyn. Citaten är ur förslaget och stäms av mot slutversionen.",
  },
  {
    framework: "local",
    code: "Budget 2026",
    title: "Göteborgs Stads budget 2026",
    quote: "områden för spontanidrott och utevistelse ska tillgodoses",
    strength: "direkt",
    why: "Budgeten säger också att staden ska värna allas rätt till en meningsfull och inkluderande fritid.",
    action: "Ett område för spontanidrott i ett bostadsområde i Backa.",
    indicators: ["Planens tillgänglighet över tid"],
    basis: "Kommunfullmäktiges budget 2026 (S, V, MP), avsnittet om idrott och förening",
    source: { label: "Göteborgs Stad, Budget 2026", href: BUDGET_2026_URL },
    caveat: "Gäller 2026. Stäms av mot den budget som gäller vid rapportdatumet.",
  },
];

/** Det som letats efter men inte gått att styrka. Visas öppet i stället för att hittas på. */
export const unverified = [
  "Ett eget kommunalt folkhälsomål för Göteborg hittades inte i genomgången. Rapporten hänvisar därför bara till de nationella målområdena.",
  "Göteborgs mål för social hållbarhet är inte kontrollerade än och kopplas via målbiblioteket.",
];

export const sources = {
  sportProgramDecision: SPORT_PROGRAM_DECISION_URL,
  research: backaFollowUp.research.source,
  eu2024825: "https://eur-lex.europa.eu/eli/dir/2024/825/oj/swe",
};

export interface ImpactFigure {
  label: string;
  year1: string;
  threeYears: string;
  level: EvidenceLevel;
  note: string;
}

/** Effektrapportens siffror, framräknade ur demodatan och antagandena ovan. */
export function impactReport(d: Dataset) {
  const r = sponsorReport(d);
  if (!r) return null;
  const hours = activityHoursPerYear(assumptions.visitsPerMonth, assumptions.hoursPerVisit);
  const [lifeLo, lifeHi] = overYears(hours, assumptions.lifetimeYears);
  const [three] = overYears(hours, assumptions.followUpYears);
  const level = certificationLevel(evidence);

  // Fördelningsmodellen: alla finansiärer i projektet, med Sörbacka som en av dem. Summan blir alltid projektets timmar.
  const others = activeSponsorships(d.sponsorships, d.transactions)
    .filter((s) => s.projectId === MAIN_PROJECT_ID)
    .map((s) => s.amountOre);
  const othersOre = others.reduce((s, x) => s + x, 0);
  // Resten av finansieringen som inte syns som sponsringar i demons utgångsläge räknas som en post.
  const restOre = Math.max(0, r.projectFinancingOre - agreement.sponsorshipOre - othersOre);
  const contributions: Ore[] = [agreement.sponsorshipOre, ...others, ...(restOre > 0 ? [restOre] : [])];
  const allocated = allocateImpact(hours, contributions);

  const figures: ImpactFigure[] = [
    { label: "Nya kostnadsfria aktivitetsytor", year1: "1", threeYears: "1", level: "verified", note: "Slutbesiktning 5 jun 2027" },
    { label: "Konstgräsyta", year1: "1 300 m²", threeYears: "1 300 m²", level: "verified", note: "Slutbesiktning 5 jun 2027" },
    { label: "Tillgång utan medlemskap eller bokning", year1: "Ja", threeYears: "Ja", level: "verified", note: "Avtal med markägaren" },
    { label: "Kostnad för användaren", year1: "0 kr", threeYears: "0 kr", level: "verified", note: "Avtal med markägaren" },
    { label: "Besök i månaden", year1: `${backaFollowUp.usage.estimated.figure}`, threeYears: "Följs upp årligen", level: "estimated", note: "Räkning vid 20 tillfällen i oktober 2027" },
    {
      label: "Aktivitetstimmar",
      year1: `cirka ${fmt(hours)}`,
      threeYears: `cirka ${fmt(three)}`,
      level: "estimated",
      note: `${assumptions.visitsPerMonth} besök × ${assumptions.hoursPerVisit} timme × 12 månader. Treårsprognosen förutsätter samma användning.`,
    },
    { label: "Unika användare", year1: "Mäts inte ännu", threeYears: "Enkät vid uppföljningen", level: "planned", note: "Besök är inte samma sak som personer. Samma barn kan spela många gånger." },
    { label: "Ideella arbetstimmar", year1: "340", threeYears: "Följs upp", level: "measured", note: "Föreningens tidrapporter" },
  ];

  return {
    r,
    hours,
    threeYears: three,
    lifetime: [lifeLo, lifeHi] as [number, number],
    level,
    figures,
    costPerHourYear1: costPerUnit(r.projectFinancingOre, hours),
    costPerHourLifetime: [costPerUnit(r.projectFinancingOre, lifeHi), costPerUnit(r.projectFinancingOre, lifeLo)] as [Ore | null, Ore | null],
    costPerVisitYear1: costPerUnit(r.projectFinancingOre, assumptions.visitsPerMonth * 12),
    allocatedHours: allocated[0],
    allocationParts: contributions.length,
    allocationTotal: allocated.reduce((s, x) => s + x, 0),
  };
}

export type ImpactReportData = NonNullable<ReturnType<typeof impactReport>>;

function fmt(n: number) {
  return Math.round(n).toLocaleString("sv-SE");
}

/** Färdiga texter som företaget kan använda. Siffrorna följer rapporten. */
export function communicationTexts(x: ImpactReportData) {
  const share = `${Math.round(x.r.companyShare * 1000) / 10}`.replace(".", ",");
  return [
    {
      id: "arsredovisning",
      channel: "Årsredovisningen",
      text: `Under 2027 bidrog ${company.name} med 100 000 kr till upprustningen av en grusplan i Backa, Göteborg, till en konstgräsplan för spontanidrott. Projektet drevs av Kvarnbackens IF tillsammans med de boende och finansierades av flera företag, där vår andel var ${share} %. Planen är öppen för alla utan avgift eller bokning.`,
    },
    {
      id: "hallbarhetsrapport",
      channel: "Hållbarhetsrapporten",
      text: `Lokalt samhällsengagemang: ${company.name} har medfinansierat en kostnadsfri yta för spontanidrott i Backa (cirka 1 300 m², invigd juni 2027). Föreningens räkning i oktober 2027 visar fler än 550 besök i månaden, vilket motsvarar cirka ${fmt(x.hours)} aktivitetstimmar per år (uppskattat). Resultaten gäller hela projektet, inte vår andel. Projektet följs upp årligen till och med 2030 och bidrar till FN:s delmål 11.7. Underlag: Avtryck Impact Report ${IMPACT_REPORT_ID}.`,
    },
    {
      id: "hemsida",
      channel: "Hemsidan",
      text: "Vi är med och bygger platser där barn och unga kan röra sig nära hemmet. I Backa har vi tillsammans med Kvarnbackens IF och de boende rustat upp en grusplan till en konstgräsplan som är öppen för alla. Läs mer och se underlaget på Avtrycks verifieringssida.",
    },
    {
      id: "linkedin",
      channel: "LinkedIn",
      text: "Grusplanen mellan husen i Backa var lerig och användes knappt. Nu spelar barnen fotboll där varje dag, också efter regn. Tack Kvarnbackens IF och alla boende som byggt och sköter planen. Vi är stolta över att ha varit en av finansiärerna. #samhällsengagemang #Göteborg",
    },
    {
      id: "intern",
      channel: "Till medarbetarna",
      text: "Nu används planen i Backa som vi var med och finansierade. Föreningen räknade fler än 550 besök i oktober. Om ni har förslag på nästa projekt nära någon av våra arbetsplatser, hör av er till marknad.",
    },
  ];
}

/** Uppföljningen över tid, med läget vid rapportdatumet. */
export const followUpTimeline = [
  {
    phase: "Vid projektstart",
    at: "2026-12-18",
    done: true,
    items: ["Behovsanalys och nulägesbeskrivning", "Förväntad nytta: 400–700 besök i månaden", "Identifierade hållbarhetsmål"],
    level: "Avtryck Partner",
  },
  {
    phase: "Vid färdigställande",
    at: COMPLETED_AT,
    done: true,
    items: ["Slutbesiktning och dokumentation", "Före- och efterbilder", "Räkning av spelare i oktober", "Effektrapport och certifiering"],
    level: "Avtryck Certified",
  },
  {
    phase: "Efter 12 månader",
    at: NEXT_FOLLOW_UP,
    done: false,
    items: ["Ny räkning och enkät om vilka som spelar", "Föreningens och de boendes svar", "Nya bilder från samma plats", "Uppdaterad effektrapport"],
    level: "Möjlig Avtryck Verified Impact",
  },
  {
    phase: "Efter 24 och 36 månader",
    at: "2030-06-12",
    done: false,
    items: ["Utveckling över tid", "Planens skick och tillgänglighet", "Uppdaterad verifieringsstatus", "Treårsuppföljning och reportage"],
    level: "Statusen omprövas varje år",
  },
];

/** Konceptskiss för Avtryck Impact Profile: Sörbackas fiktiva projekt 2027–2031. Allt utom Backaplanen är påhittat. */
export const profileProjects: {
  name: string;
  area: string;
  year: number;
  amountKr: number;
  hoursPerYear: number;
  goals: number[];
  status: "certified" | "verified_impact" | "partner";
}[] = [
  { name: "Konstgräsplan i Backa", area: "Backa", year: 2027, amountKr: 100_000, hoursPerYear: 6_600, goals: [3, 10, 11, 17], status: "verified_impact" },
  { name: "Utegym vid Svartedalsskolan", area: "Svartedalen", year: 2027, amountKr: 60_000, hoursPerYear: 3_100, goals: [3, 11], status: "verified_impact" },
  { name: "Spontanyta i Biskopsgården", area: "Biskopsgården", year: 2028, amountKr: 150_000, hoursPerYear: 5_800, goals: [3, 10, 11], status: "verified_impact" },
  { name: "Belysning på Tuvevallen", area: "Tuve", year: 2028, amountKr: 80_000, hoursPerYear: 2_400, goals: [11, 17], status: "verified_impact" },
  { name: "Lekplats för alla, Biskopsgården", area: "Biskopsgården", year: 2028, amountKr: 90_000, hoursPerYear: 4_200, goals: [3, 10, 11], status: "verified_impact" },
  { name: "Pumptrack i Hjällbo", area: "Hjällbo", year: 2029, amountKr: 140_000, hoursPerYear: 4_500, goals: [3, 11], status: "verified_impact" },
  { name: "Multisportarena, Lövgärdet", area: "Lövgärdet", year: 2029, amountKr: 160_000, hoursPerYear: 6_200, goals: [3, 10, 11, 17], status: "certified" },
  { name: "Boulebana vid Backa torg", area: "Backa", year: 2029, amountKr: 40_000, hoursPerYear: 1_300, goals: [3, 11], status: "certified" },
  { name: "Spontanyta i Tuve", area: "Tuve", year: 2030, amountKr: 120_000, hoursPerYear: 3_900, goals: [3, 11], status: "certified" },
  { name: "Skolgård som rörelseyta, Hjällbo", area: "Hjällbo", year: 2030, amountKr: 110_000, hoursPerYear: 3_600, goals: [3, 10, 11], status: "certified" },
  { name: "Skatepark i Kortedala", area: "Kortedala", year: 2031, amountKr: 130_000, hoursPerYear: 0, goals: [3, 11], status: "partner" },
  { name: "Basketplan i Bergsjön", area: "Bergsjön", year: 2031, amountKr: 70_000, hoursPerYear: 0, goals: [3, 10, 11], status: "partner" },
];

/** Profilens summor, räknade ur projektlistan. Timmarna gäller hela projekten under åren de funnits, inte en andel. */
export function profileSummary(until = 2031) {
  const years = Array.from({ length: until - 2027 + 1 }, (_, i) => 2027 + i);
  const byYear = years.map((y) => {
    const started = profileProjects.filter((p) => p.year === y);
    // Timmar räknas från året efter invigningen; invigningsåret räknas som ett halvår.
    const hours = profileProjects.reduce((s, p) => s + (p.year < y ? p.hoursPerYear : p.year === y ? p.hoursPerYear / 2 : 0), 0);
    return { year: y, amountOre: kr(started.reduce((s, p) => s + p.amountKr, 0)), projects: started.length, hours: Math.round(hours) };
  });
  const totalHours = byYear.reduce((s, y) => s + y.hours, 0);
  return {
    years: byYear,
    totalOre: kr(profileProjects.reduce((s, p) => s + p.amountKr, 0)),
    projects: profileProjects.length,
    completed: profileProjects.filter((p) => p.status !== "partner").length,
    areas: new Set(profileProjects.map((p) => p.area)).size,
    totalHours: Math.round(totalHours / 1000) * 1000,
    goals: [...new Set(profileProjects.flatMap((p) => p.goals))].sort((a, b) => a - b),
    certificates: {
      verified_impact: profileProjects.filter((p) => p.status === "verified_impact").length,
      certified: profileProjects.filter((p) => p.status === "certified").length,
      partner: profileProjects.filter((p) => p.status === "partner").length,
    },
  };
}

export { company, agreement };
