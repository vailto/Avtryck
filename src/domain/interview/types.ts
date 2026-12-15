import type { Ore } from "@/domain/money";

/** Mallen som nya intervjuer får. */
export const CURRENT_TEMPLATE_VERSION = 3;

/** Ett sponsorskap företaget har i dag, t.ex. en förening eller ett evenemang. */
export type Sponsorship = {
  id: string;
  /** Typ enligt SPONSOR_TYPES. */
  type: string | null;
  /** Namn på föreningen eller initiativet, valfritt. */
  name: string;
  /** Beloppsspann per år enligt AMOUNT_RANGES. */
  amountRange: string | null;
  /** Exakt belopp per år om företaget vill säga det. */
  amountOre: Ore | null;
  agreement: string | null;
  length: string | null;
  reasons: string[];
  /** Vad de får tillbaka, id:n från RETURNS. */
  returns: string[];
  /** Hur det kom till, enligt ORIGINS. */
  origin: string | null;
  /** Var det värt pengarna? 1–5. */
  satisfaction: number | null;
  /** Tänker de förnya? Enligt RENEW. */
  renew: string | null;
};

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
  /**
   * Intervjumallens version. 1 = den första mallen med sponsorskapskort och betygsbatterier,
   * 2 = samtalet i två delar, 3 = samma samtal med en konkret förfrågan i steg 7 och sju exempel i steg 8 (se template.ts). Sparade svar tolkas alltid utifrån sin egen mall.
   */
  version: number;
  company: CompanyInfo;
  /** Anteckning per huvudfråga. */
  notes: Record<string, string>;
  /** Klickade svar per delfråga (id från guiden, eller ret.<motprestation>.<nyckel>). */
  choices: Record<string, string[]>;
  /** Frågor som intervjuaren medvetet hoppat över. Räknas aldrig som svar. */
  skipped: string[];
  sponsorships: Sponsorship[];
  /** Samlad bedömning och nästa steg, skrivs på sammanfattningen. */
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
  /** "form" när svaren kommer från ett formulär som skickats som länk. */
  source: "interview" | "form";
  /** Nyckeln i formulärets länk. Visas bara för inloggade. */
  shareToken: string | null;
};

export function emptyAnswers(today: string): InterviewAnswers {
  return {
    version: CURRENT_TEMPLATE_VERSION,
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
    sponsorships: [],
    finalNotes: "",
  };
}

export function newSponsorship(id: string): Sponsorship {
  return { id, type: null, name: "", amountRange: null, amountOre: null, agreement: null, length: null, reasons: [], returns: [], origin: null, satisfaction: null, renew: null };
}

/**
 * Fyller i fält som saknas i äldre sparade svar, så att gränssnittet och analysen alltid får en komplett struktur.
 * Fält från tidigare versioner av intervjun (poängsättning, betalningsvilja m.m.) följer med orörda och sparas om.
 */
export function normalizeAnswers(raw: unknown, today: string): InterviewAnswers {
  const base = emptyAnswers(today);
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Partial<InterviewAnswers>;
  return {
    ...base,
    ...r,
    // Svar sparade före versionsmärkningen hör till den första mallen.
    version: typeof r.version === "number" ? r.version : 1,
    company: { ...base.company, ...(r.company ?? {}) },
    notes: r.notes ?? {},
    choices: r.choices ?? {},
    skipped: Array.isArray(r.skipped) ? r.skipped : [],
    sponsorships: Array.isArray(r.sponsorships) ? r.sponsorships.map((x, i) => ({ ...newSponsorship(`s${i + 1}`), ...x })) : [],
  };
}
