/**
 * Underlag för marknadsföringsmaterial. Allt byggs ur samma projektdata, så att diplom,
 * plakett, SoMe, film och slutrapport alltid säger samma sak.
 */
import { addYears, FOLLOW_UP_YEARS } from "@/domain/execution";
import { activeSponsorships, fundingTargets, projectLedger } from "@/domain/funding";
import { companyShare, currentMetricValues, type MetricValue } from "@/domain/impact";
import { formatSek } from "@/domain/money";
import type { Company, Dataset, Organization, Project, Sponsorship, SponsorshipTier } from "@/domain/types";
import { backaFollowUp, type FollowUp } from "./journey";
import { MAIN_PROJECT_ID } from "./seed/catalog";
import { categoryName, companyById, organizationById, projectById, projectEvents, projectSponsors } from "./selectors";

/** Stabil, läsbar certifikatsidentitet, t.ex. AVT-2025-K4F9QZ. */
export function certificateId(sponsorship: Sponsorship, year: string): string {
  let h = 2166136261;
  for (const ch of sponsorship.id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const code = (h >>> 0).toString(36).toUpperCase().padStart(6, "0").slice(-6);
  return `AVT-${year}-${code}`;
}

export interface CertificateData {
  id: string;
  project: Project;
  company: Company;
  organization: Organization;
  tier: SponsorshipTier;
  amount: string;
  location: string;
  completedAt: string;
  text: string;
  publicPath: string;
}

export function certificateFor(d: Dataset, projectId: string, companyId: string): CertificateData | null {
  const project = projectById(d, projectId);
  if (!project?.completedAt) return null;
  const s = activeSponsorships(d.sponsorships, d.transactions).find((x) => x.projectId === projectId && x.companyId === companyId);
  if (!s) return null;
  const company = companyById(d, companyId)!;
  const tier = project.tiers.find((t) => t.id === s.tierId)!;
  const first = project.shortDescription.charAt(0).toLowerCase() + project.shortDescription.slice(1).replace(/\.$/, "");
  return {
    id: certificateId(s, project.completedAt.slice(0, 4)),
    project,
    company,
    organization: organizationById(d, project.organizationId)!,
    tier,
    amount: formatSek(s.amountOre),
    location: `${project.location.area}, ${project.location.municipality}`,
    completedAt: project.completedAt,
    text: `${company.name} har som ${tier.name} varit med och möjliggjort ${first}.`,
    publicPath: `/projekt/${project.slug}`,
  };
}

export interface PlaqueData {
  project: Project;
  year: string;
  main: string[];
  featured: string[];
  partners: string[];
  publicPath: string;
}

/** Plakettens partners grupperas efter exponeringsnivå. Bronze syns på projektsidan men inte på plaketten. */
export function plaqueFor(d: Dataset, projectId: string): PlaqueData | null {
  const project = projectById(d, projectId);
  if (!project) return null;
  const sponsors = projectSponsors(d, projectId).map((s) => ({ name: s.company.name, exposure: project.tiers.find((t) => t.id === s.tierId)!.exposure }));
  return {
    project,
    year: (project.completedAt ?? project.campaignClosesAt).slice(0, 4),
    main: sponsors.filter((s) => s.exposure === 5).map((s) => s.name),
    featured: sponsors.filter((s) => s.exposure === 4 || s.exposure === 3).map((s) => s.name),
    partners: sponsors.filter((s) => s.exposure === 2).map((s) => s.name),
    publicPath: `/projekt/${project.slug}`,
  };
}

export interface ReportData {
  project: Project;
  organization: Organization;
  category: string;
  company: Company | null;
  share: number;
  /** Företagets eget bidrag i öre. 0 när rapporten inte gäller ett företag. */
  amountOre: number;
  goalOre: number;
  committedOre: number;
  feeOre: number;
  payoutOre: number;
  sponsors: { name: string; tier: string; amount: string }[];
  metrics: MetricValue[];
  milestones: Project["milestones"];
  updates: { at: string; title: string; body?: string }[];
  /** När treårsuppföljningen är planerad. */
  followUpAt: string;
  /** Uppföljningen med frågor före och efter, vad som byggts och användningen. Bara huvudprojektet har den än så länge. */
  followUp: FollowUp | null;
}

export function reportFor(d: Dataset, projectId: string, companyId?: string): ReportData | null {
  const project = projectById(d, projectId);
  if (!project?.completedAt) return null;
  const ledger = projectLedger(projectId, d.transactions);
  return {
    project,
    organization: organizationById(d, project.organizationId)!,
    category: categoryName(d, project.categoryId),
    company: companyId ? (companyById(d, companyId) ?? null) : null,
    share: companyId ? companyShare(projectId, companyId, d.sponsorships, d.transactions) : 0,
    amountOre: companyId
      ? activeSponsorships(d.sponsorships, d.transactions)
          .filter((s) => s.projectId === projectId && s.companyId === companyId)
          .reduce((sum, s) => sum + s.amountOre, 0)
      : 0,
    goalOre: fundingTargets(project).goal.grossOre,
    committedOre: ledger.committedOre,
    feeOre: ledger.platformFeeOre,
    payoutOre: ledger.payoutOre,
    sponsors: projectSponsors(d, projectId).map((s) => ({ name: s.company.name, tier: project.tiers.find((t) => t.id === s.tierId)!.name, amount: formatSek(s.amountOre) })),
    metrics: currentMetricValues(project, d.measurements),
    milestones: project.milestones,
    followUpAt: addYears(project.completedAt, FOLLOW_UP_YEARS),
    followUp: project.id === MAIN_PROJECT_ID ? backaFollowUp : null,
    updates: projectEvents(d, projectId)
      .filter((e) => e.type === "update" || e.type === "completed" || e.type === "impact_reported")
      .map((e) => ({ at: e.at, title: e.title, body: e.body })),
  };
}

/** Genomförda projekt som företaget backat, nyast först. Grunden för marknadsföringsbiblioteket. */
export function companyLibrary(d: Dataset, companyId: string) {
  return activeSponsorships(d.sponsorships, d.transactions)
    .filter((s) => s.companyId === companyId)
    .map((s) => projectById(d, s.projectId)!)
    .filter((p) => p.completedAt)
    .sort((a, b) => b.completedAt!.localeCompare(a.completedAt!));
}

export interface BenefitDelivery {
  benefit: string;
  status: "delivered" | "planned";
  /** Planerat datum för det som ännu inte levererats. */
  at?: string;
  /** Var det levererade går att se: ett avsnitt på materialsidan eller en sida. */
  href?: string;
  /** Artikelserien visas som listan över publicerade delar. */
  articles?: boolean;
}

/**
 * Status för en motprestation i ett genomfört projekt. Uppföljningen ligger i framtiden och är planerad,
 * resten levereras senast vid invigningen och pekar på var det går att se.
 */
export function benefitDelivery(benefit: string, project: Project, followUpAt: string): BenefitDelivery {
  const b = benefit.toLowerCase();
  if (/uppföljning|efter tre år/.test(b)) return { benefit, status: "planned", at: followUpAt };
  if (b.includes("artikelserie")) return { benefit, status: "delivered", articles: true };
  if (/plakett|skylt/.test(b)) return { benefit, status: "delivered", href: "#plakett" };
  if (b.includes("diplom")) return { benefit, status: "delivered", href: "#diplom" };
  if (b.includes("film")) return { benefit, status: "delivered", href: "#film" };
  if (/inlägg|some|bilder|marknadsföring/.test(b)) return { benefit, status: "delivered", href: "#some" };
  if (b.includes("slutrapport")) return { benefit, status: "delivered", href: "#rapport" };
  if (/projektsida|namn/.test(b)) return { benefit, status: "delivered", href: `/projekt/${project.slug}` };
  return { benefit, status: "delivered" };
}
