import { MAIN_COMPANY_ID, MAIN_PROJECT_ID } from "@/data/seed/catalog";
import { companyPath, organizationPath } from "@/data/selectors";
import type { Persona, TourStage } from "@/data/store";
import type { Dataset } from "@/domain/types";
import { Building2, Eye, HeartHandshake, Route, ShieldCheck, TrendingUp } from "lucide-react";

export const tourIcons = { pitch: Route, company: Building2, initiator: HeartHandshake, admin: ShieldCheck, visitor: Eye, investor: TrendingUp };

export interface TourStep {
  title: string;
  text: string;
  href: string;
  /** Rollen som steget visas som. Saknas den behålls nuvarande roll. */
  persona?: Persona;
  /** En händelse som guiden spelar upp i steget. Den blir stegets huvudknapp tills den är gjord. */
  action?: { key: "nordvik" | "complete"; label: string };
  /** Huvudprojektets läge när steget öppnas. Guiden ställer in det, även vid direktval och bakåt. */
  stage?: TourStage;
  /** Del av sidan som guiden pekar ut (`data-tour`). `targetDone` används efter stegets händelse. */
  target?: string;
  targetDone?: string;
  /** Vägar vidare som visas i sista steget. */
  endLinks?: { label: string; href: string; persona?: Persona }[];
}

export interface Tour {
  id: "pitch" | "investor" | Persona["role"];
  /** Ikon i välkomstvyn. */
  icon: keyof typeof tourIcons;
  persona: Persona;
  /** Kort rubrik i välkomstvyn. */
  label: string;
  /** Ännu kortare etikett för knappar. */
  short: string;
  /** En mening om vad man får se. */
  pitch: string;
  steps: TourStep[];
}

const KVARNBACKEN = "o-kvarnbacken";

/** Rundturer per roll. Varje steg pekar på en sida och förklarar vad man kan göra där. */
export function tours(d: Dataset): Tour[] {
  const main = d.projects.find((p) => p.id === MAIN_PROJECT_ID);
  const mainHref = main ? `/projekt/${main.slug}` : "/projekt";
  const manageHref = main ? `/initiativtagare/${main.slug}` : "/initiativtagare";
  const company: Persona = { role: "company", companyId: MAIN_COMPANY_ID };
  const initiator: Persona = { role: "initiator", organizationId: KVARNBACKEN };
  const visitor: Persona = { role: "visitor" };
  const materialHref = main ? `/foretag/material/${main.slug}` : "/foretag/material";
  return [
    {
      id: "pitch",
      short: "Hela kedjan",
      icon: "pitch",
      persona: visitor,
      label: "Följ ett projekt från mål till resultat",
      pitch: "Följ Kvarnbackens IF från målet om en fotbollsplan till vad det blev. Cirka sju minuter.",
      steps: [
        {
          title: "Målet",
          text: "Fler barn i Backa ska kunna spela fotboll efter skolan. Initiativtagaren, här Kvarnbackens IF, lägger upp idén och grannar visar stöd.",
          href: "/for-foreningar#ide",
          persona: visitor,
          stage: "start",
          target: "ide",
        },
        {
          title: "Planen tar form",
          text: "Föreningen utgår från ett liknande projekt, gör budgeten av offerterna och svarar på hur planen används i dag. Firmorna som lämnat offert bjuds in som partner.",
          href: "/for-foreningar#plan",
          persona: visitor,
          stage: "start",
          target: "nulage",
        },
        {
          title: "Avtryck granskar",
          text: "Elva kontrollpunkter innan insamlingen öppnar. Därför vågar ett företag lägga pengar på en förening det inte känner.",
          href: "/admin",
          persona: { role: "admin" },
          stage: "start",
          target: "granskning",
        },
        {
          title: "Det här får Nordvik",
          text: "Innan Nordvik bestämmer sig ser de vad Main Partner ger: artikelserie, inlägg där Avtryck taggar dem, skylt vid planen och eget material.",
          href: mainHref,
          persona: company,
          stage: "start",
          target: "main-partner",
        },
        {
          title: "Nordvik går in",
          text: "Grundnivån är allt eller inget. Håll ögonen på stapeln när Nordvik går in som Main Partner.",
          href: mainHref,
          persona: company,
          stage: "start",
          target: "finansiering",
          targetDone: "finansiering",
          action: { key: "nordvik", label: "Låt Nordvik gå in" },
        },
        {
          title: "Bygget",
          text: "Avtryck ställer en enkel fråga i taget. Ett svar blir uppdatering, sponsorinlägg och en del av artikelserien. Spola fram till invigningen.",
          href: manageHref,
          persona: initiator,
          stage: "backed",
          target: "fraga",
          targetDone: "fore-efter",
          action: { key: "complete", label: "Spola fram till invigningen" },
        },
        {
          title: "Invigningen",
          text: "Planen är invigd. Här är ett färdigt inlägg som både Nordvik och föreningen kan dela. Plaketten finns på samma sida.",
          href: materialHref,
          persona: company,
          stage: "completed",
          target: "some",
        },
        {
          title: "Vad det blev",
          text: "Nordviks rapport: före och efter, bidraget, levererade motprestationer, underlag till bokföringen och uppföljningen om tre år.",
          href: materialHref,
          persona: company,
          stage: "completed",
          target: "rapport",
          endLinks: [
            { label: "Nordviks andra projekt", href: companyPath(MAIN_COMPANY_ID), persona: visitor },
            { label: "Starta ett liknande initiativ", href: "/initiativtagare/ansok", persona: initiator },
            { label: "Så tjänar Avtryck pengar", href: "/bakom-kulisserna", persona: visitor },
          ],
        },
      ],
    },
    {
      id: "company",
      short: "Som företag",
      icon: "company",
      persona: company,
      label: "Jag är företag",
      pitch: "Hitta ett projekt, gå in som partner och få material som visar vad ni möjliggjort.",
      steps: [
        { title: "Det här får ni", text: "Plakett, diplom, film och färdiga inlägg. Allt som visar vad ni möjliggjort.", href: "/for-foretag" },
        { title: "Upptäck projekt", text: "Filtrera på ort, kategori och hur nära projekten är grundnivån.", href: "/projekt" },
        { title: "Backa fotbollsprojektet", text: "Läs om projektet, välj partnernivå och se hur ert bidrag påverkar nivåerna.", href: mainHref },
        { title: "Er översikt", text: "Alla projekt ni backat, hur de ligger till, vad som är klart och vad de har gett.", href: "/foretag" },
        { title: "Material att dela", text: "Diplom, slutrapport och bilder för LinkedIn, klara att ladda ner.", href: "/foretag/material" },
        { title: "Er partnerprofil", text: "Den publika sidan som visar ert engagemang.", href: companyPath(MAIN_COMPANY_ID) },
      ],
    },
    {
      id: "initiator",
      short: "Som förening",
      icon: "initiator",
      persona: initiator,
      label: "Jag driver en förening",
      pitch: "Sök finansiering, följ insamlingen och rapportera vad projektet ledde till.",
      steps: [
        {
          title: "Resan från idé",
          text: "Idé, projektplan med offerter, finansiering och genomförande. De två första stegen är på väg.",
          href: "/for-foreningar",
        },
        { title: "Föreningens portal", text: "Era projekt och ansökningar samlade på ett ställe.", href: "/initiativtagare" },
        { title: "Driv ett projekt", text: "Skicka uppdateringar till partners, lägg till nivåer och för projektet vidare till färdigt.", href: manageHref },
        { title: "Sök finansiering", text: "Ansökan steg för steg, med grundnivå och utbyggnadsnivåer.", href: "/initiativtagare/ansok" },
        { title: "Föreningsprofilen", text: "Den publika sidan med föreningens projekt och resultat.", href: organizationPath(KVARNBACKEN) },
      ],
    },
    {
      id: "investor",
      short: "Som investerare",
      icon: "investor",
      persona: { role: "visitor" },
      label: "Jag är investerare",
      pitch: "Affärsmodellen, spridningen och hela plattformen från både föreningens och företagets håll.",
      steps: [
        { title: "Bakom kulisserna", text: "Affärsmodell, hur varje projekt sprider Avtryck och vägen framåt.", href: "/bakom-kulisserna" },
        {
          title: "Föreningens resa",
          text: "Från idé med engagemang, via offerter och budget, till insamling. Firmor som lämnat offert bjuds in som partners.",
          href: "/for-foreningar",
        },
        {
          title: "Föreningen söker",
          text: "Så enkelt är det för en förening att söka finansiering, med grundnivå och utbyggnadsnivåer.",
          href: "/initiativtagare/ansok",
          persona: initiator,
        },
        { title: "Avtryck granskar", text: "Kvalitetskontrollen som gör att företag vågar lita på projekten.", href: "/admin", persona: { role: "admin" } },
        { title: "Företaget backar", text: "Projektsidan som föreningen delar. Här väljer företaget partnernivå.", href: mainHref, persona: company },
        {
          title: "Det företaget får",
          text: "Säljsidan mot företag: plakett, diplom, sociala medier och partnernivåer.",
          href: "/for-foretag",
          persona: company,
        },
        { title: "Värdet för företaget", text: "Översikten som får företaget att komma tillbaka och backa fler projekt.", href: "/foretag", persona: company },
        {
          title: "Materialet som sprids",
          text: "Diplom, LinkedIn-bilder och slutrapport som marknadsför Avtryck i företagens nätverk.",
          href: "/foretag/material",
          persona: company,
        },
        { title: "Föreningen rapporterar", text: "Uppdateringar och resultat som blir referenser för nästa projekt.", href: manageHref, persona: initiator },
      ],
    },
    {
      id: "admin",
      short: "Som Avtryck",
      icon: "admin",
      persona: { role: "admin" },
      label: "Jag vill se hur Avtryck granskar",
      pitch: "Översikt över alla projekt, ansökningar som väntar och projekt som riskerar att inte nå målet.",
      steps: [
        { title: "Översikt", text: "Insamlat, aktiva projekt och projekt som behöver uppmärksamhet.", href: "/admin" },
        {
          title: "Granska en ansökan",
          text: "Elva kontrollpunkter innan ett projekt får publiceras. Öppna en ansökan under Ansökningar att granska.",
          href: "/admin",
        },
      ],
    },
    {
      id: "visitor",
      short: "Bara titta runt",
      icon: "visitor",
      persona: { role: "visitor" },
      label: "Jag vill bara titta runt",
      pitch: "Se projekten, vilka som står bakom dem och vad de har gett.",
      steps: [
        { title: "Startsidan", text: "Hur Avtryck fungerar och vad som finansieras just nu.", href: "/" },
        { title: "Upptäck projekt", text: "Alla projekt som söker finansiering.", href: "/projekt" },
        { title: "Ett projekt", text: "Nivåer, budget, partners och uppdateringar.", href: mainHref },
      ],
    },
  ];
}
