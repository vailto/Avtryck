/**
 * Gör en ansökan till ett projekt med standardmallarnas nivåer, budget och mätpunkter.
 * Projektet får granskningsstatus "submitted" och syns inte publikt förrän Avtryck godkänt det.
 */
import { uniqueSlug, type ApplicationInput } from "@/domain/application";
import { addDays } from "@/domain/execution";
import { grossFromNet, kr } from "@/domain/money";
import type { CategoryId, Dataset, FundingLevel, Project, ProjectImage } from "@/domain/types";
import { standardBudget, standardMetrics, standardTiers } from "./seed/templates";

const toneByCategory: Record<CategoryId, ProjectImage["tone"]> = {
  idrott: "grass",
  lek: "sand",
  natur: "forest",
  gemenskap: "stone",
  utbildning: "stone",
  halsa: "water",
  miljo: "forest",
};

/** Region och ungefärlig position hämtas från andra projekt i samma kommun. */
function locate(d: Dataset, municipality: string) {
  const same = d.projects.find((p) => p.location.municipality.toLowerCase() === municipality.trim().toLowerCase());
  return same ? { region: same.location.region, lat: same.location.lat, lng: same.location.lng } : { region: "Övriga Sverige", lat: 59.33, lng: 18.07 };
}

export function projectFromApplication(args: {
  dataset: Dataset;
  input: ApplicationInput;
  organizationId: string;
  now: string;
  newId: (prefix: string) => string;
}): Project {
  const { dataset: d, input: a, organizationId, now, newId } = args;
  const id = newId("p");
  const goalOre = kr(a.goalKr);
  const categoryId = a.categoryId as CategoryId;
  const levels: FundingLevel[] = [
    { id: `${id}-goal`, kind: "goal", name: "Grundnivå", netAmountOre: goalOre, description: a.baseDescription.trim() },
    ...a.levels.map((l, i): FundingLevel => ({ id: `${id}-n${i + 1}`, kind: "stretch", name: l.name.trim(), netAmountOre: kr(l.totalKr), description: l.description.trim() || l.name.trim() })),
  ];

  return {
    id,
    slug: uniqueSlug(a.name, d.projects.map((p) => p.slug)),
    name: a.name.trim(),
    shortDescription: a.shortDescription.trim(),
    description: `${a.description.trim()}\n\nSkötsel och underhåll: ${a.maintenancePlan.trim()}`,
    problem: a.problem.trim(),
    beneficiaries: a.beneficiaries.trim(),
    categoryId,
    location: { municipality: a.municipality.trim(), area: a.area.trim(), ...locate(d, a.municipality) },
    organizationId,
    projectLead: a.projectLead.trim(),
    image: { alt: a.name.trim(), tone: toneByCategory[categoryId] },
    reviewStatus: "submitted",
    executionStatus: "not_started",
    surplusPlan: a.surplusPlan.trim() || undefined,
    // Preliminära datum; insamlingen startar den dag Avtryck godkänner projektet.
    campaignOpensAt: now,
    campaignClosesAt: addDays(now, a.campaignWeeks * 7),
    fundingLevels: levels,
    tiers: standardTiers(id, grossFromNet(goalOre)),
    budget: standardBudget(id, categoryId, goalOre),
    impactMetrics: standardMetrics(id, categoryId, goalOre),
    milestones: [],
    underfundingPolicy: a.underfundingPolicy,
    createdAt: now,
  };
}

/** Exempelansökan så att flödet kan visas utan att skriva allt för hand. */
export const exampleApplication: ApplicationInput = {
  name: "Padelbana och spontanyta vid Kvarnbacksskolan",
  shortDescription: "En utomhusbana för padel och spontanidrott som är öppen för alla, året runt.",
  description:
    "Vi bygger en utomhusbana för padel med belysning, och en angränsande asfaltsyta för basket och streetfotboll. Banan bokas gratis via föreningen och står öppen för spontanspel kvällar och helger.",
  problem:
    "Närmaste padelbana ligger fyra kilometer bort och kostar pengar per timme. Ungdomar i området saknar en plats att träffas på kvällarna.",
  beneficiaries: "Ungdomar 12–19 år i Backa, skolans elever dagtid och föreningens seniorer.",
  categoryId: "idrott",
  municipality: "Göteborg",
  area: "Backa, Hisingen",
  projectLead: "Sara Lindqvist",
  goalKr: 450_000,
  baseDescription: "En padelbana utomhus med belysning.",
  levels: [
    { name: "Spontanyta", totalKr: 640_000, description: "Asfaltsyta för basket och streetfotboll bredvid banan." },
    { name: "Tak över banan", totalKr: 820_000, description: "Tak över halva banan så att den kan användas även när det regnar." },
  ],
  surplusPlan: "Pengar över den högsta nivån går till underhållsfonden.",
  campaignWeeks: 8,
  underfundingPolicy: "refund",
  maintenancePlan: "Föreningens anläggningsgrupp sköter banan. Skolan ansvarar för snöröjning enligt avtal.",
  landownerApproved: true,
};
