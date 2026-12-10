/**
 * Genomförande: statusbyten, milstolpar, uppdateringar och rapporterad samhällsnytta.
 * Rena funktioner som returnerar ett uppdaterat projekt och nya poster.
 */
import { canChangeExecution, isCompleted, type Role } from "./status";
import type { ExecutionStatus, ImpactMeasurement, IsoDate, Milestone, Project, ProjectEvent } from "./types";

export type NewId = (prefix: string) => string;

export interface ExecutionResult {
  project: Project;
  events: ProjectEvent[];
  measurements?: ImpactMeasurement[];
}

export function addDays(date: IsoDate, days: number): IsoDate {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Samma datum ett antal år senare. 29 februari blir 28 februari när året inte är skottår. */
export function addYears(date: IsoDate, years: number): IsoDate {
  const [y, m, d] = date.split("-").map(Number);
  const last = new Date(Date.UTC(y + years, m, 0)).getUTCDate();
  return `${y + years}-${String(m).padStart(2, "0")}-${String(Math.min(d, last)).padStart(2, "0")}`;
}

/** Uppföljningen av ett avslutat projekt görs tre år efter invigningen. */
export const FOLLOW_UP_YEARS = 3;

export const DEFAULT_MILESTONES = [
  "Projektering och tillstånd klara",
  "Markarbete och förberedelser",
  "Byggnation och installation",
  "Invigning",
];

export function planMilestones(project: Project, start: IsoDate): Milestone[] {
  return DEFAULT_MILESTONES.map((title, i) => ({
    id: `${project.id}-ms${i + 1}`,
    title,
    plannedDate: addDays(start, 20 + i * 35),
  }));
}

const statusEventTitle: Partial<Record<ExecutionStatus, string>> = {
  planning: "Planeringen har startat",
  in_progress: "Genomförandet har startat",
  delayed: "Projektet är försenat",
  completed: "Projektet är färdigställt och invigt",
  final_report_submitted: "Slutrapporten skickades in",
  final_report_approved: "Slutrapporten publicerades",
  follow_up: "Projektet följs upp",
  cancelled: "Projektet avbröts",
};

/** Byter genomförandestatus enligt reglerna i status.ts. */
export function changeExecutionStatus(input: {
  project: Project;
  to: ExecutionStatus;
  role: Role;
  now: IsoDate;
  newId: NewId;
}): ExecutionResult {
  const { project, to, role, now, newId } = input;
  if (!canChangeExecution(project.executionStatus, to, role)) {
    throw new Error(`Statusbytet ${project.executionStatus} → ${to} är inte tillåtet för ${role}`);
  }
  let next: Project = { ...project, executionStatus: to };
  if (to === "planning" && next.milestones.length === 0) next.milestones = planMilestones(next, now);
  if (to === "in_progress") next = completeMilestone(next, next.milestones[0]?.id, now);
  if (to === "completed") {
    next = {
      ...next,
      completedAt: now,
      milestones: next.milestones.map((m) => (m.completedDate ? m : { ...m, completedDate: now })),
    };
  }
  const event = (type: ProjectEvent["type"], title: string): ProjectEvent => ({ id: newId("ev"), projectId: project.id, type, at: now, title });
  const events: ProjectEvent[] = [
    event(to === "completed" ? "completed" : to === "final_report_approved" ? "final_report_published" : "status_changed", statusEventTitle[to] ?? to),
  ];
  return { project: next, events };
}

function completeMilestone(project: Project, milestoneId: string | undefined, now: IsoDate): Project {
  if (!milestoneId) return project;
  return {
    ...project,
    milestones: project.milestones.map((m) => (m.id === milestoneId && !m.completedDate ? { ...m, completedDate: now } : m)),
  };
}

export function markMilestone(input: { project: Project; milestoneId: string; now: IsoDate; newId: NewId }): ExecutionResult {
  const { project, milestoneId, now, newId } = input;
  const ms = project.milestones.find((m) => m.id === milestoneId);
  if (!ms) throw new Error("Milstolpen finns inte");
  if (ms.completedDate) return { project, events: [] };
  return {
    project: completeMilestone(project, milestoneId, now),
    events: [{ id: newId("ev"), projectId: project.id, type: "milestone_completed", at: now, title: ms.title }],
  };
}

export function publishUpdate(input: { project: Project; title: string; body: string; now: IsoDate; newId: NewId }): ProjectEvent {
  const title = input.title.trim();
  if (!title) throw new Error("Uppdateringen behöver en rubrik");
  return { id: input.newId("ev"), projectId: input.project.id, type: "update", at: input.now, title, body: input.body.trim() || undefined };
}

/** Initiativtagaren rapporterar resultat. Kräver att projektet är färdigställt. */
export function reportImpact(input: {
  project: Project;
  values: Record<string, number>;
  now: IsoDate;
  newId: NewId;
}): ExecutionResult {
  const { project, values, now, newId } = input;
  if (!project.completedAt) throw new Error("Resultat kan rapporteras när projektet är färdigställt");
  const measurements: ImpactMeasurement[] = project.impactMetrics
    .filter((m) => Number.isFinite(values[m.id]) && m.key !== "lifetime")
    .map((m) => ({ id: newId("im"), projectId: project.id, metricId: m.id, kind: "reported", value: Math.max(0, Math.round(values[m.id])), at: now }));
  if (measurements.length === 0) throw new Error("Fyll i minst ett resultat");
  return {
    project,
    measurements,
    events: [{ id: newId("ev"), projectId: project.id, type: "impact_reported", at: now, title: "Resultaten rapporterades", body: `${measurements.length} mätpunkter rapporterades av initiativtagaren.` }],
  };
}

export interface ProjectProgress {
  phase: "funding" | "execution" | "done" | "stopped";
  /** 0–1. */
  ratio: number;
  label: string;
}

/**
 * Var ett projekt befinner sig, för företagets översikt: insamling mot grundnivån,
 * genomförande mätt i klara delmål, eller klart.
 */
export function projectProgress(project: Project, funding: { status: string; ratioToGoal: number }): ProjectProgress {
  if (isCompleted(project.executionStatus)) return { phase: "done", ratio: 1, label: "Klart" };
  if (project.executionStatus === "cancelled" || funding.status === "closed_unfunded") {
    return { phase: "stopped", ratio: 0, label: "Nådde inte grundnivån" };
  }
  if (project.executionStatus === "not_started") {
    const pct = Math.round(funding.ratioToGoal * 100);
    return { phase: "funding", ratio: Math.min(1, funding.ratioToGoal), label: pct >= 100 ? "Grundnivån nådd" : `${pct} % av grundnivån` };
  }
  const total = project.milestones.length;
  const done = project.milestones.filter((m) => m.completedDate).length;
  return { phase: "execution", ratio: total ? done / total : 0, label: total ? `${done} av ${total} delmål klara` : "Pågår" };
}
