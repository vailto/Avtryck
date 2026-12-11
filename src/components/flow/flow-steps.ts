import { CERTIFICATE_ID } from "@/data/impact-report";
import { MAIN_COMPANY_ID, MAIN_ORGANIZATION_ID, MAIN_PROJECT_SLUG } from "@/data/seed/catalog";
import { companyPath } from "@/data/selectors";
import type { Persona, TourStage } from "@/data/store";

export interface FlowStep {
  title: string;
  /** En eller två meningar om vad sidan visar just nu. */
  text: string;
  href: string;
  persona: Persona;
  /** Grusplanens läge i steget. Flödet ställer in det, även när man går bakåt. */
  stage: TourStage;
  /** Del av sidan som flödet skrollar till och ramar in (`data-tour`). */
  target?: string;
  /** Fler sidor som hör till steget. */
  links?: { label: string; href: string; persona?: Persona }[];
}

const visitor: Persona = { role: "visitor" };
const nordvik: Persona = { role: "company", companyId: MAIN_COMPANY_ID };
const kvarnbacken: Persona = { role: "initiator", organizationId: MAIN_ORGANIZATION_ID };
const admin: Persona = { role: "admin" };

const project = `/projekt/${MAIN_PROJECT_SLUG}`;
const material = `/foretag/material/${MAIN_PROJECT_SLUG}`;

/**
 * Demoflödet: grusplanen i Backa från idé till rapporter, med artiklar och marknadsföring längs vägen.
 * Besökaren startar det själv. Varje steg visar en riktig sida, i rätt roll och i rätt läge.
 */
export const flowSteps: FlowStep[] = [
  {
    title: "Idén",
    text: "Barnen i Backa får kliva av Kvarnbackens plan när lagträningen börjar. Föreningen skriver idén om grusplanen mellan husen, utan budget, och grannarna visar att de vill vara med.",
    href: "/for-foreningar#ide",
    persona: visitor,
    stage: "start",
    target: "ide",
    links: [{ label: "Skriv en egen idé", href: "/initiativtagare/ide", persona: kvarnbacken }],
  },
  {
    title: "Offerterna blir budgeten",
    text: "Avtryck hjälper föreningen att dela upp idén i delar. Företag lämnar offerter på allt eller delar, och föreningen väljer offerter och lägger till egna poster.",
    href: "/initiativtagare/offerter",
    persona: kvarnbacken,
    stage: "start",
    target: "offerter",
    links: [{ label: "Planen på För föreningar", href: "/for-foreningar#plan", persona: visitor }],
  },
  {
    title: "Granskningen",
    text: "Innan insamlingen öppnar går Avtryck igenom planen mot elva punkter. Då vågar ett företag stötta en förening det inte känner.",
    href: `/admin/granska/${MAIN_PROJECT_SLUG}`,
    persona: admin,
    stage: "start",
    target: "granskning",
  },
  {
    title: "Projektet publiceras",
    text: "Planen ligger ute och Nordvik, ett lokalt företag, hittar den. Före beslutet ser de exakt vad varje nivå ger, marknadsvärderat.",
    href: `${project}#nivaer`,
    persona: nordvik,
    stage: "start",
    target: "main-partner",
  },
  {
    title: "Nordvik går in",
    text: "Nordvik blir Main Partner. Bidraget gör att planen når byggstart, och affären visar vad Nordvik får tillbaka.",
    href: project,
    persona: nordvik,
    stage: "backed",
    target: "affaren",
  },
  {
    title: "Första artikeln",
    text: "Artikelserien börjar: Nordvik och Kvarnbacken berättar att planen ska byggas. Artikeln publiceras på projektsidan och i Nordviks kanaler.",
    href: `${project}#artiklar`,
    persona: nordvik,
    stage: "backed",
    target: "artiklar",
  },
  {
    title: "Bygget",
    text: "Avtryck ställer en enkel fråga i taget till föreningen. Ett svar blir uppdatering, sponsorinlägg och en del av artikelserien.",
    href: `/initiativtagare/${MAIN_PROJECT_SLUG}`,
    persona: kvarnbacken,
    stage: "backed",
    target: "fraga",
    links: [{ label: "Så ser det ut för Nordvik", href: "/foretag", persona: nordvik }],
  },
  {
    title: "Invigningen",
    text: "Planen är invigd. Nordvik får ett färdigt inlägg att dela, plaketten vid planen, diplom och pressmaterial.",
    href: `${material}#some`,
    persona: nordvik,
    stage: "completed",
    target: "some",
    links: [
      { label: "Plaketten", href: `${material}#plakett`, persona: nordvik },
      { label: "Pressmaterial", href: `${material}#press`, persona: nordvik },
    ],
  },
  {
    title: "Artikelserien och employer branding",
    text: "Före, under och efter bygget. Artiklarna och inläggen blir material som Nordvik kan använda i sina egna kanaler och när de rekryterar.",
    href: `${project}#artiklar`,
    persona: nordvik,
    stage: "completed",
    target: "artiklar",
    links: [{ label: "Employer branding", href: "/foretag/employer-branding", persona: nordvik }],
  },
  {
    title: "Rapporterna",
    text: "Nordvik får underlag till hållbarhetsredovisningen, en Impact Report och en ekonomirapport som visar kostnad mot marknadsvärde.",
    href: "/foretag/hallbarhetsrapport",
    persona: nordvik,
    stage: "completed",
    target: "rapport",
    links: [
      { label: "Nordviks Impact Report", href: `${material}#rapport`, persona: nordvik },
      { label: "Ekonomirapport", href: "/for-foretag/exempelrapport", persona: visitor },
      { label: "Avtryck Impact Report", href: "/for-foretag/impact-report", persona: visitor },
    ],
  },
  {
    title: "Vad det blev",
    text: "Vad förändrades för barnen och ungdomarna som bor här? Före och efter, vad som byggts och hur planen används, följt i tre år.",
    href: `${project}#uppfoljning`,
    persona: visitor,
    stage: "completed",
    target: "uppfoljning",
    links: [
      { label: "Nordviks profil", href: companyPath(MAIN_COMPANY_ID), persona: visitor },
      { label: "Ett certifikat verifieras", href: `/verifiera/${CERTIFICATE_ID}`, persona: visitor },
      { label: "Affärsmodellen", href: "/bakom-kulisserna", persona: visitor },
    ],
  },
];
