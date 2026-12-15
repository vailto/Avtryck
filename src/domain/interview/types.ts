import type { Ore } from "@/domain/money";
import type { AreaId } from "./guide";

/** 1–5 enligt skalan i intervjuguiden, eller "na" för Ej relevant (räknas inte i snitt). */
export type Rating = 1 | 2 | 3 | 4 | 5 | "na";

/** Betalningsvilja för en tjänst. Obesvarad tjänst saknas helt i objektet. */
export type WtpAnswer = { kind: "amount"; ore: Ore } | { kind: "zero" } | { kind: "unknown" };

export type CompanyInfo = {
  name: string;
  contactPerson: string;
  /** Befattning som den intervjuade själv beskriver den. */
  roleTitle: string;
  /** Rollkategori för filtrering i analysen (se ROLES). */
  role: string;
  industry: string;
  employees: number | null;
  /** Lokalt, regionalt, nationellt eller internationellt (se GEOGRAPHIES). */
  geography: string;
  /** Ort eller region, fritext. */
  location: string;
  /** ÅÅÅÅ-MM-DD */
  date: string;
  interviewer: string;
  annualBudgetOre: Ore | null;
  background: string;
};

export type InterviewAnswers = {
  company: CompanyInfo;
  /** Anteckning per huvudfråga. */
  notes: Record<string, string>;
  /** Strukturerade val per huvudfråga (id:n från frågans ChoiceSpec). */
  choices: Record<string, string[]>;
  /** Frågor som intervjuaren medvetet hoppat över. Räknas aldrig som svar. */
  skipped: string[];
  ratings: Record<string, Rating>;
  /** Valfri kommentar per motprestation, visas när man klickar på motprestationen i analysen. */
  ratingComments: Record<string, string>;
  /** Tre viktigaste motprestationerna i prioritetsordning, null om ej valt. */
  top3: [string | null, string | null, string | null];
  /** 100 poäng fördelade på de fem huvudområdena. */
  areaPoints: Partial<Record<AreaId, number>>;
  canDoWithout: string[];
  missingOfferings: string;
  priorityNotes: string;
  wtp: Record<string, WtpAnswer>;
  wtpNotes: string;
  finalNotes: string;
};

export type InterviewStatus = "in_progress" | "completed";

export type InterviewRecord = {
  id: string;
  status: InterviewStatus;
  answers: InterviewAnswers;
  /** Interna anteckningar, inte en del av intervjun. */
  internalNotes: string;
  followUp: boolean;
  /** Steget intervjuaren senast var på, så att en påbörjad intervju kan fortsätta där den slutade. */
  step: number;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
};

export function emptyAnswers(today: string): InterviewAnswers {
  return {
    company: {
      name: "",
      contactPerson: "",
      roleTitle: "",
      role: "",
      industry: "",
      employees: null,
      geography: "",
      location: "",
      date: today,
      interviewer: "",
      annualBudgetOre: null,
      background: "",
    },
    notes: {},
    choices: {},
    skipped: [],
    ratings: {},
    ratingComments: {},
    top3: [null, null, null],
    areaPoints: {},
    canDoWithout: [],
    missingOfferings: "",
    priorityNotes: "",
    wtp: {},
    wtpNotes: "",
    finalNotes: "",
  };
}

/**
 * Fyller i fält som saknas i äldre sparade svar, så att gränssnittet och analysen alltid får en komplett struktur.
 */
export function normalizeAnswers(raw: unknown, today: string): InterviewAnswers {
  const base = emptyAnswers(today);
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Partial<InterviewAnswers>;
  const top = Array.isArray(r.top3) ? r.top3 : [];
  return {
    ...base,
    ...r,
    company: { ...base.company, ...(r.company ?? {}) },
    notes: r.notes ?? {},
    choices: r.choices ?? {},
    skipped: Array.isArray(r.skipped) ? r.skipped : [],
    ratings: r.ratings ?? {},
    ratingComments: r.ratingComments ?? {},
    top3: [top[0] ?? null, top[1] ?? null, top[2] ?? null],
    areaPoints: r.areaPoints ?? {},
    canDoWithout: Array.isArray(r.canDoWithout) ? r.canDoWithout : [],
    wtp: r.wtp ?? {},
  };
}
