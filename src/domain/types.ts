import type { Ore } from "./money";

/** ISO-datum, t.ex. "2026-03-14". */
export type IsoDate = string;

export type CategoryId = "idrott" | "lek" | "natur" | "gemenskap" | "utbildning" | "halsa" | "miljo";

export interface Category {
  id: CategoryId;
  name: string;
  description: string;
}

export interface Location {
  municipality: string;
  area: string;
  region: string;
  lat: number;
  lng: number;
}

export interface Organization {
  id: string;
  name: string;
  type: "idrottsförening" | "ideell förening" | "stiftelse" | "samfällighet";
  municipality: string;
  contactName: string;
  foundedYear: number;
  description: string;
  verified: boolean;
}

export interface Company {
  id: string;
  name: string;
  industry: string;
  municipality: string;
  regions: string[];
  focusCategories: CategoryId[];
  description: string;
  website: string;
  /** Planerad samhällsbudget per år. Planeringssiffra, inga pengar hos Avtryck. */
  annualBudgetOre: Ore;
  logoInitials: string;
  publicProfile: boolean;
}

export type ReviewStatus = "draft" | "submitted" | "changes_requested" | "approved" | "rejected";

export type ExecutionStatus =
  | "not_started"
  | "planning"
  | "in_progress"
  | "delayed"
  | "completed"
  | "final_report_submitted"
  | "final_report_approved"
  | "follow_up"
  | "cancelled";

/** Beräknas alltid ur transaktioner och datum, lagras aldrig. */
export type FundingStatus = "not_published" | "upcoming" | "open" | "goal_reached" | "closed_funded" | "closed_unfunded";

/** Grundnivån (allt eller inget) och utbyggnadsnivåer ovanpå den. */
export type FundingLevelKind = "goal" | "stretch";

/**
 * En finansieringsnivå. Nettobeloppet är vad projektet behöver; bruttomålet
 * (inkl. plattformsavgift) räknas fram i domain/funding.ts.
 */
export interface FundingLevel {
  id: string;
  kind: FundingLevelKind;
  name: string;
  netAmountOre: Ore;
  description: string;
}

export type ExposureLevel = 1 | 2 | 3 | 4 | 5;

export interface SponsorshipTier {
  id: string;
  name: string;
  amountOre: Ore;
  description: string;
  benefits: string[];
  maxSlots: number | null;
  exposure: ExposureLevel;
  /** Visuell nivå för färgsättning (brons, silver, guld, platina, huvudpartner). */
  tone: "bronze" | "silver" | "gold" | "platinum" | "main";
}

export interface BudgetItem {
  id: string;
  label: string;
  amountOre: Ore;
}

export type MeasurementKind = "expected" | "reported" | "measured" | "verified";

export interface ImpactMetric {
  id: string;
  key: string;
  label: string;
  unit: string;
  expectedValue: number;
  /** Om värdet kan summeras över projekt (t.ex. kvadratmeter) eller inte (t.ex. livslängd). */
  aggregatable: boolean;
}

export interface ImpactMeasurement {
  id: string;
  projectId: string;
  metricId: string;
  kind: Exclude<MeasurementKind, "expected">;
  value: number;
  at: IsoDate;
  note?: string;
}

export interface Milestone {
  id: string;
  title: string;
  plannedDate: IsoDate;
  completedDate?: IsoDate;
}

export interface Project {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  problem: string;
  beneficiaries: string;
  categoryId: CategoryId;
  location: Location;
  organizationId: string;
  projectLead: string;
  image: ProjectImage;
  /** Fler bilder till galleriet på projektsidan. Visas som miniatyrer under huvudbilden. */
  gallery?: { src: string; alt: string }[];
  /** Samma plats före bygget och efter invigningen, från samma vinkel. */
  beforeAfter?: { before: { src: string; alt: string }; after: { src: string; alt: string } };
  /** Mindre initiativ: vad som behövs och vad stödet gör möjligt. Visas på projektkortet. */
  smallInitiative?: { need: string; enables: string };
  reviewStatus: ReviewStatus;
  executionStatus: ExecutionStatus;
  campaignOpensAt: IsoDate;
  campaignClosesAt: IsoDate;
  fundingLevels: FundingLevel[];
  tiers: SponsorshipTier[];
  /** Villkor som platsen och avtalet bestämmer, t.ex. hur många år skylten får sitta. */
  placeTerms?: { signYears?: number };
  budget: BudgetItem[];
  impactMetrics: ImpactMetric[];
  milestones: Milestone[];
  /** Vad föreningen gör om insamlingen går över den högsta nivån. Visas på projektsidan. */
  surplusPlan?: string;
  /** Vad som händer med sponsorernas pengar om grundnivån inte nås. */
  underfundingPolicy: "refund" | "return_to_budget";
  createdAt: IsoDate;
  /** Satt när insamlingen avslutas i förtid, t.ex. när målet är nått. */
  fundingClosedAt?: IsoDate;
  completedAt?: IsoDate;
}

/** Bild till ett projekt. `src` saknas tills riktiga foton finns, då ritas en platshållare. */
export interface ProjectImage {
  src?: string;
  alt: string;
  /** Färgton för platshållaren. */
  tone: "grass" | "sand" | "stone" | "water" | "forest";
  /** Bilden visar en planerad anläggning som ännu inte är genomförd. Märks som visionsbild. */
  vision?: boolean;
}

export interface Sponsorship {
  id: string;
  projectId: string;
  companyId: string;
  tierId: string;
  amountOre: Ore;
  createdAt: IsoDate;
}

export type TransactionType =
  /** Företaget har bundit sig till beloppet (räknas mot finansieringen). */
  | "pledge"
  /** Utfästelsen hävs, t.ex. vid underfinansiering. */
  | "pledge_cancelled"
  | "invoice"
  | "payment"
  | "refund"
  /** Pengar förs tillbaka till företagets samhällsbudget i stället för att betalas tillbaka. */
  | "returned_to_budget"
  | "platform_fee"
  | "payout";

export interface Transaction {
  id: string;
  type: TransactionType;
  projectId: string;
  companyId?: string;
  sponsorshipId?: string;
  amountOre: Ore;
  at: IsoDate;
}

export type ProjectEventType =
  | "published"
  | "first_sponsor"
  | "sponsor_joined"
  | "funding_50"
  | "goal_reached"
  | "stretch_reached"
  | "campaign_closed"
  | "status_changed"
  | "update"
  | "milestone_completed"
  | "impact_reported"
  | "completed"
  | "final_report_published";

export interface ProjectEvent {
  id: string;
  projectId: string;
  type: ProjectEventType;
  at: IsoDate;
  title: string;
  body?: string;
  companyId?: string;
}

export type ReviewCheckId =
  | "identified_owner"
  | "project_lead"
  | "budget_reasonable"
  | "impact_described"
  | "feasible"
  | "permits"
  | "landowner"
  | "funding_levels"
  | "maintenance_plan"
  | "follow_up_plan"
  | "benefits_deliverable";

export interface Review {
  projectId: string;
  checks: Partial<Record<ReviewCheckId, "ok" | "needs_info" | "not_applicable">>;
  comment?: string;
  reviewedAt?: IsoDate;
}

/** Hela demons datamängd. Samma form används senare av ett riktigt datalager. */
export interface Dataset {
  categories: Category[];
  organizations: Organization[];
  companies: Company[];
  projects: Project[];
  sponsorships: Sponsorship[];
  transactions: Transaction[];
  events: ProjectEvent[];
  measurements: ImpactMeasurement[];
  reviews: Review[];
}
