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
      label: "Följ ett projekt från mål till resultat",
      pitch: "Följ grusplanen i Backa från idé till konstgräs, och se vad som förändrades för barnen som bor där. Cirka sju minuter.",
      steps: [
        {
          title: "Målet",
          text: "Barn i Backa ska kunna gå ner med en boll och spela, utan bokning. Kvarnbackens IF och de boende vill lägga konstgräs på grusplanen.",
          href: "/for-foreningar#ide",
          persona: visitor,
          stage: "start",
          target: "ide",
        },
        {
          title: "Planen tar form",
          text: "Föreningen gör budgeten av offerterna och svarar på hur grusplanen används i dag. Svaret blir utgångsläget. Firmorna som lämnat offert bjuds in som partner.",
          href: "/for-foreningar#plan",
          persona: visitor,
          stage: "start",
          target: "nulage",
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
          text: "Vad förändrades för barnen och ungdomarna som bor här? Nordviks rapport visar svaret före och efter, Nordviks bidrag och motprestationerna.",
          href: materialHref,
          persona: company,
          stage: "completed",
          target: "uppfoljning",
          endLinks: [
            { label: "Nordviks andra projekt", href: companyPath(MAIN_COMPANY_ID), persona: visitor },
            { label: "Starta ett liknande initiativ", href: "/initiativtagare/ansok", persona: initiator },
            { label: "Så tjänar Avtryck pengar", href: "/bakom-kulisserna", persona: visitor },
          ],
        },
      ],
    },
  ];
}
