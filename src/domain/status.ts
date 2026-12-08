/**
 * Regler för statusbyten. Granskning, finansiering och genomförande hålls isär.
 * Finansieringsstatus räknas fram (se funding.ts) och har därför inga manuella övergångar.
 */
import type { ExecutionStatus, ReviewStatus } from "./types";

export type Role = "visitor" | "company" | "initiator" | "admin";

interface Transition<S> {
  from: S;
  to: S;
  roles: Role[];
}

const reviewTransitions: Transition<ReviewStatus>[] = [
  { from: "draft", to: "submitted", roles: ["initiator"] },
  { from: "changes_requested", to: "submitted", roles: ["initiator"] },
  { from: "submitted", to: "approved", roles: ["admin"] },
  { from: "submitted", to: "changes_requested", roles: ["admin"] },
  { from: "submitted", to: "rejected", roles: ["admin"] },
];

const executionTransitions: Transition<ExecutionStatus>[] = [
  { from: "not_started", to: "planning", roles: ["initiator", "admin"] },
  { from: "planning", to: "in_progress", roles: ["initiator", "admin"] },
  { from: "in_progress", to: "delayed", roles: ["initiator", "admin"] },
  { from: "delayed", to: "in_progress", roles: ["initiator", "admin"] },
  { from: "in_progress", to: "completed", roles: ["initiator", "admin"] },
  { from: "delayed", to: "completed", roles: ["initiator", "admin"] },
  { from: "completed", to: "final_report_submitted", roles: ["initiator"] },
  { from: "final_report_submitted", to: "final_report_approved", roles: ["admin"] },
  { from: "final_report_approved", to: "follow_up", roles: ["admin"] },
  { from: "not_started", to: "cancelled", roles: ["admin"] },
  { from: "planning", to: "cancelled", roles: ["admin"] },
  { from: "in_progress", to: "cancelled", roles: ["admin"] },
  { from: "delayed", to: "cancelled", roles: ["admin"] },
];

function can<S>(list: Transition<S>[], from: S, to: S, role: Role): boolean {
  return list.some((t) => t.from === from && t.to === to && t.roles.includes(role));
}

export function canChangeReview(from: ReviewStatus, to: ReviewStatus, role: Role): boolean {
  return can(reviewTransitions, from, to, role);
}

export function canChangeExecution(from: ExecutionStatus, to: ExecutionStatus, role: Role): boolean {
  return can(executionTransitions, from, to, role);
}

export function nextExecutionSteps(from: ExecutionStatus, role: Role): ExecutionStatus[] {
  return executionTransitions.filter((t) => t.from === from && t.roles.includes(role)).map((t) => t.to);
}

export const reviewStatusLabel: Record<ReviewStatus, string> = {
  draft: "Utkast",
  submitted: "Inskickat för granskning",
  changes_requested: "Komplettering krävs",
  approved: "Godkänt",
  rejected: "Avslaget",
};

export const executionStatusLabel: Record<ExecutionStatus, string> = {
  not_started: "Ej påbörjat",
  planning: "Under planering",
  in_progress: "Under genomförande",
  delayed: "Försenat",
  completed: "Färdigställt",
  final_report_submitted: "Slutrapport inskickad",
  final_report_approved: "Slutrapport godkänd",
  follow_up: "Under fortsatt uppföljning",
  cancelled: "Avbrutet",
};

export const fundingStatusLabel = {
  not_published: "Ej publicerat",
  upcoming: "Kommande",
  open: "Insamling pågår",
  minimum_reached: "Miniminivå nådd",
  goal_reached: "Fullfinansierat",
  cap_reached: "Finansieringstak nått",
  closed_funded: "Insamling avslutad",
  closed_unfunded: "Målet nåddes inte",
} as const;

export const COMPLETED_STATUSES: ExecutionStatus[] = [
  "completed",
  "final_report_submitted",
  "final_report_approved",
  "follow_up",
];

export function isCompleted(status: ExecutionStatus): boolean {
  return COMPLETED_STATUSES.includes(status);
}
