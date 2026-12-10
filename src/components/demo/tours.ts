import { MAIN_COMPANY_ID, MAIN_PROJECT_ID } from "@/data/seed/catalog";
import { companyPath } from "@/data/selectors";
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

/** Guidens rundtur: en kedja som följer huvudprojektet från mål till resultat. */
export function tours(d: Dataset): Tour[] {
  const main = d.projects.find((p) => p.id === MAIN_PROJECT_ID);
  const mainHref = main ? `/projekt/${main.slug}` : "/projekt";
  const manageHref = main ? `/initiativtagare/${main.slug}` : "/initiativtagare";
  const company: Persona = { role: "company", companyId: MAIN_COMPANY_ID };
  const initiator: Persona = { role: "initiator", organizationId: KVARNBACKEN };
  const visitor: Persona = { role: "visitor" };
  const reviewHref = main ? `/admin/granska/${main.slug}` : "/admin";
  const materialHref = main ? `/foretag/material/${main.slug}` : "/foretag/material";
  return [
    {
      id: "pitch",
      short: "Hela kedjan",
      icon: "pitch",
      persona: visitor,
      label: "Vad Avtryck är, och ett projekt från mål till resultat",
      pitch: "Vad Avtryck är och varför det behövs. Sedan grusplanen i Backa från idé till konstgräs. Cirka sju minuter.",
      steps: [
        {
          title: "Avtryck",
          text: "En marknadsplats där lokala företag finansierar konkreta projekt nära dem. Föreningen får pengarna, företaget något att visa upp.",
          href: "/",
          persona: visitor,
          stage: "start",
          target: "lofte",
        },
        {
          title: "Varför det behövs",
          text: "I dag byggs varje sponsoravtal från grunden. Det kostar föreningen tid och ger företaget för lite tillbaka. Nu följer vi ett exempel.",
          href: "/",
          persona: visitor,
          stage: "start",
          target: "varfor",
        },
        {
          title: "Exemplet i Backa",
          text: "Kvarnbackens IF och de boende vill lägga konstgräs på grusplanen. Avtryck hjälper till med budget, utgångsläge och att bjuda in firmorna.",
          href: "/for-foreningar#ide",
          persona: visitor,
          stage: "start",
          target: "ide",
        },
        {
          title: "Avtryck granskar",
          text: "Avtryck kontrollerar elva punkter innan insamlingen öppnar, här tre av dem för Kvarnbackens plan. Därför vågar ett företag lägga pengar på en förening det inte känner.",
          href: reviewHref,
          persona: { role: "admin" },
          stage: "start",
          target: "granskning",
        },
        {
          title: "Nordvik går in",
          text: "Före beslutet ser Nordvik vad Main Partner ger: artikelserie, taggade inlägg och skylt vid planen. Grundnivån är allt eller inget.",
          href: mainHref,
          persona: company,
          stage: "start",
          target: "main-partner",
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
          text: "Vad förändrades för barnen och ungdomarna som bor här? Nordviks rapport visar svaret före och efter, Nordviks bidrag och motprestationerna.",
          href: materialHref,
          persona: company,
          stage: "completed",
          target: "uppfoljning",
          endLinks: [
            { label: "Nordviks andra projekt", href: companyPath(MAIN_COMPANY_ID), persona: visitor },
            { label: "Starta ett liknande initiativ", href: "/initiativtagare/ansok", persona: initiator },
            { label: "Affärsmodell för investerare", href: "/bakom-kulisserna", persona: visitor },
          ],
        },
      ],
    },
  ];
}
