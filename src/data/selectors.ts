/**
 * Läsfunktioner mot datamängden. Sidor och komponenter hämtar data härifrån,
 * aldrig direkt ur arrayerna, så att ett riktigt datalager kan bytas in senare.
 */
import { activeSponsorships, fundingSnapshot, type FundingSnapshot } from "@/domain/funding";
import { companyImpact, companyTotals } from "@/domain/impact";
import type { Company, Dataset, Organization, Project, Sponsorship } from "@/domain/types";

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
    /** Uppnådda resultat: bara rapporterade, uppmätta eller verifierade värden. */
    impact: companyImpact({ companyId, projects, sponsorships: d.sponsorships, transactions: d.transactions, measurements: d.measurements, onlyKinds: ["reported", "measured", "verified"] }),
  };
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
    .sort((a, b) => b.sponsorship.createdAt.localeCompare(a.sponsorship.createdAt));
  const thisYearOre = rows.filter((r) => r.sponsorship.createdAt.startsWith(year)).reduce((s, r) => s + r.sponsorship.amountOre, 0);
  const completed = rows.filter((r) => r.project.completedAt).length;
  const ongoing = rows.filter((r) => !r.project.completedAt && r.project.executionStatus !== "cancelled").length;
  const projectIds = new Set(rows.map((r) => r.project.id));
  const updates = d.events
    .filter((e) => projectIds.has(e.projectId) && ["update", "completed", "goal_reached", "minimum_reached", "final_report_published", "impact_reported", "milestone_completed"].includes(e.type))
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
    impact: overview.impact,
    updates,
  };
}
