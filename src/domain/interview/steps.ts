import { CLOSING_SECTION, MISSING_SECTION, OFFERS_SECTION, TODAY_SECTION, WHOLE_SECTION, type GuideSection } from "./guide";

/** Intervjuns steg i ordning. */
export type InterviewStep =
  | { kind: "company"; group: string }
  | { kind: "today"; group: string; section: GuideSection }
  | { kind: "returns"; group: string; section: GuideSection }
  | { kind: "section"; group: string; section: GuideSection }
  | { kind: "offers"; group: string; section: GuideSection }
  | { kind: "summary"; group: string };

export const INTERVIEW_STEPS: InterviewStep[] = [
  { kind: "company", group: "Företaget" },
  { kind: "today", group: "Nuläge", section: TODAY_SECTION },
  { kind: "returns", group: "Vad fungerar?", section: MISSING_SECTION },
  { kind: "offers", group: OFFERS_SECTION.title, section: OFFERS_SECTION },
  { kind: "section", group: WHOLE_SECTION.title, section: WHOLE_SECTION },
  { kind: "section", group: CLOSING_SECTION.title, section: CLOSING_SECTION },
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
