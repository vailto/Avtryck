/**
 * Projektansökan och granskning. En ansökan blir ett projekt med granskningsstatus
 * "submitted"; Avtryck granskar och publicerar, begär komplettering eller avslår.
 */
import { addDays } from "./execution";
import { canChangeReview, type Role } from "./status";
import type { CategoryId, IsoDate, Project, ProjectEvent, Review, ReviewCheckId, ReviewStatus } from "./types";

export interface ApplicationInput {
  name: string;
  shortDescription: string;
  description: string;
  problem: string;
  beneficiaries: string;
  categoryId: CategoryId | "";
  municipality: string;
  area: string;
  projectLead: string;
  /** Grundnivån netto, i hela kronor. Allt eller inget. */
  goalKr: number;
  /** Vad grundnivån räcker till. */
  baseDescription: string;
  /** Utbyggnadsnivåer med totalt nettobelopp i hela kronor, i stigande ordning. Valfria. */
  levels: ApplicationLevel[];
  /** Vad föreningen gör om insamlingen går över den högsta nivån. Valfritt. */
  surplusPlan: string;
  campaignWeeks: number;
  underfundingPolicy: Project["underfundingPolicy"];
  maintenancePlan: string;
  landownerApproved: boolean;
}

export interface ApplicationLevel {
  name: string;
  totalKr: number;
  description: string;
}

export const emptyApplication: ApplicationInput = {
  name: "",
  shortDescription: "",
  description: "",
  problem: "",
  beneficiaries: "",
  categoryId: "",
  municipality: "",
  area: "",
  projectLead: "",
  goalKr: 0,
  baseDescription: "",
  levels: [],
  surplusPlan: "",
  campaignWeeks: 8,
  underfundingPolicy: "refund",
  maintenancePlan: "",
  landownerApproved: false,
};

export type ApplicationStep = "project" | "place" | "funding" | "plan";
export type ApplicationErrors = Partial<Record<keyof ApplicationInput, string>>;

/** Gränser för vad en ansökan i demon får innehålla. */
export const APPLICATION_LIMITS = { minGoalKr: 50_000, maxGoalKr: 10_000_000, minWeeks: 4, maxWeeks: 16 };

const stepFields: Record<ApplicationStep, (keyof ApplicationInput)[]> = {
  project: ["name", "shortDescription", "description", "problem", "beneficiaries"],
  place: ["categoryId", "municipality", "area", "projectLead"],
  funding: ["goalKr", "baseDescription", "levels", "surplusPlan", "campaignWeeks"],
  plan: ["maintenancePlan", "landownerApproved"],
};

export function validateApplication(a: ApplicationInput, step?: ApplicationStep): ApplicationErrors {
  const e: ApplicationErrors = {};
  const need = (k: keyof ApplicationInput, msg: string) => {
    if (!String(a[k] ?? "").trim()) e[k] = msg;
  };
  need("name", "Ge projektet ett namn.");
  if (a.name.trim().length > 70) e.name = "Håll namnet under 70 tecken.";
  need("shortDescription", "Beskriv projektet med en mening.");
  if (a.shortDescription.length > 160) e.shortDescription = "Högst 160 tecken.";
  need("description", "Beskriv vad som ska göras.");
  need("problem", "Beskriv behovet projektet möter.");
  need("beneficiaries", "Beskriv vem som får nytta av projektet.");
  need("categoryId", "Välj en kategori.");
  need("municipality", "Ange kommun.");
  need("area", "Ange område eller stadsdel.");
  need("projectLead", "Ange en ansvarig projektledare.");

  const { minGoalKr, maxGoalKr, minWeeks, maxWeeks } = APPLICATION_LIMITS;
  if (!(a.goalKr >= minGoalKr && a.goalKr <= maxGoalKr))
    e.goalKr = `Grundnivån ska vara mellan ${minGoalKr.toLocaleString("sv-SE")} och ${maxGoalKr.toLocaleString("sv-SE")} kr.`;
  need("baseDescription", "Beskriv vad grundnivån räcker till.");
  let previous = a.goalKr;
  for (const [i, l] of a.levels.entries()) {
    if (!l.name.trim()) {
      e.levels = `Ge nivå ${i + 2} ett namn.`;
      break;
    }
    if (!(l.totalKr > previous)) {
      e.levels = `${l.name} måste kosta mer än nivån under, ${previous.toLocaleString("sv-SE")} kr.`;
      break;
    }
    if (l.totalKr > maxGoalKr) {
      e.levels = `Högsta nivån får vara högst ${maxGoalKr.toLocaleString("sv-SE")} kr.`;
      break;
    }
    previous = l.totalKr;
  }
  if (a.surplusPlan.length > 300) e.surplusPlan = "Högst 300 tecken.";
  if (!(a.campaignWeeks >= minWeeks && a.campaignWeeks <= maxWeeks)) e.campaignWeeks = `Insamlingen ska pågå ${minWeeks}–${maxWeeks} veckor.`;

  need("maintenancePlan", "Beskriv vem som sköter anläggningen efteråt.");
  if (!a.landownerApproved) e.landownerApproved = "Markägaren måste ha godkänt projektet innan det kan publiceras.";

  if (!step) return e;
  return Object.fromEntries(Object.entries(e).filter(([k]) => stepFields[step].includes(k as keyof ApplicationInput)));
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/å|ä/g, "a")
    .replace(/ö/g, "o")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** Ett unikt slug, med siffra på slutet om namnet redan finns. */
export function uniqueSlug(name: string, taken: string[]): string {
  const base = slugify(name) || "projekt";
  let slug = base;
  for (let i = 2; taken.includes(slug); i++) slug = `${base}-${i}`;
  return slug;
}

export const reviewChecks: { id: ReviewCheckId; label: string }[] = [
  { id: "identified_owner", label: "Föreningen är identifierad och registrerad" },
  { id: "project_lead", label: "Det finns en ansvarig projektledare" },
  { id: "budget_reasonable", label: "Budgeten är rimlig för omfattningen" },
  { id: "impact_described", label: "Samhällsnyttan är beskriven och mätbar" },
  { id: "feasible", label: "Projektet går att genomföra med föreningens resurser" },
  { id: "permits", label: "Nödvändiga tillstånd finns eller är sökta" },
  { id: "landowner", label: "Markägaren har godkänt projektet" },
  { id: "funding_levels", label: "Grundnivån räcker för att genomföra projektet fullt ut" },
  { id: "maintenance_plan", label: "Det finns en plan för skötsel och underhåll" },
  { id: "follow_up_plan", label: "Resultaten kan följas upp och rapporteras" },
  { id: "benefits_deliverable", label: "Sponsornivåernas förmåner går att leverera" },
];

export type ReviewDecision = Extract<ReviewStatus, "approved" | "changes_requested" | "rejected">;

/**
 * Avtrycks granskningsbeslut. Godkännande kräver att alla kontroller är ok eller ej tillämpliga,
 * och publicerar projektet med insamlingsstart i dag. Komplettering och avslag kräver en kommentar.
 */
export function decideReview(args: {
  project: Project;
  review: Review;
  decision: ReviewDecision;
  role: Role;
  now: IsoDate;
  newId: (prefix: string) => string;
}): { project: Project; review: Review; events: ProjectEvent[] } {
  const { project, decision, role, now, newId } = args;
  if (!canChangeReview(project.reviewStatus, decision, role)) throw new Error("Projektet kan inte granskas i sitt nuvarande läge.");
  const review: Review = { ...args.review, reviewedAt: now, comment: args.review.comment?.trim() || undefined };

  if (decision === "approved") {
    const missing = reviewChecks.filter((c) => !["ok", "not_applicable"].includes(review.checks[c.id] ?? ""));
    if (missing.length) throw new Error(`${missing.length} kontroller är inte godkända ännu.`);
    const weeks = Math.round((Date.parse(project.campaignClosesAt) - Date.parse(project.campaignOpensAt)) / (7 * 86_400_000));
    const published: Project = { ...project, reviewStatus: "approved", campaignOpensAt: now, campaignClosesAt: addDays(now, weeks * 7) };
    return {
      project: published,
      review,
      events: [{ id: newId("ev"), projectId: project.id, type: "published", at: now, title: "Projektet publicerades på Avtryck" }],
    };
  }
  if (!review.comment) throw new Error("Skriv en kommentar till föreningen.");
  return { project: { ...project, reviewStatus: decision }, review, events: [] };
}

/** Föreningen skickar in en ansökan igen efter komplettering. */
export function resubmit(args: { project: Project; role: Role }): Project {
  if (!canChangeReview(args.project.reviewStatus, "submitted", args.role)) throw new Error("Ansökan kan inte skickas in i sitt nuvarande läge.");
  return { ...args.project, reviewStatus: "submitted" };
}
