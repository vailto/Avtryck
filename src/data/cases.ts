/**
 * Referenscase: hela berättelsen om ett genomfört projekt, från behovet till resultaten.
 * Allt utom citaten räknas fram ur projektets händelser, transaktioner och mätningar.
 */
import { fundingTargets, projectLedger } from "@/domain/funding";
import { currentMetricValues, measurementKindLabel } from "@/domain/impact";
import type { Dataset, MeasurementKind, ProjectEventType } from "@/domain/types";
import { organizationById, projectById, projectEvents, projectSponsors } from "./selectors";

/** De tre fall som lyfts fram på sidan Referenscase, i visningsordning. */
export const FEATURED_CASE_IDS = ["p-utegym-delsjon", "p-skatepark-angered", "p-lekplats-molndal"];

export interface Voice {
  name: string;
  role: string;
  text: string;
}

/** Fiktiva röster för de utvalda fallen: föreningen, en huvudpartner och någon som använder platsen. */
const VOICES: Record<string, { headline: string; voices: Voice[] }> = {
  "p-utegym-delsjon": {
    headline: "Från grusplan till Delsjöns mest använda träningsplats",
    voices: [
      { name: "Johan Berg", role: "Delsjöns Motionsklubb", text: "Vi hade idén i tre år. Med Avtryck hade vi pengarna på under tre månader, och vi slapp skriva en enda ansökan till en fond." },
      { name: "Karin Lund", role: "Hållbarhetschef, Nordvik Fastigheter", text: "Vi kan visa exakt vad vi har varit med och skapat, med siffror som föreningen själv rapporterar. Det är något helt annat än en logga på en tröja." },
      { name: "Bengt, 71 år", role: "Tränar vid Delsjön", text: "Jag kör ett pass varje morgon innan frukost. Förut fanns det ingenstans att göra det gratis." },
    ],
  },
  "p-skatepark-angered": {
    headline: "Ungdomarna ritade parken, företagen betalade den",
    voices: [
      { name: "Daniel Haddad", role: "Angereds Skateförening", text: "Insamlingen gick över målet, så vi fick både belysning och tak. Nu är parken full även när det regnar." },
      { name: "Karin Lund", role: "Hållbarhetschef, Nordvik Fastigheter", text: "Vi har tusentals hyresgäster i Angered. Att vara Main Partner här var det enklaste beslutet vi fattade det året." },
      { name: "Amina, 15 år", role: "Åker i parken", text: "Det är första stället i Angered som känns byggt för oss. Vi var med och bestämde hur det skulle se ut." },
    ],
  },
  "p-lekplats-molndal": {
    headline: "En lekplats där alla barn kan leka tillsammans",
    voices: [
      { name: "Emma Nilsson", role: "Mölndals Föräldranätverk", text: "Vi är föräldrar, inte projektledare. Avtryck gjorde budgeten och rapporteringen begriplig, så vi kunde lägga tiden på bygget." },
      { name: "Karin Lund", role: "Hållbarhetschef, Nordvik Fastigheter", text: "Våra medarbetare tar med sina barn hit på helgerna. Det säger mer om oss som arbetsgivare än någon annons." },
      { name: "Sofia, mamma till Elsa, 6 år", role: "Besöker lekplatsen", text: "Elsa använder rullstol. Här kan hon gunga och leka i sanden med sina kompisar, inte bara titta på." },
    ],
  },
};

type Chapter = { at: string; kind: "need" | "published" | "funding" | "goal" | "closed" | "build" | "milestone" | "completed" | "results"; title: string; text?: string };

const eventKind: Partial<Record<ProjectEventType, Chapter["kind"]>> = {
  published: "published",
  goal_reached: "goal",
  campaign_closed: "closed",
  milestone_completed: "milestone",
  completed: "completed",
  impact_reported: "results",
};

export function caseStory(d: Dataset, projectId: string) {
  const project = projectById(d, projectId);
  if (!project?.completedAt) return null;
  const organization = organizationById(d, project.organizationId)!;
  const sponsors = projectSponsors(d, projectId);
  const ledger = projectLedger(projectId, d.transactions);
  const goalOre = fundingTargets(project).goal.grossOre;
  const events = projectEvents(d, projectId);

  // Insamlingen dag för dag: utfästelser minus hävda, från första till sista dagen.
  const pledges = d.transactions
    .filter((t) => t.projectId === projectId && (t.type === "pledge" || t.type === "pledge_cancelled"))
    .sort((a, b) => a.at.localeCompare(b.at));
  const dayOf = (iso: string) => Math.round((Date.parse(iso) - Date.parse(project.campaignOpensAt)) / 86_400_000);
  const campaignDays = Math.max(1, dayOf(project.campaignClosesAt));
  let sum = 0;
  const curve = [{ day: 0, ore: 0 }];
  for (const t of pledges) {
    sum += t.type === "pledge" ? t.amountOre : -t.amountOre;
    curve.push({ day: Math.min(campaignDays, Math.max(0, dayOf(t.at))), ore: sum });
  }
  curve.push({ day: campaignDays, ore: sum });
  const goalEvent = events.find((e) => e.type === "goal_reached");
  const goalDay = goalEvent ? dayOf(goalEvent.at) : (curve.find((p) => p.ore >= goalOre)?.day ?? null);

  const chapters: Chapter[] = [
    { at: project.createdAt, kind: "need", title: "Behovet", text: project.problem },
    ...events
      .filter((e) => eventKind[e.type])
      .map((e) => ({ at: e.at, kind: eventKind[e.type]!, title: e.title, text: e.body })),
  ];
  const statusStart = events.find((e) => e.type === "status_changed" && e.title.includes("Genomförandet"));
  if (statusStart) chapters.push({ at: statusStart.at, kind: "build", title: "Bygget startar" });
  chapters.sort((a, b) => a.at.localeCompare(b.at));

  // Löfte mot resultat: det som stod i ansökan jämfört med senaste rapporterade eller uppmätta värde.
  const promise = currentMetricValues(project, d.measurements)
    .filter((m) => m.metric.key !== "lifetime")
    .map((m) => {
      const reported = m.kind === "expected" ? null : m.value;
      return {
        label: m.metric.label,
        unit: m.metric.unit,
        promised: m.metric.expectedValue,
        result: reported,
        kind: m.kind as MeasurementKind,
        kindLabel: measurementKindLabel[m.kind],
        ratio: reported === null || m.metric.expectedValue === 0 ? null : reported / m.metric.expectedValue,
      };
    });

  const curated = VOICES[projectId];
  return {
    project,
    organization,
    sponsors,
    /** Största partnern och dess nivå. */
    mainPartner: sponsors[0] ? { company: sponsors[0].company, tier: project.tiers.find((t) => t.id === sponsors[0].tierId)!.name } : null,
    committedOre: ledger.committedOre,
    payoutOre: ledger.payoutOre,
    goalOre,
    fundedRatio: goalOre > 0 ? ledger.committedOre / goalOre : 0,
    campaignDays,
    goalDay,
    curve,
    chapters,
    promise,
    headline: curated?.headline ?? project.shortDescription,
    voices: curated?.voices ?? [],
    daysToBuild: Math.round((Date.parse(project.completedAt) - Date.parse(project.campaignClosesAt)) / 86_400_000),
  };
}

export type CaseStory = NonNullable<ReturnType<typeof caseStory>>;

export function featuredCases(d: Dataset) {
  return FEATURED_CASE_IDS.map((id) => caseStory(d, id)).filter((c): c is CaseStory => c !== null);
}
