/**
 * Bygger hela demons datamängd ur katalog och projektdefinitioner.
 * Deterministiskt: samma frö ger alltid exakt samma data.
 * Alla belopp och statusar tas fram via domänlogiken, så att demodatan följer samma regler som appen.
 */
import { closeCampaign, createSponsorship, fundingSnapshot } from "@/domain/funding";
import { grossFromNet, kr, type Ore } from "@/domain/money";
import type {
  Company,
  Dataset,
  FundingLevel,
  ImpactMeasurement,
  Milestone,
  Project,
  ProjectEvent,
  Review,
  Sponsorship,
  SponsorshipTier,
  Transaction,
} from "@/domain/types";
import { categories, companies, CURATED_COMPANY_IDS, DEMO_TODAY, MAIN_PROJECT_ID, organizations } from "./catalog";
import { projectDefs, type ProjectDef } from "./projects";
import { standardBudget, standardMetrics, standardTiers, tierBenefits } from "./templates";

export const SEED = 20_261_208;

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

const minDate = (a: string, b: string) => (a < b ? a : b);

function buildLevels(def: ProjectDef): FundingLevel[] {
  return [
    {
      id: `${def.id}-goal`,
      kind: "goal",
      name: "Grundnivå",
      netAmountOre: kr(def.netKr),
      description: def.baseDescription ?? "Projektet genomförs i sin planerade omfattning.",
    },
    ...(def.levels ?? []).map(
      (l, i): FundingLevel => ({ id: `${def.id}-n${i + 1}`, kind: "stretch", name: l.name, netAmountOre: kr(l.totalKr), description: l.description }),
    ),
  ];
}

/** Main Partner på Backaplanen: motprestationer som går att se före beslutet och följa upp efteråt. */
const mainPartnerBenefits = [
  "Artikelserie från byggstart till invigning",
  "Inlägg där Avtryck taggar er vid varje milstolpe",
  "Skylt vid planen i tre år",
  "Bilder och texter för er egen marknadsföring",
  "Uppföljningsreportage efter tre år",
];

function mainProjectTiers(): SponsorshipTier[] {
  const t = (
    tone: SponsorshipTier["tone"],
    name: string,
    amountKr: number,
    maxSlots: number | null,
    exposure: SponsorshipTier["exposure"],
    description: string,
  ): SponsorshipTier => ({
    id: `${MAIN_PROJECT_ID}-${tone}`,
    name,
    amountOre: kr(amountKr),
    description,
    benefits: tone === "main" ? mainPartnerBenefits : tierBenefits[tone],
    maxSlots,
    exposure,
    tone,
  });
  return [
    t("main", "Main Partner", 400_000, 1, 5, "Huvudpartner för planen, med eget kommunikationspaket och film."),
    t("platinum", "Platinum Partner", 150_000, 2, 4, "Framträdande partner med utökat marknadsföringspaket."),
    t("gold", "Gold Partner", 75_000, 4, 3, "Fysiskt diplom, projektfilm och företagsanpassade bilder."),
    t("silver", "Silver Partner", 30_000, 8, 2, "Logotyp på plaketten och färdigt SoMe-paket."),
    t("bronze", "Bronze Partner", 10_000, null, 1, "Digitalt diplom och namn på projektsidan."),
  ];
}

function milestonesFor(def: ProjectDef, startDate: string): Milestone[] {
  const titles = ["Projektering och tillstånd klara", "Markarbete och förberedelser", "Byggnation och installation", "Invigning"];
  return titles.map((title, i) => ({
    id: `${def.id}-ms${i + 1}`,
    title,
    plannedDate: addDays(startDate, 20 + i * 35),
  }));
}

export function generateDataset(): Dataset {
  const rand = mulberry32(SEED);
  const counters = new Map<string, number>();
  const newId = (prefix: string) => {
    const n = (counters.get(prefix) ?? 0) + 1;
    counters.set(prefix, n);
    return `${prefix}-${String(n).padStart(4, "0")}`;
  };

  const projects: Project[] = [];
  let sponsorships: Sponsorship[] = [];
  let transactions: Transaction[] = [];
  let events: ProjectEvent[] = [];
  const measurements: ImpactMeasurement[] = [];
  const reviews: Review[] = [];

  const companyById = new Map(companies.map((c) => [c.id, c]));

  for (const def of projectDefs) {
    const goalGross = grossFromNet(kr(def.netKr));
    const sc = def.scenario;
    const isApproved = !["submitted", "changes_requested"].includes(sc.kind);
    const project: Project = {
      id: def.id,
      slug: def.slug,
      name: def.name,
      shortDescription: def.shortDescription,
      description: def.description,
      problem: def.problem,
      beneficiaries: def.beneficiaries,
      categoryId: def.categoryId,
      location: def.location,
      organizationId: def.organizationId,
      projectLead: def.projectLead,
      image: def.image,
      gallery: def.gallery,
      beforeAfter: def.beforeAfter,
      reviewStatus: sc.kind === "submitted" ? "submitted" : sc.kind === "changes_requested" ? "changes_requested" : "approved",
      executionStatus: "not_started",
      surplusPlan: def.surplusPlan,
      campaignOpensAt: def.opensAt,
      campaignClosesAt: def.closesAt,
      fundingLevels: buildLevels(def),
      tiers: def.id === MAIN_PROJECT_ID ? mainProjectTiers() : standardTiers(def.id, goalGross),
      budget: def.budget
        ? def.budget.map((b, i) => ({ id: `${def.id}-b${i + 1}`, label: b.label, amountOre: kr(b.kr) }))
        : standardBudget(def.id, def.categoryId, kr(def.netKr)),
      impactMetrics: def.metrics
        ? def.metrics.map((m, i) => ({ id: `${def.id}-m${i + 1}`, ...m, aggregatable: true }))
        : standardMetrics(def.id, def.categoryId, kr(def.netKr)),
      smallInitiative: def.smallInitiative,
      milestones: [],
      underfundingPolicy: def.underfundingPolicy ?? "refund",
      // Ansökningar under granskning är inskickade nyligen, aldrig efter demodatumet.
      createdAt: isApproved ? addDays(def.opensAt, -45) : minDate(addDays(def.opensAt, -45), addDays(DEMO_TODAY, sc.kind === "submitted" ? -4 : -18)),
    };

    reviews.push(reviewFor(project, sc.kind));
    if (!isApproved) {
      projects.push(project);
      continue;
    }

    events.push({ id: newId("ev"), projectId: project.id, type: "published", at: def.opensAt, title: "Projektet publicerades på Avtryck" });

    // --- Hur mycket ska samlas in?
    let targetOre: Ore = 0;
    if (sc.kind === "open" || sc.kind === "unfunded") targetOre = Math.round(goalGross * sc.ratio);
    else if (sc.kind === "completed" && sc.overfund) targetOre = Math.round(goalGross * sc.overfund);
    else if (sc.kind === "completed" || sc.kind === "in_progress" || sc.kind === "planning") targetOre = Math.round(goalGross * (1 + rand() * 0.03));

    // --- Sponsringar: först förankrade företag, sedan slumpade utifrån region och fokus.
    const lastDate = minDate(addDays(def.closesAt, -3), addDays(DEMO_TODAY, -1));
    const span = Math.max(1, (Date.parse(lastDate) - Date.parse(def.opensAt)) / 86_400_000);
    const planned: { companyId: string; tierId: string }[] = [];
    const usedCompanies = new Set<string>(def.exclude ?? []);
    const slotsLeft = new Map(project.tiers.map((t) => [t.id, t.maxSlots ?? Infinity]));
    let plannedOre = 0;
    const tierByTone = (tone: SponsorshipTier["tone"]) => project.tiers.find((t) => t.tone === tone)!;

    for (const a of def.anchors ?? []) {
      const tier = tierByTone(a.tone);
      planned.push({ companyId: a.companyId, tierId: tier.id });
      usedCompanies.add(a.companyId);
      slotsLeft.set(tier.id, slotsLeft.get(tier.id)! - 1);
      plannedOre += tier.amountOre;
    }

    const bronze = tierByTone("bronze");
    const sortedTiers = [...project.tiers].sort((a, b) => b.amountOre - a.amountOre);
    let guard = 0;
    while (targetOre - plannedOre >= bronze.amountOre && guard++ < 80) {
      const remaining = targetOre - plannedOre;
      const fitting = sortedTiers.filter((t) => slotsLeft.get(t.id)! > 0 && t.amountOre <= remaining && !(def.id === MAIN_PROJECT_ID && t.tone === "main"));
      if (fitting.length === 0) break;
      let idx = 0;
      while (idx < fitting.length - 1 && rand() < 0.2) idx++;
      const tier = fitting[idx];
      const company = pickCompany(rand, project, usedCompanies);
      if (!company) break;
      planned.push({ companyId: company.id, tierId: tier.id });
      usedCompanies.add(company.id);
      slotsLeft.set(tier.id, slotsLeft.get(tier.id)! - 1);
      plannedOre += tier.amountOre;
    }

    // Finansierade projekt måste nå hela målet: fyll på med Bronze-sponsorer.
    const mustReach = sc.kind === "completed" || sc.kind === "in_progress" || sc.kind === "planning";
    while (mustReach && plannedOre < targetOre) {
      const company = pickCompany(rand, project, usedCompanies);
      if (!company) break;
      planned.push({ companyId: company.id, tierId: bronze.id });
      usedCompanies.add(company.id);
      plannedOre += bronze.amountOre;
    }

    // Datum i stigande ordning över insamlingsperioden.
    const offsets = planned.map(() => Math.floor(rand() * span)).sort((a, b) => a - b);
    planned.forEach((p, i) => {
      const date = addDays(def.opensAt, i < (def.anchors?.length ?? 0) ? Math.min(offsets[i], 10 + i * 5) : offsets[i]);
      const company = companyById.get(p.companyId)!;
      const out = createSponsorship({
        project,
        tierId: p.tierId,
        companyId: p.companyId,
        companyName: company.name,
        sponsorships,
        transactions,
        now: date,
        newId,
      });
      sponsorships = [...sponsorships, ...out.sponsorships];
      transactions = [...transactions, ...out.transactions];
      events = [...events, ...out.events];
      // I en underfinansierad insamling har en del företag redan betalat.
      if (sc.kind === "unfunded" && i % 2 === 0) {
        const s = out.sponsorships[0];
        const payDate = addDays(date, 14);
        transactions.push(
          { id: newId("tx"), type: "invoice", projectId: project.id, companyId: s.companyId, sponsorshipId: s.id, amountOre: s.amountOre, at: date },
          { id: newId("tx"), type: "payment", projectId: project.id, companyId: s.companyId, sponsorshipId: s.id, amountOre: s.amountOre, at: payDate },
        );
      }
    });

    // --- Stäng avslutade insamlingar.
    if (def.closesAt < DEMO_TODAY) {
      const out = closeCampaign({ project, sponsorships, transactions, now: def.closesAt, newId });
      transactions = [...transactions, ...out.transactions];
      events = [...events, ...out.events];
    }

    // --- Genomförande.
    const startPlanning = addDays(def.closesAt, 10);
    const statusEvent = (at: string, title: string): ProjectEvent => ({ id: newId("ev"), projectId: project.id, type: "status_changed", at, title });
    if (sc.kind === "planning" || sc.kind === "in_progress" || sc.kind === "completed") {
      project.milestones = milestonesFor(def, startPlanning);
      project.executionStatus = "planning";
      events.push(statusEvent(startPlanning, "Planeringen har startat"));
    }
    if (sc.kind === "in_progress" || sc.kind === "completed") {
      const start = addDays(startPlanning, 30);
      project.executionStatus = "in_progress";
      events.push(statusEvent(start, "Genomförandet har startat"));
      const until = sc.kind === "completed" ? sc.completedAt : DEMO_TODAY;
      for (const [i, ms] of project.milestones.entries()) {
        if (ms.plannedDate <= until) {
          const done = addDays(ms.plannedDate, Math.floor(rand() * 6));
          // Ett projekt under genomförande är inte invigt: sista delmålet ligger kvar och flyttas fram.
          if (sc.kind === "in_progress" && i === project.milestones.length - 1) {
            ms.plannedDate = addDays(DEMO_TODAY, 21);
            continue;
          }
          ms.completedDate = done > until ? until : done;
          events.push({ id: newId("ev"), projectId: project.id, type: "milestone_completed", at: ms.completedDate, title: ms.title });
        }
      }
      events.push({
        id: newId("ev"),
        projectId: project.id,
        type: "update",
        at: addDays(start, 21),
        title: "Arbetet är i full gång",
        body: `${def.projectLead}: Tack alla sponsorer och volontärer. Vi ligger i fas med tidsplanen och delar bilder härnäst.`,
      });
    }
    if (sc.kind === "completed") {
      project.executionStatus = "completed";
      project.completedAt = sc.completedAt;
      events.push({ id: newId("ev"), projectId: project.id, type: "completed", at: sc.completedAt, title: "Projektet är färdigställt och invigt" });
      const reportAt = addDays(sc.completedAt, 30);
      for (const metric of project.impactMetrics) {
        if (metric.key === "lifetime") continue;
        measurements.push({
          id: newId("im"),
          projectId: project.id,
          metricId: metric.id,
          kind: "reported",
          value: Math.round(metric.expectedValue * (0.9 + rand() * 0.35)),
          at: reportAt,
        });
      }
      events.push({ id: newId("ev"), projectId: project.id, type: "impact_reported", at: reportAt, title: "Första resultaten rapporterades" });
      if (reportAt < DEMO_TODAY) {
        project.executionStatus = "final_report_approved";
        events.push({ id: newId("ev"), projectId: project.id, type: "final_report_published", at: reportAt, title: "Slutrapporten publicerades" });
      }
      const measuredAt = addDays(sc.completedAt, 180);
      if (measuredAt < DEMO_TODAY) {
        project.executionStatus = "follow_up";
        for (const metric of project.impactMetrics.filter((m) => m.key === "visits_month" || m.key === "participants")) {
          measurements.push({
            id: newId("im"),
            projectId: project.id,
            metricId: metric.id,
            kind: "measured",
            value: Math.round(metric.expectedValue * (1 + rand() * 0.3)),
            at: measuredAt,
            note: "Räknat med besöksräknare och närvarolistor.",
          });
        }
        events.push({ id: newId("ev"), projectId: project.id, type: "impact_reported", at: measuredAt, title: "Första uppföljningen genomfördes" });
      }
    }
    if (sc.kind === "unfunded") project.executionStatus = "cancelled";

    if (def.id === MAIN_PROJECT_ID) {
      events.push(
        {
          id: newId("ev"),
          projectId: project.id,
          type: "update",
          at: "2026-11-04",
          title: "Markundersökningen är klar",
          body: "Marken håller för konstgräs utan extra dränering, vilket sparar cirka 80 000 kr i oförutsedda kostnader.",
        },
        {
          id: newId("ev"),
          projectId: project.id,
          type: "update",
          at: "2026-11-26",
          title: "Bygglovet är beviljat",
          body: "Göteborgs Stad har godkänt bygglovet. Vi kan börja bygga så snart finansieringen är klar.",
        },
      );
    }

    projects.push(project);
  }

  events.sort((a, b) => a.at.localeCompare(b.at) || a.id.localeCompare(b.id));
  return {
    categories,
    organizations,
    companies,
    projects,
    sponsorships,
    transactions,
    events,
    measurements,
    reviews,
  };
}

/** Län som ligger nära varandra. Används när länets egna företag inte räcker till ett projekt. */
const NEAR_REGIONS: Record<string, string[]> = {
  "Västra Götaland": ["Halland"],
  Halland: ["Västra Götaland", "Skåne"],
  Skåne: ["Halland"],
  Stockholm: ["Uppsala"],
  Uppsala: ["Stockholm"],
  Östergötland: ["Jönköping", "Örebro"],
  Jönköping: ["Östergötland", "Västra Götaland"],
  Örebro: ["Östergötland", "Stockholm"],
  Västerbotten: [],
};

function pickCompany(rand: () => number, project: Project, used: Set<string>): Company | undefined {
  // Demoföretagen har en kurerad historik och slumpas aldrig in.
  const candidates = companies.filter((c) => !used.has(c.id) && !CURATED_COMPANY_IDS.includes(c.id));
  if (candidates.length === 0) return undefined;
  // Lokala projekt backas av lokala företag. Grannlän tas med när länets egna företag inte räcker,
  // och företag långt bort bara om inga andra finns kvar.
  const local = (c: Company) => c.regions.includes(project.location.region);
  const near = (c: Company) => c.regions.some((r) => (NEAR_REGIONS[project.location.region] ?? []).includes(r));
  const pool = candidates.filter(local).length > 0 ? candidates.filter(local) : candidates.filter(near).length > 0 ? candidates.filter(near) : candidates;
  const weights = pool.map((c) => 1 + (c.focusCategories.includes(project.categoryId) ? 2 : 0));
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rand() * total;
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i];
    if (r <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

function reviewFor(project: Project, kind: ProjectDef["scenario"]["kind"]): Review {
  const all = [
    "identified_owner",
    "project_lead",
    "budget_reasonable",
    "impact_described",
    "feasible",
    "permits",
    "landowner",
    "funding_levels",
    "maintenance_plan",
    "follow_up_plan",
    "benefits_deliverable",
  ] as const;
  if (kind === "submitted") return { projectId: project.id, checks: {} };
  if (kind === "changes_requested") {
    return {
      projectId: project.id,
      checks: Object.fromEntries(all.map((c) => [c, c === "landowner" || c === "maintenance_plan" ? "needs_info" : "ok"])),
      comment: "Skicka med markägarens skriftliga godkännande och en plan för vem som sköter bryggan vintertid.",
      reviewedAt: "2026-12-01",
    };
  }
  return {
    projectId: project.id,
    checks: Object.fromEntries(all.map((c) => [c, "ok"])),
    reviewedAt: addDays(project.campaignOpensAt, -7),
  };
}

/** Bekvämlighetsfunktion för kontroller och tester. */
export function snapshotOf(dataset: Dataset, projectId: string, now = DEMO_TODAY) {
  const p = dataset.projects.find((x) => x.id === projectId)!;
  return fundingSnapshot(p, dataset.transactions, now);
}
