/**
 * Sammanställning av företagsintervjuerna. Rena funktioner utan sidoeffekter.
 *
 * Grundregel: obesvarade frågor, överhoppade frågor och dolda delfrågor räknas aldrig som noll.
 * Varje resultat bär med sig antalet svar (n) som det bygger på.
 */
import type { Ore } from "@/domain/money";
import {
  AGREEMENT_FORMS,
  AGREEMENT_LENGTHS,
  AMOUNT_RANGES,
  OFFERS,
  OUTCOMES,
  BENEFITS,
  ORIGINS,
  RENEW,
  ITEM_BY_ID,
  ITEM_IDS,
  offerItemId,
  outcomeItemId,
  QUESTION_BY_ID,
  REASONS,
  RETURNS,
  SPONSOR_TYPES,
  answerOptions,
  itemVisible,
  optionLabel,
  type AnswerKind,
  type Option,
} from "./guide";
import { activeSponsorships, returnAnswer, returnsInUse, sponsorshipAmount, totalAmount } from "./sponsorships";
import type { InterviewRecord, Sponsorship } from "./types";

// ---------------------------------------------------------------------------
// Grupperingar för filter
// ---------------------------------------------------------------------------

export const SIZE_BUCKETS = [
  { id: "1-9", label: "1–9 anställda", min: 0, max: 9 },
  { id: "10-49", label: "10–49 anställda", min: 10, max: 49 },
  { id: "50-249", label: "50–249 anställda", min: 50, max: 249 },
  { id: "250+", label: "250 anställda eller fler", min: 250, max: Infinity },
] as const;

/** Grupper för företagets totala sponsring per år (exakta belopp eller mitten av spannen). */
export const BUDGET_BUCKETS = [
  { id: "lt50", label: "Under 50 000 kr", min: 0, max: 49_999_99 },
  { id: "50-199", label: "50 000–199 999 kr", min: 50_000_00, max: 199_999_99 },
  { id: "200-499", label: "200 000–499 999 kr", min: 200_000_00, max: 499_999_99 },
  { id: "500+", label: "500 000 kr eller mer", min: 500_000_00, max: Infinity },
] as const;

export function sizeBucket(employees: number | null): string | null {
  if (employees === null || !Number.isFinite(employees)) return null;
  return SIZE_BUCKETS.find((b) => employees >= b.min && employees <= b.max)?.id ?? null;
}

export function budgetBucket(ore: Ore | null): string | null {
  if (ore === null || !Number.isFinite(ore)) return null;
  return BUDGET_BUCKETS.find((b) => ore >= b.min && ore <= b.max)?.id ?? null;
}

export type AnalysisFilters = {
  industry?: string;
  size?: string;
  budget?: string;
  role?: string;
  geography?: string;
  /** Skäl till att sponsra, på något av företagets sponsorskap. */
  reason?: string;
  /** Ta med påbörjade intervjuer. Som standard räknas bara genomförda. */
  includeInProgress?: boolean;
};

export function filterInterviews(records: InterviewRecord[], f: AnalysisFilters): InterviewRecord[] {
  return records.filter((r) => {
    const c = r.answers.company;
    if (!f.includeInProgress && r.status !== "completed") return false;
    if (f.industry && c.industry !== f.industry) return false;
    if (f.role && c.role !== f.role) return false;
    if (f.geography && c.geography !== f.geography) return false;
    if (f.size && sizeBucket(c.employees) !== f.size) return false;
    if (f.budget && budgetBucket(totalAmount(r.answers)?.ore ?? null) !== f.budget) return false;
    if (f.reason && !activeSponsorships(r.answers).some((s) => s.reasons.includes(f.reason!))) return false;
    return true;
  });
}

// ---------------------------------------------------------------------------
// Hjälpfunktioner
// ---------------------------------------------------------------------------

export function mean(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

export function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

function isSkipped(r: InterviewRecord, questionId: string): boolean {
  return r.answers.skipped.includes(questionId);
}

function companyName(r: InterviewRecord): string {
  return r.answers.company.name.trim() || "Namnlöst företag";
}

function scoreOf(v: string[] | undefined): number | null {
  const n = Number(v?.[0]);
  return Number.isInteger(n) && n >= 1 && n <= 5 ? n : null;
}

export type Count = { id: string; label: string; count: number; share: number };

function countOptions(options: Option[], lists: string[][]): Count[] {
  const n = lists.length;
  return options.map((o) => {
    const count = lists.filter((l) => l.includes(o.id)).length;
    return { id: o.id, label: o.label, count, share: n ? count / n : 0 };
  });
}

// ---------------------------------------------------------------------------
// Klickade delfrågor (sponsrar ni idag, saknas, områden, krångel, scenario m.m.)
// ---------------------------------------------------------------------------

export type ItemStat = {
  itemId: string;
  text: string;
  kind: AnswerKind | undefined;
  /** Antal som svarat på delfrågan (dold, överhoppad eller obesvarad räknas inte). */
  n: number;
  options: Count[];
  /** Snitt för skalor 1–5 (Vet ej räknas inte). */
  mean: number | null;
  meanN: number;
};

/** Svaren på en delfråga, med n. Svar på delfrågor som inte visades räknas inte. */
export function itemStats(records: InterviewRecord[], itemId: string): ItemStat {
  const it = ITEM_BY_ID.get(itemId);
  const options = it ? answerOptions(it) : [];
  const answered = records.filter(
    (r) => it && !isSkipped(r, it.questionId) && itemVisible(r.answers.choices, itemId) && (r.answers.choices[itemId]?.length ?? 0) > 0,
  );
  const scale = it?.kind === "agree5" || it?.kind === "scale5";
  const nums = scale ? answered.map((r) => scoreOf(r.answers.choices[itemId])).filter((v): v is number => v !== null) : [];
  const counts = countOptions(
    options,
    answered.map((r) => r.answers.choices[itemId]!),
  );
  return {
    itemId,
    text: it?.text ?? itemId,
    kind: it?.kind,
    n: answered.length,
    options: it?.kind === "multi" ? [...counts].sort((a, b) => b.count - a.count) : counts,
    mean: mean(nums),
    meanN: nums.length,
  };
}

/** Andel som svarat ett visst alternativ, t.ex. Ja. */
export function optionShare(stat: ItemStat, optionId: string): number | null {
  if (!stat.n) return null;
  return (stat.options.find((o) => o.id === optionId)?.count ?? 0) / stat.n;
}

// ---------------------------------------------------------------------------
// Nuläge: sponsorskapen
// ---------------------------------------------------------------------------

export type SponsorshipRow = Sponsorship & { interviewId: string; company: string };

export function allSponsorships(records: InterviewRecord[]): SponsorshipRow[] {
  return records.flatMap((r) => activeSponsorships(r.answers).map((s) => ({ ...s, interviewId: r.id, company: companyName(r) })));
}

export function sponsorshipOverview(records: InterviewRecord[]) {
  const today = itemStats(records, ITEM_IDS.sponsorsToday);
  const rows = allSponsorships(records);
  const sponsoring = records.filter((r) => activeSponsorships(r.answers).length > 0);
  const totals = records.map((r) => totalAmount(r.answers)).filter((t): t is { ore: Ore; exact: boolean } => t !== null);
  const withType = rows.filter((s) => s.type);
  const withRange = rows.filter((s) => sponsorshipAmount(s));
  const withAgreement = rows.filter((s) => s.agreement);
  const withLength = rows.filter((s) => s.length);
  const withReasons = rows.filter((s) => s.reasons.length);
  const withOrigin = rows.filter((s) => s.origin);
  const withRenew = rows.filter((s) => s.renew);
  const sat = rows.map((s) => s.satisfaction).filter((v): v is number => typeof v === "number" && v >= 1 && v <= 5);
  // Spann per sponsorskap: exakta belopp sorteras in i det spann de hamnar i.
  const rangeOf = (s: Sponsorship) => {
    if (s.amountOre !== null) {
      const k = s.amountOre / 100;
      return AMOUNT_RANGES.find((r) => k >= r.minKr && (r.maxKr === null || k < r.maxKr))?.id ?? null;
    }
    return s.amountRange;
  };
  return {
    today,
    sponsorships: rows.length,
    companies: sponsoring.length,
    perCompany: sponsoring.length ? rows.length / sponsoring.length : null,
    totals: { n: totals.length, medianOre: median(totals.map((t) => t.ore)), meanOre: mean(totals.map((t) => t.ore)) },
    types: { n: withType.length, items: countOptions(SPONSOR_TYPES, withType.map((s) => [s.type!])) },
    ranges: { n: withRange.length, items: countOptions(AMOUNT_RANGES, withRange.map((s) => [rangeOf(s) ?? ""])) },
    agreements: { n: withAgreement.length, items: countOptions(AGREEMENT_FORMS, withAgreement.map((s) => [s.agreement!])) },
    lengths: { n: withLength.length, items: countOptions(AGREEMENT_LENGTHS, withLength.map((s) => [s.length!])) },
    reasons: { n: withReasons.length, items: countOptions(REASONS, withReasons.map((s) => s.reasons)).sort((a, b) => b.count - a.count) },
    /** Var det värt pengarna? 1–5 per sponsorskap. */
    satisfaction: { mean: mean(sat), n: sat.length },
    origins: { n: withOrigin.length, items: countOptions(ORIGINS, withOrigin.map((s) => [s.origin!])) },
    renew: { n: withRenew.length, items: countOptions(RENEW, withRenew.map((s) => [s.renew!])) },
  };
}

// ---------------------------------------------------------------------------
// Motprestationerna de får: hur vanliga, hur värdefulla, vilken nytta
// ---------------------------------------------------------------------------

export type ReturnStat = {
  id: string;
  label: string;
  /** Antal sponsorskap som ger motprestationen. */
  sponsorships: number;
  /** Antal företag som får den. */
  companies: number;
  /** Andel av företagen med sponsorskap som får den. */
  share: number | null;
  value: { mean: number | null; n: number; distribution: number[] };
  benefits: { n: number; items: Count[] };
  used: { yes: number | null; n: number };
  seen: { yes: number | null; n: number };
  /** Snittnöjdhet för sponsorskapen som ger motprestationen. */
  satisfaction: { mean: number | null; n: number };
};

function yesShare(lists: string[][]): { yes: number | null; n: number } {
  const answered = lists.filter((l) => l.length > 0);
  return { yes: answered.length ? answered.filter((l) => l[0] === "yes").length / answered.length : null, n: answered.length };
}

export function returnStats(records: InterviewRecord[]): ReturnStat[] {
  const sponsoring = records.filter((r) => activeSponsorships(r.answers).length > 0);
  const rows = allSponsorships(records);
  return RETURNS.filter((x) => x.id !== "nothing")
    .map((ret) => {
      const holders = records.filter((r) => returnsInUse(r.answers).includes(ret.id));
      const values = holders.map((r) => scoreOf(returnAnswer(r.answers, ret.id, "value"))).filter((v): v is number => v !== null);
      const benefitLists = holders.map((r) => returnAnswer(r.answers, ret.id, "benefit")).filter((l) => l.length > 0);
      const withIt = rows.filter((s) => s.returns.includes(ret.id));
      const sat = withIt.map((s) => s.satisfaction).filter((v): v is number => typeof v === "number" && v >= 1 && v <= 5);
      return {
        id: ret.id,
        label: ret.label,
        sponsorships: withIt.length,
        companies: holders.length,
        share: sponsoring.length ? holders.length / sponsoring.length : null,
        value: { mean: mean(values), n: values.length, distribution: [1, 2, 3, 4, 5].map((v) => values.filter((x) => x === v).length) },
        benefits: { n: benefitLists.length, items: countOptions(BENEFITS, benefitLists).sort((a, b) => b.count - a.count) },
        used: yesShare(holders.map((r) => returnAnswer(r.answers, ret.id, "used"))),
        seen: yesShare(holders.map((r) => returnAnswer(r.answers, ret.id, "seen"))),
        satisfaction: { mean: mean(sat), n: sat.length },
      };
    })
    .sort((a, b) => b.companies - a.companies || (b.value.mean ?? 0) - (a.value.mean ?? 0));
}

/** Vilken nytta företagen ser, summerat över alla motprestationer. Ett företag räknas en gång per nytta. */
export function benefitStats(records: InterviewRecord[]): { n: number; items: Count[] } {
  const lists = records
    .map((r) => [...new Set(returnsInUse(r.answers).flatMap((rid) => returnAnswer(r.answers, rid, "benefit")))])
    .filter((l) => l.length > 0);
  return { n: lists.length, items: countOptions(BENEFITS, lists).sort((a, b) => b.count - a.count) };
}

export type ReturnDrilldown = {
  stat: ReturnStat;
  companies: {
    interviewId: string;
    company: string;
    industry: string;
    from: string[];
    value: number | null;
    benefits: string[];
    used: string;
    seen: string;
    note: string;
  }[];
};

const YPN: Record<string, string> = { yes: "Ja", partly: "Delvis", no: "Nej" };

/** Företagen som får en motprestation, högst värderade först. */
export function returnDrilldown(records: InterviewRecord[], returnId: string): ReturnDrilldown | null {
  const stat = returnStats(records).find((s) => s.id === returnId);
  if (!stat) return null;
  const companies = records
    .filter((r) => returnsInUse(r.answers).includes(returnId))
    .map((r) => ({
      interviewId: r.id,
      company: companyName(r),
      industry: r.answers.company.industry,
      from: activeSponsorships(r.answers)
        .filter((s) => s.returns.includes(returnId))
        .map((s) => s.name.trim() || optionLabel(SPONSOR_TYPES, s.type) || "Sponsorskap"),
      value: scoreOf(returnAnswer(r.answers, returnId, "value")),
      benefits: returnAnswer(r.answers, returnId, "benefit").map((b) => optionLabel(BENEFITS, b)),
      used: YPN[returnAnswer(r.answers, returnId, "used")[0] ?? ""] ?? "",
      seen: YPN[returnAnswer(r.answers, returnId, "seen")[0] ?? ""] ?? "",
      note: r.answers.notes.missing?.trim() ?? "",
    }))
    .sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
  return { stat, companies };
}

// ---------------------------------------------------------------------------
// Vad vill ni få ut? Hur viktiga olika resultat är för företagen
// ---------------------------------------------------------------------------

export type OutcomeStat = {
  id: string;
  label: string;
  mean: number | null;
  /** Antal värderingar 1–5 (Vet ej och överhoppat räknas inte). */
  n: number;
  distribution: number[];
  unknown: number;
  /** Andel som gett 4 eller 5. */
  shareHigh: number | null;
  /** Antal som valt den bland sina tre viktigaste. */
  top3: number;
  /** Antal som sagt att den spelar minst roll. */
  least: number;
};

/** Snitt, fördelning och topp tre för en lista frågor på skala 1–5 (resultat eller erbjudanden). */
function scaleListStats(
  records: InterviewRecord[],
  list: { id: string; label: string }[],
  itemId: (id: string) => string,
  questionPrefix: string,
  top3ItemId: string,
  top3QuestionId: string,
  leastItemId?: string,
): { items: OutcomeStat[]; top3N: number } {
  const top3Lists = records
    .filter((r) => !isSkipped(r, top3QuestionId))
    .map((r) => r.answers.choices[top3ItemId] ?? [])
    .filter((l) => l.length > 0);
  const items = list
    .map((o) => {
      const answered = records.filter((r) => !isSkipped(r, `${questionPrefix}${o.id}`));
      const values = answered.map((r) => scoreOf(r.answers.choices[itemId(o.id)])).filter((v): v is number => v !== null);
      return {
        id: o.id,
        label: o.label,
        mean: mean(values),
        n: values.length,
        distribution: [1, 2, 3, 4, 5].map((v) => values.filter((x) => x === v).length),
        unknown: answered.filter((r) => r.answers.choices[itemId(o.id)]?.[0] === "unknown").length,
        shareHigh: values.length ? values.filter((v) => v >= 4).length / values.length : null,
        top3: top3Lists.filter((l) => l.includes(o.id)).length,
        least: leastItemId ? records.filter((r) => !isSkipped(r, "outcome_least") && r.answers.choices[leastItemId]?.[0] === o.id).length : 0,
      };
    })
    .sort((x, y) => (y.mean ?? -1) - (x.mean ?? -1) || y.top3 - x.top3);
  return { items, top3N: top3Lists.length };
}

export function outcomeStats(records: InterviewRecord[]) {
  return scaleListStats(records, OUTCOMES, outcomeItemId, "outcome_", ITEM_IDS.top3, "outcome_top3", ITEM_IDS.least);
}

/** Hur företagen värderar det som visas som möjligt att få (efter de spontana svaren). */
export function offerStats(records: InterviewRecord[]) {
  return scaleListStats(records, OFFERS, offerItemId, "offer_", ITEM_IDS.offerTop3, "offer_top3");
}

// ---------------------------------------------------------------------------
// Belopp
// ---------------------------------------------------------------------------

export function budgetStats(records: InterviewRecord[]) {
  const values = records.map((r) => totalAmount(r.answers)?.ore).filter((v): v is number => v !== undefined && Number.isFinite(v));
  return {
    n: values.length,
    medianOre: median(values),
    meanOre: mean(values),
    buckets: BUDGET_BUCKETS.map((b) => ({ id: b.id, label: b.label, count: values.filter((v) => budgetBucket(v) === b.id).length })),
  };
}

// ---------------------------------------------------------------------------
// Fritextsvar
// ---------------------------------------------------------------------------

export type Quote = { interviewId: string; company: string; text: string; source: string };

/** Alla anteckningar på angivna frågor, med företagets namn. Tomma och överhoppade tas bort. */
export function notesFor(records: InterviewRecord[], questionIds: string[]): Quote[] {
  const out: Quote[] = [];
  for (const r of records) {
    for (const qid of questionIds) {
      const text = r.answers.notes[qid]?.trim();
      if (!text || isSkipped(r, qid)) continue;
      out.push({ interviewId: r.id, company: companyName(r), text, source: QUESTION_BY_ID.get(qid)?.text ?? qid });
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Produktinsikter: hur vanlig en motprestation är i förhållande till hur värdefull den upplevs
// ---------------------------------------------------------------------------

export const INSIGHT_THRESHOLDS = {
  /** Snittvärde 1–5 som räknas som högt. */
  highValue: 3.5,
  /** Andel av företagen med sponsorskap som räknas som vanligt. */
  common: 0.4,
  /** Minsta antal värderingar för att klassa en motprestation. */
  minAnswers: 3,
};

export type InsightCategory = "core" | "habit" | "opportunity" | "low" | "too_few";

export const INSIGHT_LABELS: Record<InsightCategory, { title: string; text: string }> = {
  core: { title: "Kärnvärde", text: "Vanligt och värdefullt. Gör det ännu bättre." },
  habit: { title: "Vana snarare än värde", text: "Vanligt men lågt värde. Kan bytas mot något bättre." },
  opportunity: { title: "Möjlighet", text: "Ovanligt men värdefullt för dem som har det. Kan erbjudas fler." },
  low: { title: "Låg prioritet", text: "Ovanligt och lågt värde." },
  too_few: { title: "För få svar", text: `Färre än ${INSIGHT_THRESHOLDS.minAnswers} värderingar.` },
};

export function insightCategory(s: ReturnStat): InsightCategory {
  if (s.value.n < INSIGHT_THRESHOLDS.minAnswers || s.value.mean === null || s.share === null) return "too_few";
  const high = s.value.mean >= INSIGHT_THRESHOLDS.highValue;
  const common = s.share >= INSIGHT_THRESHOLDS.common;
  if (common) return high ? "core" : "habit";
  return high ? "opportunity" : "low";
}
