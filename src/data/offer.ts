import type { DeliveryKind } from "@/domain/deliveries";
import type { SponsorshipTier } from "@/domain/types";

/**
 * Företagserbjudandet, definierat på ett ställe.
 *
 * Fyra kundvärden och en katalog över leverabler. Startsidan, För företag, presentationen, projektsidornas nivåer,
 * företagets översikt och materialet läser härifrån, så att samma begrepp och samma innehåll används överallt.
 *
 * Grundpaketet ingår på alla nivåer och betalas av Avtrycks avgift i projektets budget. Utökade leverabler ingår från
 * en viss partnernivå. Premiumpaketet är ett tillval som köps separat och ingår från Platinum.
 */

export type ValueAreaId = "economy" | "sustainability" | "marketing" | "simplicity";
export type TierTone = SponsorshipTier["tone"];

export const TIER_ORDER: TierTone[] = ["bronze", "silver", "gold", "platinum", "main"];
export const tierLabel: Record<TierTone, string> = {
  bronze: "Bronze",
  silver: "Silver",
  gold: "Gold",
  platinum: "Platinum",
  main: "Main Partner",
};

export const offerHeadline = "Er partner för lokalt samhällsengagemang";
export const offerLead =
  "Ni bidrar till ett konkret, granskat projekt nära er. Ni får ett färdigt paket med affärsnytta, dokumenterad samhällsnytta, marknadsföring och uppföljning i flera år. Avtryck sköter administrationen.";
/** En mening om vad som skiljer Avtryck från traditionell sponsring. */
export const offerContrast = "Inte lite reklam, ett diplom och en plakett, utan ett professionellt paket som går att redovisa, visa upp och följa upp.";

export interface ValueArea {
  id: ValueAreaId;
  title: string;
  /** En rad för startsidan och andra korta sammanhang. */
  short: string;
  /** Varför det är värdefullt, i en eller två meningar. */
  body: string;
  points: string[];
  /** Var besökaren ser det på riktigt. */
  href: string;
  linkLabel: string;
}

export const valueAreas: ValueArea[] = [
  {
    id: "economy",
    title: "Ekonomi & affärsnytta",
    short: "Marknadsvärderade motprestationer och en ekonomirapport som revisorn kan använda",
    body: "Varje motprestation värderas i förväg med en öppen metod. Ni får underlag för bokföring, revision och bedömning av avdragsrätt.",
    points: ["Marknadsvärderade motprestationer", "Ekonomirapport", "Bokförings- och revisionsunderlag", "Dokumentation för bedömning av avdragsrätt"],
    href: "/for-foretag/exempelrapport",
    linkLabel: "Se ekonomirapporten",
  },
  {
    id: "sustainability",
    title: "Hållbarhet & samhällsnytta",
    short: "Dokumenterad nytta i Avtryck Impact Report, certifiering och underlag för hållbarhetsredovisningen",
    body: "Nyttan mäts och märks med hur säker den är, kopplas till globala, nationella och kommunala mål och följs upp i tre år.",
    points: [
      "Avtryck Impact Report",
      "Mätbar och dokumenterad samhällsnytta",
      "Koppling till globala, nationella och kommunala hållbarhetsmål",
      "Avtryck Certified",
      "Underlag för hållbarhetsredovisning",
    ],
    href: "/for-foretag/impact-report",
    linkLabel: "Se Impact Report",
  },
  {
    id: "marketing",
    title: "Marknadsföring & exponering",
    short: "Skylt och digital exponering, artiklar, film, foton och färdiga inlägg",
    body: "Ert engagemang syns på plats och digitalt, och ni får färdigt material för era egna kanaler.",
    points: ["Fysisk och digital exponering", "Artiklar, filmer och fotografier", "Färdiga inlägg för sociala medier", "Pressmaterial", "Material för er egen kommunikation"],
    href: "/for-foretag#material",
    linkLabel: "Se materialet",
  },
  {
    id: "simplicity",
    title: "Enkelhet & uppföljning",
    short: "Granskade projekt, tydliga avtal och en översikt där ni följer varje leverans",
    body: "Avtryck granskar projektet, skriver avtalet, fakturerar och följer upp. Ni ser allt i en översikt.",
    points: ["Granskade projekt", "Tydliga avtal och motprestationer", "Företagets samlade projektöversikt", "Leveransuppföljning", "Återkommande effektuppföljning"],
    href: "/for-foretag#oversikt",
    linkLabel: "Se en översikt",
  },
];

export interface Deliverable {
  id: string;
  area: ValueAreaId;
  title: string;
  /** Förklaring i matrisen. */
  detail?: string;
  /** "all" = grundpaketet. En nivå = ingår från den nivån. "premium" = premiumpaketet. */
  included: "all" | TierTone | "premium";
  delivery: DeliveryKind;
  /** Var det levererade syns på materialsidan. */
  anchor?: string;
  /** Text i projektets nivålista när den skiljer sig från titeln. */
  benefit?: string;
}

/** Premiumpaketet: tillval, ingår från Platinum. Priset kommer från exempelavtalet och är inte en fastställd prislista. */
export const PREMIUM_INCLUDED_FROM: TierTone = "platinum";
export const premiumPackage = {
  name: "Premiumpaket",
  body: "Fullständig ekonomirapport med periodiseringsplan och underlag för avdragsrätt, uppdaterad till varje bokslut, och en uppdaterad Impact Report varje år i tre år.",
  priceNote: "Tillval. I exemplet 5 000 kr. Ingår från Platinum.",
};

/** Plats-specifika uppgifter som avtalet bestämmer, t.ex. hur länge skylten får sitta. */
export interface PlaceTerms {
  /** År som skylten får sitta enligt avtalet med markägaren. */
  signYears?: number;
}

export const deliverables: Deliverable[] = [
  // Ekonomi & affärsnytta
  { id: "valued", area: "economy", title: "Motprestationer specade och marknadsvärderade i avtalet", included: "all", delivery: "at-start" },
  {
    id: "basic-docs",
    area: "economy",
    title: "Ekonomiskt grundunderlag",
    detail: "Avtal, fakturor, betalning och leveransbekräftelser",
    included: "all",
    delivery: "at-start",
  },
  {
    id: "finance-report",
    area: "economy",
    title: "Ekonomirapport",
    detail: "Kostnad mot marknadsvärde, bokförings- och revisionsunderlag, periodisering och underlag för avdragsrätt",
    included: "premium",
    delivery: "at-completion",
    anchor: "#rapport",
  },
  // Hållbarhet & samhällsnytta
  {
    id: "impact-report",
    area: "sustainability",
    title: "Avtryck Impact Report",
    detail: "Före och efter, mätt och uppskattat nytta, koppling till mål",
    included: "all",
    delivery: "at-completion",
    anchor: "#rapport",
    benefit: "Avtryck Impact Report",
  },
  {
    id: "certified",
    area: "sustainability",
    title: "Avtryck Certified",
    detail: "Bygger på verifierad medverkan, genomförande och uppföljning, inte på beloppet",
    included: "all",
    delivery: "at-completion",
    anchor: "#diplom",
  },
  { id: "esg-text", area: "sustainability", title: "Underlag för hållbarhetsredovisning", included: "all", delivery: "at-completion", anchor: "#rapport" },
  { id: "follow-up", area: "sustainability", title: "Effektuppföljning efter tre år", detail: "Avtryck mäter igen och skriver ett reportage", included: "all", delivery: "follow-up" },
  {
    id: "annual-impact",
    area: "sustainability",
    title: "Uppdaterad Impact Report varje år i tre år",
    included: "premium",
    delivery: "follow-up",
  },
  // Marknadsföring & exponering
  { id: "digital", area: "marketing", title: "Digital exponering i tre år", detail: "Namn eller logotyp på projektsidan och er partnerprofil", included: "all", delivery: "ongoing" },
  { id: "press", area: "marketing", title: "Pressmaterial", detail: "Pressmeddelande med faktaruta", included: "all", delivery: "at-completion", anchor: "#press" },
  { id: "rights", area: "marketing", title: "Rätt att använda projektets material i egna kanaler", included: "all", delivery: "ongoing" },
  { id: "digital-diploma", area: "marketing", title: "Digitalt diplom och partnermärke", included: "all", delivery: "at-completion", anchor: "#diplom" },
  { id: "some", area: "marketing", title: "Färdiga inlägg för sociala medier", detail: "Och inlägg där Avtryck taggar er vid milstolparna", included: "silver", delivery: "at-completion", anchor: "#some" },
  { id: "plaque", area: "marketing", title: "Logotyp på plaketten på plats", included: "silver", delivery: "at-completion", anchor: "#plakett" },
  { id: "sign", area: "marketing", title: "Egen skylt vid anläggningen", detail: "Där platsen tillåter, så länge avtalet med markägaren gäller", included: "gold", delivery: "on-site", anchor: "#plakett" },
  { id: "articles", area: "marketing", title: "Artikelserie före, under och efter bygget", included: "gold", delivery: "articles" },
  { id: "photo-film", area: "marketing", title: "Professionella foton och film från invigningen", included: "gold", delivery: "at-completion", anchor: "#film" },
  { id: "physical-diploma", area: "marketing", title: "Fysiskt diplom för receptionen", included: "gold", delivery: "at-completion", anchor: "#diplom" },
  { id: "inauguration", area: "marketing", title: "Medverkan vid invigningen", included: "platinum", delivery: "at-completion" },
  { id: "custom-film", area: "marketing", title: "Företagsanpassad film och eget kommunikationspaket", included: "main", delivery: "at-completion", anchor: "#film" },
  { id: "naming", area: "marketing", title: "Huvudpartner i projektets namn och kommunikation", included: "main", delivery: "ongoing" },
  // Enkelhet & uppföljning
  { id: "reviewed", area: "simplicity", title: "Granskat projekt", detail: "Elva kontrollpunkter innan insamlingen öppnar", included: "all", delivery: "at-start" },
  { id: "contract", area: "simplicity", title: "Tydligt avtal och fakturering via Avtryck", detail: "Inga pengar dras om grundnivån inte nås", included: "all", delivery: "at-start" },
  { id: "overview", area: "simplicity", title: "Samlad projektöversikt", included: "all", delivery: "at-start" },
  { id: "tracking", area: "simplicity", title: "Leveransuppföljning", detail: "Varje motprestation bockas av med bevis när den levereras", included: "all", delivery: "ongoing" },
];

/** Titeln med platsens villkor, t.ex. hur länge skylten får sitta. */
export function deliverableTitle(d: Deliverable, terms: PlaceTerms = {}): string {
  if (d.id === "sign" && terms.signYears) return `Egen skylt vid anläggningen i ${terms.signYears} år`;
  return d.title;
}

const rank = (t: TierTone) => TIER_ORDER.indexOf(t);

/** Ingår leverabeln på nivån? Premiumpaketet räknas med om företaget har köpt det eller om nivån inkluderar det. */
export function isIncluded(d: Deliverable, tone: TierTone, opts: { premium?: boolean } = {}): boolean {
  if (d.included === "all") return true;
  if (d.included === "premium") return Boolean(opts.premium) || rank(tone) >= rank(PREMIUM_INCLUDED_FROM);
  return rank(tone) >= rank(d.included);
}

/** Matrisens cell: ingår, tillval eller ingår inte. */
export function matrixCell(d: Deliverable, tone: TierTone): "included" | "addon" | "none" {
  if (isIncluded(d, tone)) return "included";
  return d.included === "premium" ? "addon" : "none";
}

/** Alla leverabler som ett företag på nivån får, grupperade i katalogens ordning. */
export function deliverablesFor(tone: TierTone, opts: { premium?: boolean } = {}): Deliverable[] {
  return deliverables.filter((d) => isIncluded(d, tone, opts));
}

/**
 * Projektets nivålista: vad nivån ger utöver nivån under. Bronze inleds med grundpaketet.
 * Seed-datan bygger `tier.benefits` härifrån, så att projektsidan och För företag aldrig säger olika saker.
 */
export function tierBenefitLines(tone: TierTone, terms: PlaceTerms = {}): string[] {
  const i = rank(tone);
  const below = i > 0 ? TIER_ORDER[i - 1] : null;
  const added = deliverables.filter((d) => d.included !== "all" && isIncluded(d, tone) && !(below && isIncluded(d, below)));
  const lines = added.map((d) => d.benefit ?? deliverableTitle(d, terms));
  return [below ? `Allt i ${tierLabel[below]}` : "Grundpaketet: granskat projekt, avtal, Impact Report, certifiering och treårsuppföljning", ...lines];
}

/** Grundpaketet i en mening, för projektsidan. */
export const basePackageLine = "Alla nivåer får grundpaketet: granskat projekt, tydligt avtal, översikt med leveransuppföljning, Avtryck Impact Report, certifiering och treårsuppföljning.";
