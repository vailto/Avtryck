/**
 * Gör en ansökan till ett projekt med standardmallarnas nivåer, budget och mätpunkter.
 * Projektet får granskningsstatus "submitted" och syns inte publikt förrän Avtryck godkänt det.
 */
import { applicationLevels, uniqueSlug, type ApplicationInput } from "@/domain/application";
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
  const { minimumOre, goalOre, stretchOre } = applicationLevels(a);
  const categoryId = a.categoryId as CategoryId;
  const levels: FundingLevel[] = [
    { id: `${id}-min`, kind: "minimum", name: "Grundnivå", netAmountOre: minimumOre, description: "Den minsta omfattning som går att genomföra fullt ut." },
    { id: `${id}-goal`, kind: "goal", name: "Ordinarie mål", netAmountOre: goalOre, description: "Projektet genomförs i sin planerade omfattning." },
  ];
  if (stretchOre) levels.push({ id: `${id}-x1`, kind: "stretch", name: a.stretchName.trim(), netAmountOre: stretchOre, description: a.stretchName.trim() });
  const top = stretchOre ?? goalOre;
  levels.push({
    id: `${id}-max`,
    kind: "max",
    name: "Underhållsreserv",
    netAmountOre: kr(Math.round((top / 100) * 1.08 / 10_000) * 10_000),
    description: "Taket för insamlingen. Överskjutande del går till underhåll av anläggningen.",
  });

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
    fundingModel: stretchOre ? "scalable" : "all_or_nothing",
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
  minimumKr: 520_000,
  goalKr: 640_000,
  stretchName: "Tak över halva banan",
  stretchKr: 180_000,
  campaignWeeks: 8,
  underfundingPolicy: "refund",
  maintenancePlan: "Föreningens anläggningsgrupp sköter banan. Skolan ansvarar för snöröjning enligt avtal.",
  landownerApproved: true,
};
