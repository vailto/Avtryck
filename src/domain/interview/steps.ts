import {
  DEEPEN_SECTION,
  DRIVERS_SECTION,
  ENGAGEMENT_SECTION,
  FINANCE_SECTION,
  NETWORK_SECTION,
  OFFERING_AREAS,
  SCENARIO_SECTION,
  CLOSING_SECTION,
  VALUE_SECTION,
  WTP_SECTION,
  type AreaId,
  type GuideSection,
} from "./guide";

/**
 * Intervjuns steg i ordning. Poängsättningen delas upp i ett delsteg per huvudområde
 * så att varje skärm går att överblicka utan mycket scroll.
 */
export type InterviewStep =
  | { kind: "company"; group: string }
  | { kind: "section"; group: string; section: GuideSection }
  | { kind: "ratings"; group: string; areaId: AreaId; part: number; parts: number }
  | { kind: "priority"; group: string }
  | { kind: "wtp"; group: string; section: GuideSection }
  | { kind: "scenarios"; group: string; section: GuideSection }
  | { kind: "summary"; group: string };

export const INTERVIEW_STEPS: InterviewStep[] = [
  { kind: "company", group: "Företaget" },
  { kind: "section", group: DRIVERS_SECTION.title, section: DRIVERS_SECTION },
  // Fördjupningen hör till samma område i progressindikatorn.
  { kind: "section", group: DRIVERS_SECTION.title, section: DEEPEN_SECTION },
  { kind: "section", group: VALUE_SECTION.title, section: VALUE_SECTION },
  { kind: "section", group: FINANCE_SECTION.title, section: FINANCE_SECTION },
  { kind: "section", group: ENGAGEMENT_SECTION.title, section: ENGAGEMENT_SECTION },
  ...OFFERING_AREAS.map(
    (a, i): InterviewStep => ({ kind: "ratings", group: "Poängsättning av motprestationer", areaId: a.id, part: i + 1, parts: OFFERING_AREAS.length }),
  ),
  { kind: "section", group: NETWORK_SECTION.title, section: NETWORK_SECTION },
  { kind: "priority", group: "Prioritering av kundvärde" },
  { kind: "wtp", group: WTP_SECTION.title, section: WTP_SECTION },
  { kind: "scenarios", group: SCENARIO_SECTION.title, section: SCENARIO_SECTION },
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
