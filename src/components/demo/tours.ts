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
  /** Avsnittet som steget hör till, visas överst i guiden. */
  part?: string;
  /** Sammanfattning i sista steget: vad Avtryck är, sagt rakt ut. */
  closing?: string;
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
      pitch: "Barnen i Backa, varför Avtryck finns, och grusplanen från idé till invigning. Cirka sju minuter.",
      steps: [
        {
          title: "Därför finns Avtryck",
          part: "Backa",
          text: "Kvarnbackens IF har idén, men inte pengarna. Avtryck finns för att idéer som deras ska bli av.",
          href: "/presentation",
          persona: visitor,
          stage: "start",
          target: "problemet",
        },
        {
          title: "Kvarnbackens IF tar första steget",
          part: "Backa",
          text: "Föreningen beskriver idén. Avtryck hjälper till att ta reda på vad som behövs och vad det kostar, med riktiga offerter.",
          href: "/for-foreningar#ide",
          persona: visitor,
          stage: "start",
          target: "ide",
        },
        {
          title: "Avtryck granskar",
          part: "Backa",
          text: "Innan insamlingen öppnar går Avtryck igenom planen, här tre av elva punkter. Då vågar ett företag stötta en förening det inte känner.",
          href: reviewHref,
          persona: { role: "admin" },
          stage: "start",
          target: "granskning",
        },
        {
          title: "Nordvik går in",
          part: "Backa",
          text: "Nordvik, ett lokalt företag, hittar planen. Före beslutet ser de exakt vad de får: marknadsvärderade motprestationer, artikelserie och skylt vid planen i tio år, Impact Report och uppföljning i tre år.",
          href: mainHref,
          persona: company,
          stage: "start",
          target: "main-partner",
          targetDone: "finansiering",
          action: { key: "nordvik", label: "Låt Nordvik gå in" },
        },
        {
          title: "Bygget",
          part: "Backa",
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
          part: "Backa",
          text: "Planen är invigd. Här är ett färdigt inlägg som både Nordvik och föreningen kan dela. Plaketten finns på samma sida.",
          href: materialHref,
          persona: company,
          stage: "completed",
          target: "some",
        },
        {
          title: "Vad det blev",
          part: "Backa",
          text: "Vad förändrades för barnen och ungdomarna som bor här? Nordviks Impact Report visar svaret före och efter, Nordviks bidrag och vad som är levererat.",
          href: materialHref,
          persona: company,
          stage: "completed",
          target: "uppfoljning",
          closing: "Det är Avtryck: lokala idéer som granskas, betalas av företag i närheten och följs upp. I Backa betyder det att barnen spelar klart.",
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
