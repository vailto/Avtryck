import { VIEWS, PART_TITLES, activeViews, type View } from "./template";
import type { InterviewAnswers } from "./types";

/**
 * Intervjuns steg i mall 2: företaget, en vy per huvudfråga och sammanfattningen.
 * Steget sparas som index i INTERVIEW_STEPS. Vyer som inte gäller för svaren hoppas över vid navigering.
 */
export type InterviewStep = { kind: "company"; group: string } | { kind: "view"; group: string; view: View } | { kind: "summary"; group: string };

export const INTERVIEW_STEPS: InterviewStep[] = [
  { kind: "company", group: "Företaget" },
  ...VIEWS.map((view): InterviewStep => ({ kind: "view", group: PART_TITLES[view.part], view })),
  { kind: "summary", group: "Sammanfattning" },
];

/** Stegens grupper i ordning, för progressindikatorn. */
export const STEP_GROUPS: { title: string; firstStep: number; lastStep: number }[] = INTERVIEW_STEPS.reduce<
  { title: string; firstStep: number; lastStep: number }[]
>((acc, s, i) => {
  const last = acc[acc.length - 1];
  if (last && last.title === s.group) last.lastStep = i;
  else acc.push({ title: s.group, firstStep: i, lastStep: i });
  return acc;
}, []);

export function clampStep(step: number): number {
  if (!Number.isFinite(step)) return 0;
  return Math.min(Math.max(0, Math.floor(step)), INTERVIEW_STEPS.length - 1);
}

/** Index för de steg som gäller för svaren just nu. */
export function activeSteps(a: InterviewAnswers): number[] {
  const active = new Set(activeViews(a).map((v) => v.id));
  return INTERVIEW_STEPS.map((s, i) => (s.kind !== "view" || active.has(s.view.id) ? i : -1)).filter((i) => i >= 0);
}

/** Nästa eller föregående steg som gäller. */
export function neighbourStep(a: InterviewAnswers, step: number, dir: 1 | -1): number {
  const steps = activeSteps(a);
  if (dir === 1) return steps.find((i) => i > step) ?? step;
  return [...steps].reverse().find((i) => i < step) ?? step;
}
