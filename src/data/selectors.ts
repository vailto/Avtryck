/**
 * Läsfunktioner mot datamängden. Sidor och komponenter hämtar data härifrån,
 * aldrig direkt ur arrayerna, så att ett riktigt datalager kan bytas in senare.
 */
import { activeSponsorships, feeIfClosedNow, fundingSnapshot, fundingTargets, projectLedger, type FundingSnapshot } from "@/domain/funding";
import { companyShare, companyTotals, currentMetricValues, measurementKindLabel } from "@/domain/impact";
import { formatNumber, metricPhrase } from "@/lib/format";
import { backaFollowUp } from "./journey";
import type { Company, Dataset, Organization, Project, Sponsorship } from "@/domain/types";
import { platformFee } from "@/domain/money";
import { MAIN_COMPANY_ID, MAIN_PROJECT_ID } from "./seed/catalog";
import { deliverablesFor, deliverableTitle, type Deliverable } from "./offer";
import { countDeliveries, deliveryState, type DeliveryState } from "@/domain/deliveries";

export function projectById(d: Dataset, id: string): Project | undefined {
  return d.projects.find((p) => p.id === id);
}

export function projectBySlug(d: Dataset, slug: string): Project | undefined {
  return d.projects.find((p) => p.slug === slug);
}

export function companyById(d: Dataset, id: string): Company | undefined {
  return d.companies.find((c) => c.id === id);
}

export function organizationById(d: Dataset, id: string): Organization | undefined {
  return d.organizations.find((o) => o.id === id);
}

export function categoryName(d: Dataset, id: Project["categoryId"]): string {
  return d.categories.find((c) => c.id === id)?.name ?? id;
}

export interface ProjectSummary {
  project: Project;
  organization: Organization | undefined;
  funding: FundingSnapshot;
  sponsorCount: number;
}

export function projectSummary(d: Dataset, project: Project, now: string): ProjectSummary {
  return {
    project,
    organization: organizationById(d, project.organizationId),
    funding: fundingSnapshot(project, d.transactions, now),
    sponsorCount: projectSponsors(d, project.id).length,
  };
}

export function publishedProjects(d: Dataset): Project[] {
  return d.projects.filter((p) => p.reviewStatus === "approved");
}

export function projectSponsors(d: Dataset, projectId: string): (Sponsorship & { company: Company })[] {
  return activeSponsorships(d.sponsorships, d.transactions)
    .filter((s) => s.projectId === projectId)
    .map((s) => ({ ...s, company: companyById(d, s.companyId)! }))
    .sort((a, b) => b.amountOre - a.amountOre || a.createdAt.localeCompare(b.createdAt));
}

export function projectEvents(d: Dataset, projectId: string) {
  return d.events.filter((e) => e.projectId === projectId);
}

export function companyOverview(d: Dataset, companyId: string) {
  const totals = companyTotals(companyId, d.sponsorships, d.transactions);
  const sponsorships = activeSponsorships(d.sponsorships, d.transactions).filter((s) => s.companyId === companyId);
  const projects = sponsorships.map((s) => projectById(d, s.projectId)!);
  return {
    ...totals,
    sponsorships,
    /** Genomförda projekt med företagets bidrag och vad projektet som helhet har åstadkommit. */
    results: companyProjectResults(d, companyId, projects),
  };
}

export interface ProjectResult {
  project: Project;
  organizationName: string;
  tierName: string;
  /** Företagets eget bidrag. */
  amountOre: number;
  /** Företagets andel av projektets finansiering, 0–1. */
  share: number;
  /** Hela projektets finansiering och antal företag. */
  totalOre: number;
  partners: number;
  /** Vad projektet som helhet har åstadkommit. Aldrig fördelat per sponsor. */
  results: { value: string; label: string }[];
  /** Underlaget, t.ex. "Rapporterad av föreningen". */
  basis: string;
}

/**
 * Genomförda projekt som företaget backat, nyast först. Resultaten gäller hela projektet, som alla partners
 * finansierat tillsammans; företaget visas med sitt bidrag i kronor och sin andel av finansieringen.
 */
export function companyProjectResults(d: Dataset, companyId: string, projects?: Project[]): ProjectResult[] {
  const own = activeSponsorships(d.sponsorships, d.transactions).filter((s) => s.companyId === companyId);
  const list = projects ?? own.map((s) => projectById(d, s.projectId)!);
  const seen = new Set<string>();
  return list
    .filter((p) => p.completedAt && !seen.has(p.id) && seen.add(p.id))
    .sort((a, b) => b.completedAt!.localeCompare(a.completedAt!))
    .map((project) => {
      const mine = own.filter((s) => s.projectId === project.id);
      const ledger = projectLedger(project.id, d.transactions);
      const reported = currentMetricValues(project, d.measurements).filter((m) => m.metric.aggregatable && m.kind !== "expected");
      const results = reported.slice(0, 2).map((m) => ({ value: formatNumber(m.value), label: metricPhrase(m.metric.unit, m.metric.label) }));
      if (project.id === MAIN_PROJECT_ID) {
        const u = backaFollowUp.usage.estimated;
        results.splice(1, 0, { value: u.figure, label: `${u.unit}, uppskattat` });
      }
      return {
        project,
        organizationName: organizationById(d, project.organizationId)?.name ?? "",
        tierName: project.tiers.find((t) => t.id === mine[0]?.tierId)?.name ?? "",
        amountOre: mine.reduce((sum, s) => sum + s.amountOre, 0),
        share: companyShare(project.id, companyId, d.sponsorships, d.transactions),
        totalOre: ledger.committedOre,
        partners: new Set(activeSponsorships(d.sponsorships, d.transactions).filter((s) => s.projectId === project.id).map((s) => s.companyId)).size,
        results: results.slice(0, 3),
        basis: reported[0] ? `${measurementKindLabel[reported[0].kind]} av föreningen` : "Resultaten rapporteras efter invigningen",
      };
    });
}

/** Sammanställd statistik för hela plattformen, framräknad ur datan. */
export function platformStats(d: Dataset, now: string) {
  const published = publishedProjects(d);
  const snapshots = published.map((p) => ({ p, s: fundingSnapshot(p, d.transactions, now) }));
  const funded = snapshots.filter(({ p, s }) => s.status === "closed_funded" || (s.levelsReached.some((l) => l.kind === "goal") && p.executionStatus !== "cancelled"));
  const completed = published.filter((p) => p.completedAt);
  const backers = new Set(activeSponsorships(d.sponsorships, d.transactions).map((s) => s.companyId));
  const municipalities = new Set(published.map((p) => p.location.municipality));
  const committedOre = snapshots.reduce((sum, { s }) => sum + s.committedOre, 0);
  return {
    fundedProjects: funded.length,
    completedProjects: completed.length,
    backingCompanies: backers.size,
    municipalities: municipalities.size,
    committedOre,
  };
}

/** Enkel regelbaserad matchning: region väger tyngst, sedan företagets fokusområden. */
export function matchScore(company: Company, project: Project): number {
  return (company.regions.includes(project.location.region) ? 2 : 0) + (company.focusCategories.includes(project.categoryId) ? 1 : 0);
}

export function regions(d: Dataset): string[] {
  return [...new Set(publishedProjects(d).map((p) => p.location.region))].sort((a, b) => a.localeCompare(b, "sv"));
}

/** Allt företagets dashboard behöver, framräknat ur sponsringar och transaktioner. */
export function companyDashboard(d: Dataset, companyId: string, now: string) {
  const company = companyById(d, companyId)!;
  const overview = companyOverview(d, companyId);
  const year = now.slice(0, 4);
  const rows = overview.sponsorships
    .map((s) => {
      const project = projectById(d, s.projectId)!;
      return {
        sponsorship: s,
        project,
        tier: project.tiers.find((t) => t.id === s.tierId)!,
        funding: fundingSnapshot(project, d.transactions, now),
      };
    })
    .map((r) => {
      const deliveries = projectDeliveries(r.project, r.tier.tone, r.funding, now);
      return { ...r, deliveries, deliveryCounts: countDeliveries(deliveries.map((x) => x.state)) };
    })
    .sort((a, b) => b.sponsorship.createdAt.localeCompare(a.sponsorship.createdAt));
  const thisYearOre = rows.filter((r) => r.sponsorship.createdAt.startsWith(year)).reduce((s, r) => s + r.sponsorship.amountOre, 0);
  const completed = rows.filter((r) => r.project.completedAt).length;
  const ongoing = rows.filter((r) => !r.project.completedAt && r.project.executionStatus !== "cancelled").length;
  const projectIds = new Set(rows.map((r) => r.project.id));
  const updates = d.events
    .filter((e) => projectIds.has(e.projectId) && ["update", "completed", "goal_reached", "stretch_reached", "final_report_published", "impact_reported", "milestone_completed"].includes(e.type))
    .slice()
    .reverse()
    .slice(0, 8)
    .map((e) => ({ event: e, project: projectById(d, e.projectId)! }));
  const areas = new Set(rows.map((r) => r.project.location.municipality));
  return {
    company,
    rows,
    totalOre: overview.committedOre,
    thisYearOre,
    year,
    budgetLeftOre: Math.max(0, company.annualBudgetOre - thisYearOre),
    projectCount: overview.projectCount,
    completed,
    ongoing,
    municipalities: areas.size,
    results: overview.results,
    updates,
    deliveries: countDeliveries(rows.filter((r) => r.project.executionStatus !== "cancelled").flatMap((r) => r.deliveries.map((x) => x.state))),
  };
}

export interface ProjectDelivery {
  deliverable: Deliverable;
  title: string;
  state: DeliveryState;
  at?: string;
}

/**
 * Vad ett företag på en nivå får i ett projekt, och vad som är levererat, löpande eller återstår.
 * Samma lista i översikten och på materialsidan. Demoföretagen har inte köpt premiumpaketet; det ingår från Platinum.
 */
export function projectDeliveries(project: Project, tone: Project["tiers"][number]["tone"], funding: FundingSnapshot, now: string): ProjectDelivery[] {
  const stage = {
    fundingReached: funding.levelsReached.length > 0 || Boolean(project.completedAt),
    started: !["not_started", "planning", "cancelled"].includes(project.executionStatus),
    completedAt: project.completedAt,
  };
  return deliverablesFor(tone).map((deliverable) => ({
    deliverable,
    title: deliverableTitle(deliverable, project.placeTerms),
    ...deliveryState(deliverable.delivery, stage, now),
  }));
}

/** Allt administratörens översikt behöver: köer, risker och plattformens nyckeltal. */
export function adminOverview(d: Dataset, now: string) {
  const summaries = d.projects.map((p) => projectSummary(d, p, now));
  const byReview = (s: Project["reviewStatus"]) => summaries.filter(({ project }) => project.reviewStatus === s);
  const open = summaries.filter(({ funding }) => funding.isOpenForSponsoring);
  const atRisk = open
    .filter(({ project, funding }) => funding.committedOre < fundingTargets(project).goal.grossOre && funding.daysLeft <= 120)
    .sort((a, b) => a.funding.daysLeft - b.funding.daysLeft);
  const feeOre = d.transactions.filter((t) => t.type === "platform_fee").reduce((sum, t) => sum + t.amountOre, 0);
  return {
    toReview: byReview("submitted"),
    awaitingChanges: byReview("changes_requested"),
    finalReports: summaries.filter(({ project }) => project.executionStatus === "final_report_submitted"),
    atRisk,
    openCount: open.length,
    inProgressCount: summaries.filter(({ project }) => ["planning", "in_progress", "delayed"].includes(project.executionStatus)).length,
    feeOre,
    stats: platformStats(d, now),
  };
}

/** Profilsidornas adresser: id utan prefix, t.ex. "o-kvarnbacken" blir "kvarnbacken". */
export const organizationPath = (id: string) => `/foreningar/${id.replace(/^o-/, "")}`;
export const companyPath = (id: string) => `/partner/${id.replace(/^c-/, "")}`;

/** Föreningens publika profil: projekt, insamlat och uppnådda resultat. */
export function organizationProfile(d: Dataset, slug: string, now: string) {
  const organization = organizationById(d, `o-${slug}`);
  if (!organization) return null;
  const projects = publishedProjects(d)
    .filter((p) => p.organizationId === organization.id)
    .map((p) => projectSummary(d, p, now))
    .sort((a, b) => b.project.campaignOpensAt.localeCompare(a.project.campaignOpensAt));
  const raisedOre = projects.filter(({ funding }) => funding.status !== "closed_unfunded").reduce((sum, { funding }) => sum + funding.committedOre, 0);
  const companies = new Set(
    activeSponsorships(d.sponsorships, d.transactions)
      .filter((s) => projects.some(({ project }) => project.id === s.projectId))
      .map((s) => s.companyId),
  );
  // Föreningens samlade resultat: hela projektens värden, bara rapporterade eller bättre.
  const impact = new Map<string, { label: string; unit: string; value: number }>();
  for (const { project } of projects) {
    for (const mv of currentMetricValues(project, d.measurements)) {
      if (!mv.metric.aggregatable || mv.kind === "expected") continue;
      const row = impact.get(mv.metric.key) ?? { label: mv.metric.label, unit: mv.metric.unit, value: 0 };
      row.value += mv.value;
      impact.set(mv.metric.key, row);
    }
  }
  return {
    organization,
    projects,
    raisedOre,
    companyCount: companies.size,
    completedCount: projects.filter(({ project }) => project.completedAt).length,
    impact: [...impact.values()],
  };
}

/** Företagets publika profil. Beloppen per projekt visas inte, bara nivå och resultat. */
export function companyProfile(d: Dataset, slug: string, now: string) {
  const company = companyById(d, `c-${slug}`);
  if (!company) return null;
  const overview = companyOverview(d, company.id);
  const rows = overview.sponsorships
    .map((s) => {
      const project = projectById(d, s.projectId)!;
      return { sponsorship: s, tier: project.tiers.find((t) => t.id === s.tierId)!, summary: projectSummary(d, project, now) };
    })
    .filter((r) => r.summary.project.reviewStatus === "approved")
    .sort((a, b) => b.sponsorship.createdAt.localeCompare(a.sponsorship.createdAt));
  return {
    company,
    rows,
    projectCount: rows.length,
    completedCount: rows.filter((r) => r.summary.project.completedAt).length,
    municipalities: new Set(rows.map((r) => r.summary.project.location.municipality)).size,
    results: overview.results,
  };
}

/** Nyckeltal för affärsmodellen: avgifter, partnerskap och spridning. */
export function businessStats(d: Dataset, now: string) {
  const stats = platformStats(d, now);
  const feeEarnedOre = d.transactions.filter((t) => t.type === "platform_fee").reduce((sum, t) => sum + t.amountOre, 0);
  const partnerships = activeSponsorships(d.sponsorships, d.transactions).length;
  const updates = d.events.filter((e) => e.type === "update").length;
  return {
    ...stats,
    /** Avgift på allt som utlovats, alltså vad plattformen tjänar när insamlingarna stängs. */
    feeOnCommittedOre: platformFee(stats.committedOre),
    feeEarnedOre,
    partnerships,
    updates,
  };
}

/**
 * Underlag för företagets grafer, karta och hållbarhetsrapport. Allt räknas fram ur sponsringarna,
 * och resultat tas bara med när de är rapporterade, uppmätta eller verifierade.
 */
export function companyInsights(d: Dataset, companyId: string, now: string) {
  const dash = companyDashboard(d, companyId, now);
  const years = dash.rows.map((r) => Number(r.sponsorship.createdAt.slice(0, 4)));
  const first = years.length ? Math.min(...years) : Number(dash.year);
  const byYear: { year: string; ore: number; projects: number }[] = [];
  for (let y = first; y <= Number(dash.year); y++) {
    const rows = dash.rows.filter((r) => r.sponsorship.createdAt.startsWith(String(y)));
    byYear.push({ year: String(y), ore: rows.reduce((s, r) => s + r.sponsorship.amountOre, 0), projects: rows.length });
  }
  const catMap = new Map<Project["categoryId"], { categoryId: Project["categoryId"]; name: string; ore: number; projects: number }>();
  for (const r of dash.rows) {
    const c = catMap.get(r.project.categoryId) ?? { categoryId: r.project.categoryId, name: categoryName(d, r.project.categoryId), ore: 0, projects: 0 };
    c.ore += r.sponsorship.amountOre;
    c.projects += 1;
    catMap.set(r.project.categoryId, c);
  }
  const byCategory = [...catMap.values()].sort((a, b) => b.ore - a.ore || a.name.localeCompare(b.name, "sv"));
  const places = dash.rows.map((r) => ({
    project: r.project,
    tier: r.tier,
    amountOre: r.sponsorship.amountOre,
    phase: r.project.completedAt ? ("done" as const) : r.funding.isOpenForSponsoring ? ("funding" as const) : ("building" as const),
  }));
  const organizations = new Set(dash.rows.map((r) => r.project.organizationId));
  const coSponsors = new Set(
    activeSponsorships(d.sponsorships, d.transactions)
      .filter((s) => s.companyId !== companyId && dash.rows.some((r) => r.project.id === s.projectId))
      .map((s) => s.companyId),
  );
  // Ackumulerad finansiering månad för månad, från första sponsringen till i dag.
  const cumulative: { month: string; ore: number; projects: number }[] = [];
  const sorted = [...dash.rows].sort((a, b) => a.sponsorship.createdAt.localeCompare(b.sponsorship.createdAt));
  if (sorted.length) {
    let [y, m] = sorted[0].sponsorship.createdAt.slice(0, 7).split("-").map(Number);
    const end = now.slice(0, 7);
    let ore = 0;
    let projects = 0;
    let i = 0;
    for (;;) {
      const key = `${y}-${String(m).padStart(2, "0")}`;
      while (i < sorted.length && sorted[i].sponsorship.createdAt.slice(0, 7) <= key) {
        ore += sorted[i].sponsorship.amountOre;
        projects += 1;
        i++;
      }
      cumulative.push({ month: key, ore, projects });
      if (key >= end) break;
      m += 1;
      if (m > 12) {
        m = 1;
        y += 1;
      }
    }
  }
  return { ...dash, byYear, byCategory, cumulative, places, organizationCount: organizations.size, coSponsorCount: coSponsors.size };
}

/**
 * Affären när Nordvik backar huvudprojektet: insamlat före och efter, vilken nivå som passerades och vilken avgift
 * Avtryck skulle ta ut om insamlingen stängde på beloppet. Avgiften är beräknad, inte intäktsförd.
 */
/** Utfäst belopp på huvudprojektet just före och just efter Nordviks bidrag. Senare bidrag räknas inte med. */
function pledgesAroundNordvik(d: Dataset, projectId: string, sponsorshipId: string | null): { beforeOre: number; afterOre: number | null } {
  const cancelled = new Set(d.transactions.filter((t) => t.type === "pledge_cancelled").map((t) => t.sponsorshipId));
  let before = 0;
  for (const t of d.transactions) {
    if (t.projectId !== projectId || t.type !== "pledge" || cancelled.has(t.sponsorshipId)) continue;
    if (sponsorshipId && t.sponsorshipId === sponsorshipId) return { beforeOre: before, afterOre: before + t.amountOre };
    before += t.amountOre;
  }
  return { beforeOre: before, afterOre: null };
}

export function nordvikDeal(d: Dataset, now: string) {
  const project = projectById(d, MAIN_PROJECT_ID);
  if (!project) return null;
  const own = activeSponsorships(d.sponsorships, d.transactions).find((s) => s.projectId === project.id && s.companyId === MAIN_COMPANY_ID);
  if (!own) return null;
  const around = pledgesAroundNordvik(d, project.id, own.id);
  const before = around.beforeOre;
  const after = around.afterOre ?? fundingSnapshot(project, d.transactions, now).committedOre;
  const targets = fundingTargets(project);
  const crossed = targets.all.filter((t) => t.grossOre > before && t.grossOre <= after);
  const ledger = projectLedger(project.id, d.transactions);
  return {
    project,
    amountOre: own.amountOre,
    tierName: project.tiers.find((t) => t.id === own.tierId)?.name ?? "",
    beforeOre: before,
    afterOre: after,
    goal: targets.goal,
    top: targets.top,
    crossed,
    /** Nästa nivå efter Nordviks bidrag, t.ex. belysningen. */
    next: targets.all.find((t) => t.grossOre > after) ?? null,
    feeIfClosedOre: feeIfClosedNow(project, after),
    /** Avgift som faktiskt har tagits ut, dvs. bokförd när pengarna dragits. 0 så länge insamlingen pågår. */
    feeCollectedOre: ledger.platformFeeOre,
  };
}

/**
 * Avgiftsexemplet för investerare: huvudprojektet före och efter Nordviks bidrag. Före är grundnivån inte nådd,
 * så avgiften är 0 kr. Gäller oavsett var i rundturen demon står.
 */
export function feeExample(d: Dataset) {
  const project = projectById(d, MAIN_PROJECT_ID);
  if (!project) return null;
  const tier = project.tiers.find((t) => t.id === `${MAIN_PROJECT_ID}-main`);
  if (!tier) return null;
  const own = activeSponsorships(d.sponsorships, d.transactions).find((s) => s.projectId === project.id && s.companyId === MAIN_COMPANY_ID);
  const around = pledgesAroundNordvik(d, project.id, own?.id ?? null);
  const beforeOre = around.beforeOre;
  const afterOre = around.afterOre ?? beforeOre + tier.amountOre;
  const goalOre = fundingTargets(project).goal.grossOre;
  const feeAfterOre = feeIfClosedNow(project, afterOre);
  return {
    project,
    tierName: tier.name,
    amountOre: afterOre - beforeOre,
    beforeOre,
    goalOre,
    feeBeforeOre: feeIfClosedNow(project, beforeOre),
    afterOre,
    feeAfterOre,
    netAfterOre: afterOre - feeAfterOre,
  };
}

/**
 * Nyckeltal för investerarvyn, framräknade ur demodatan. Inga prognoser: bara det som har hänt i datan.
 */
export function investorMetrics(d: Dataset, now: string) {
  const biz = businessStats(d, now);
  const snaps = publishedProjects(d).map((p) => ({ p, s: fundingSnapshot(p, d.transactions, now) }));
  const closed = snaps.filter(({ s }) => s.status === "closed_funded" || s.status === "closed_unfunded");
  const funded = closed.filter(({ s }) => s.status === "closed_funded");
  const active = activeSponsorships(d.sponsorships, d.transactions);
  const perCompany = new Map<string, number>();
  for (const s of active) perCompany.set(s.companyId, (perCompany.get(s.companyId) ?? 0) + 1);
  const repeat = [...perCompany.values()].filter((n) => n >= 2).length;
  const fundedGross = funded.map(({ s }) => s.committedOre).sort((a, b) => a - b);
  const median = fundedGross.length ? fundedGross[Math.floor(fundedGross.length / 2)] : 0;
  const sponsorsPerFunded = funded.length ? funded.reduce((sum, { p }) => sum + projectSponsors(d, p.id).length, 0) / funded.length : 0;
  return {
    ...biz,
    closedCount: closed.length,
    fundedCount: funded.length,
    /** Andel avslutade insamlingar som nådde grundnivån. */
    successRate: closed.length ? funded.length / closed.length : 0,
    /** Andel backande företag som har backat mer än ett projekt. */
    repeatRate: perCompany.size ? repeat / perCompany.size : 0,
    repeatCompanies: repeat,
    sponsorsPerFunded,
    /** Ett typiskt finansierat projekt: medianen av insamlat belopp. */
    unit: { grossOre: median, feeOre: platformFee(median), netOre: median - platformFee(median) },
  };
}

/** Leveranserna för ett företag i ett projekt, för materialsidan. */
export function companyProjectDeliveries(d: Dataset, projectId: string, tone: Project["tiers"][number]["tone"], now: string): ProjectDelivery[] {
  const project = projectById(d, projectId);
  if (!project) return [];
  return projectDeliveries(project, tone, fundingSnapshot(project, d.transactions, now), now);
}
