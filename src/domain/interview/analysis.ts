/**
 * Sammanställning av företagsintervjuerna. Rena funktioner utan sidoeffekter.
 *
 * Grundregel: obesvarade frågor, överhoppade frågor och "Ej relevant" räknas aldrig som noll.
 * Varje resultat bär med sig antalet svar (n) som det bygger på.
 */
import type { Ore } from "@/domain/money";
import {
  ALL_OFFERINGS,
  AREA_BY_ID,
  ITEM_BY_ID,
  ITEM_IDS,
  OFFERING_AREAS,
  QUESTION_BY_ID,
  WTP_SERVICES,
  answerOptions,
  itemVisible,
  type AnswerKind,
  type AreaId,
} from "./guide";
import type { InterviewRecord, Rating } from "./types";

// ---------------------------------------------------------------------------
// Grupperingar för filter
// ---------------------------------------------------------------------------

export const SIZE_BUCKETS = [
  { id: "1-9", label: "1–9 anställda", min: 0, max: 9 },
  { id: "10-49", label: "10–49 anställda", min: 10, max: 49 },
  { id: "50-249", label: "50–249 anställda", min: 50, max: 249 },
  { id: "250+", label: "250 anställda eller fler", min: 250, max: Infinity },
] as const;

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
  /** Skäl till att sponsra (från nulägesfrågan). */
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
    if (f.budget && budgetBucket(c.annualBudgetOre) !== f.budget) return false;
    if (f.reason && !(r.answers.choices[ITEM_IDS.reasons] ?? []).includes(f.reason)) return false;
    return true;
  });
}

// ---------------------------------------------------------------------------
// Hjälpfunktioner
// ---------------------------------------------------------------------------

function isScore(r: Rating | undefined): r is 1 | 2 | 3 | 4 | 5 {
  return typeof r === "number" && r >= 1 && r <= 5;
}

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

// ---------------------------------------------------------------------------
// Poängsättning av motprestationer
// ---------------------------------------------------------------------------

export type OfferingStat = {
  id: string;
  label: string;
  areaId: AreaId;
  /** Antal som gett 1–5. */
  n: number;
  mean: number | null;
  /** Antal per poäng 1–5. */
  distribution: [number, number, number, number, number];
  notRelevant: number;
  /** Andel av n som gett 4 eller 5. */
  shareHigh: number | null;
  top3Count: number;
  canDoWithoutCount: number;
};

export function offeringStats(records: InterviewRecord[]): OfferingStat[] {
  return ALL_OFFERINGS.map((o) => {
    const scores: number[] = [];
    const distribution: [number, number, number, number, number] = [0, 0, 0, 0, 0];
    let notRelevant = 0;
    let top3Count = 0;
    let canDoWithoutCount = 0;
    for (const r of records) {
      const v = r.answers.ratings[o.id];
      if (isScore(v)) {
        scores.push(v);
        distribution[v - 1] += 1;
      } else if (v === "na") notRelevant += 1;
      if (r.answers.top3.includes(o.id)) top3Count += 1;
      if (r.answers.canDoWithout.includes(o.id)) canDoWithoutCount += 1;
    }
    const high = distribution[3] + distribution[4];
    return {
      id: o.id,
      label: o.label,
      areaId: o.areaId,
      n: scores.length,
      mean: mean(scores),
      distribution,
      notRelevant,
      shareHigh: scores.length ? high / scores.length : null,
      top3Count,
      canDoWithoutCount,
    };
  });
}

/** Alla motprestationer sorterade efter snittpoäng. De utan svar hamnar sist. */
export function rankOfferings(stats: OfferingStat[]): OfferingStat[] {
  return [...stats].sort((a, b) => {
    if (a.mean === null && b.mean === null) return a.label.localeCompare(b.label, "sv");
    if (a.mean === null) return 1;
    if (b.mean === null) return -1;
    return b.mean - a.mean || b.n - a.n;
  });
}

export type AreaStat = { id: AreaId; title: string; mean: number | null; n: number };

/**
 * Snitt per huvudområde. Först räknas varje intervjus snitt inom området (bara besvarade 1–5),
 * sedan tas snittet av dessa, så att ett företag som besvarat fler rader inte väger tyngre.
 */
export function areaStats(records: InterviewRecord[]): AreaStat[] {
  return OFFERING_AREAS.map((area) => {
    const perInterview: number[] = [];
    for (const r of records) {
      const vals = area.offerings.map((o) => r.answers.ratings[o.id]).filter(isScore);
      const m = mean(vals);
      if (m !== null) perInterview.push(m);
    }
    return { id: area.id, title: area.title, mean: mean(perInterview), n: perInterview.length };
  });
}

/** Ett företags egna snitt per område, för sammanfattningen efter varje intervju. */
export function interviewAreaMeans(r: InterviewRecord): AreaStat[] {
  return areaStats([r]);
}

// ---------------------------------------------------------------------------
// Prioritering
// ---------------------------------------------------------------------------

export type Top3Stat = { id: string; label: string; count: number; first: number; weighted: number };

/** Hur ofta varje motprestation valts i topp tre. Viktat: förstaplats 3, andra 2, tredje 1. */
export function top3Stats(records: InterviewRecord[]): { items: Top3Stat[]; n: number } {
  const map = new Map<string, Top3Stat>();
  let n = 0;
  for (const r of records) {
    const picks = r.answers.top3;
    if (!picks.some(Boolean)) continue;
    n += 1;
    picks.forEach((id, i) => {
      if (!id) return;
      const o = ALL_OFFERINGS.find((x) => x.id === id);
      if (!o) return;
      const s = map.get(id) ?? { id, label: o.label, count: 0, first: 0, weighted: 0 };
      s.count += 1;
      if (i === 0) s.first += 1;
      s.weighted += 3 - i;
      map.set(id, s);
    });
  }
  const items = [...map.values()].sort((a, b) => b.weighted - a.weighted || b.count - a.count);
  return { items, n };
}

export function pointsTotal(points: Partial<Record<AreaId, number>>): number {
  return Object.values(points).reduce<number>((a, v) => a + (Number(v) || 0), 0);
}

/** En fördelning räknas bara om den är komplett, alltså summerar till exakt 100. */
export function hasValidPoints(points: Partial<Record<AreaId, number>>): boolean {
  const vals = Object.values(points).filter((v) => v !== undefined && v !== null);
  return vals.length > 0 && vals.every((v) => Number.isInteger(v) && v >= 0 && v <= 100) && pointsTotal(points) === 100;
}

export type PointsStat = { id: AreaId; title: string; mean: number | null };

export function areaPointsStats(records: InterviewRecord[]): { items: PointsStat[]; n: number } {
  const valid = records.filter((r) => hasValidPoints(r.answers.areaPoints));
  const items = OFFERING_AREAS.map((a) => ({
    id: a.id,
    title: a.title,
    mean: mean(valid.map((r) => r.answers.areaPoints[a.id] ?? 0)),
  }));
  return { items, n: valid.length };
}

// ---------------------------------------------------------------------------
// Betalningsvilja
// ---------------------------------------------------------------------------

export type WtpStat = {
  id: string;
  label: string;
  /** Antal som angett ett belopp eller 0 kr. "Vet ej" ingår inte. */
  n: number;
  unknown: number;
  /** Andel av n som vill betala mer än 0 kr. */
  shareWilling: number | null;
  /** Snitt i öre bland n (nollor ingår, "vet ej" ingår inte). */
  meanOre: number | null;
  medianOre: number | null;
  /** Snitt i öre bland dem som vill betala något. */
  meanWillingOre: number | null;
};

export function wtpStats(records: InterviewRecord[]): WtpStat[] {
  return WTP_SERVICES.map((s) => {
    const amounts: number[] = [];
    let unknown = 0;
    for (const r of records) {
      const a = r.answers.wtp[s.id];
      if (!a) continue;
      if (a.kind === "unknown") unknown += 1;
      else if (a.kind === "zero") amounts.push(0);
      else if (Number.isFinite(a.ore) && a.ore >= 0) amounts.push(a.ore);
    }
    const willing = amounts.filter((x) => x > 0);
    return {
      id: s.id,
      label: s.label,
      n: amounts.length,
      unknown,
      shareWilling: amounts.length ? willing.length / amounts.length : null,
      meanOre: mean(amounts),
      medianOre: median(amounts),
      meanWillingOre: mean(willing),
    };
  });
}

// ---------------------------------------------------------------------------
// Delfrågor som klickas i (nuläge, skäl, påståenden, nätverksintresse m.m.)
// ---------------------------------------------------------------------------

export type ItemStat = {
  itemId: string;
  text: string;
  kind: AnswerKind | undefined;
  /** Antal som svarat på delfrågan (dold, överhoppad eller obesvarad räknas inte). */
  n: number;
  options: { id: string; label: string; count: number; share: number }[];
  /** Snitt för skalor 1–5 (Vet ej räknas inte). */
  mean: number | null;
  /** Antal svar som ingår i snittet. */
  meanN: number;
};

/** Svaren på en delfråga, med n. Svar på delfrågor som inte visades (villkor ej uppfyllt) räknas inte. */
export function itemStats(records: InterviewRecord[], itemId: string): ItemStat {
  const it = ITEM_BY_ID.get(itemId);
  const options = it ? answerOptions(it) : [];
  const answered = records.filter(
    (r) => it && !isSkipped(r, it.questionId) && itemVisible(r.answers.choices, itemId) && (r.answers.choices[itemId]?.length ?? 0) > 0,
  );
  const n = answered.length;
  const scale = it?.kind === "agree5" || it?.kind === "scale5";
  const nums = scale
    ? answered.map((r) => Number(r.answers.choices[itemId]![0])).filter((v) => Number.isFinite(v) && v >= 1 && v <= 5)
    : [];
  return {
    itemId,
    text: it?.text ?? itemId,
    kind: it?.kind,
    n,
    options: options
      .map((o) => {
        const count = answered.filter((r) => r.answers.choices[itemId]!.includes(o.id)).length;
        return { id: o.id, label: o.label, count, share: n ? count / n : 0 };
      })
      .sort((a, b) => (it?.kind === "multi" ? b.count - a.count : 0)),
    mean: mean(nums),
    meanN: nums.length,
  };
}

/** Snitt för en delfråga med skala 1–5. */
export function scaleMean(records: InterviewRecord[], itemId: string): { mean: number | null; n: number } {
  const s = itemStats(records, itemId);
  return { mean: s.mean, n: s.meanN };
}

/** Andel som svarat ett visst alternativ, t.ex. Ja. */
export function optionShare(stat: ItemStat, optionId: string): number | null {
  if (!stat.n) return null;
  return (stat.options.find((o) => o.id === optionId)?.count ?? 0) / stat.n;
}

// ---------------------------------------------------------------------------
// Var mervärdet ska finnas: vad som skulle få företagen att öka sin sponsring
// ---------------------------------------------------------------------------

export type ValueAreaInsight = {
  id: AreaId;
  title: string;
  /** Antal som kan tänka sig att öka (Ja eller Kanske) och pekar ut området. */
  count: number;
  /** Andel av dem som kan tänka sig att öka och har valt områden. */
  share: number | null;
  /** Snittpoäng för området i poängsättningen. */
  ratingMean: number | null;
  /** Snitt av de 100 prioriteringspoängen. */
  pointsMean: number | null;
};

export function valueAreaInsights(records: InterviewRecord[]) {
  const willing = itemStats(records, ITEM_IDS.increaseWilling);
  const open = records.filter((r) => {
    const v = r.answers.choices[ITEM_IDS.increaseWilling]?.[0];
    return (v === "1" || v === "2") && !isSkipped(r, "drivers_increase");
  });
  const withAreas = open.filter((r) => (r.answers.choices[ITEM_IDS.increaseAreas]?.length ?? 0) > 0);
  const areas = areaStats(records);
  const points = areaPointsStats(records);
  const items: ValueAreaInsight[] = OFFERING_AREAS.map((a) => {
    const count = withAreas.filter((r) => r.answers.choices[ITEM_IDS.increaseAreas]!.includes(a.id)).length;
    return {
      id: a.id,
      title: a.title,
      count,
      share: withAreas.length ? count / withAreas.length : null,
      ratingMean: areas.find((x) => x.id === a.id)?.mean ?? null,
      pointsMean: points.items.find((x) => x.id === a.id)?.mean ?? null,
    };
  }).sort((x, y) => y.count - x.count || (y.ratingMean ?? 0) - (x.ratingMean ?? 0));
  return {
    willing,
    /** Andel som svarat Ja eller Kanske. */
    openShare: willing.n ? open.length / willing.n : null,
    openN: open.length,
    areasN: withAreas.length,
    size: itemStats(records, ITEM_IDS.increaseSize),
    items,
  };
}

// ---------------------------------------------------------------------------
// Sponsringsbudgetar
// ---------------------------------------------------------------------------

export function budgetStats(records: InterviewRecord[]) {
  const values = records.map((r) => r.answers.company.annualBudgetOre).filter((v): v is number => v !== null && Number.isFinite(v));
  return {
    n: values.length,
    medianOre: median(values),
    meanOre: mean(values),
    buckets: BUDGET_BUCKETS.map((b) => ({ id: b.id, label: b.label, count: values.filter((v) => budgetBucket(v) === b.id).length })),
  };
}

// ---------------------------------------------------------------------------
// Fritextsvar och drilldown
// ---------------------------------------------------------------------------

export type Quote = { interviewId: string; company: string; text: string; source: string };

/** Alla anteckningar på angivna frågor, med företagets namn. Tomma och överhoppade tas bort. */
export function notesFor(records: InterviewRecord[], questionIds: string[]): Quote[] {
  const out: Quote[] = [];
  for (const r of records) {
    for (const qid of questionIds) {
      const text = r.answers.notes[qid]?.trim();
      if (!text || isSkipped(r, qid)) continue;
      out.push({ interviewId: r.id, company: r.answers.company.name || "Namnlöst företag", text, source: QUESTION_BY_ID.get(qid)?.text ?? qid });
    }
  }
  return out;
}

/** Efterfrågade motprestationer som saknas i erbjudandet, ur prioriteringssteget och närliggande frågor. */
export function missingOfferingQuotes(records: InterviewRecord[]): Quote[] {
  const out: Quote[] = [];
  for (const r of records) {
    const t = r.answers.missingOfferings.trim();
    if (t) out.push({ interviewId: r.id, company: r.answers.company.name || "Namnlöst företag", text: t, source: "Motprestation som saknas" });
  }
  return [...out, ...notesFor(records, ["value_more", "drivers_increase", "closing_perfect_package"])];
}

export type OfferingDrilldown = {
  offering: { id: string; label: string; areaTitle: string };
  stat: OfferingStat;
  companies: {
    interviewId: string;
    company: string;
    industry: string;
    rating: 1 | 2 | 3 | 4 | 5;
    comment: string;
    inTop3: number | null;
  }[];
};

/** Företag som värderat en motprestation högt (4–5), med deras kommentarer. */
export function offeringDrilldown(records: InterviewRecord[], offeringId: string): OfferingDrilldown | null {
  const o = ALL_OFFERINGS.find((x) => x.id === offeringId);
  if (!o) return null;
  const stat = offeringStats(records).find((s) => s.id === offeringId)!;
  const companies = records
    .flatMap((r) => {
      const v = r.answers.ratings[offeringId];
      if (!isScore(v) || v < 4) return [];
      const pos = r.answers.top3.indexOf(offeringId);
      return [
        {
          interviewId: r.id,
          company: r.answers.company.name || "Namnlöst företag",
          industry: r.answers.company.industry,
          rating: v,
          comment: r.answers.ratingComments[offeringId]?.trim() ?? "",
          inTop3: pos >= 0 ? pos + 1 : null,
        },
      ];
    })
    .sort((a, b) => b.rating - a.rating || (a.inTop3 ?? 9) - (b.inTop3 ?? 9));
  return { offering: { id: o.id, label: o.label, areaTitle: AREA_BY_ID.get(o.areaId)!.title }, stat, companies };
}

// ---------------------------------------------------------------------------
// Produktinsikter: upplevt värde mot faktisk betalningsvilja
// ---------------------------------------------------------------------------

/** Gränser för klassningen. Beslutsunderlag, inte automatiska beslut. */
export const INSIGHT_THRESHOLDS = { highValue: 3.5, highWillingness: 0.5, minAnswers: 5 } as const;

export type InsightCategory = "premium" | "base" | "low_priority" | "explore" | "too_few";

export const INSIGHT_LABELS: Record<InsightCategory, { title: string; text: string }> = {
  premium: { title: "Potentiell premiumtjänst", text: "Högt kundvärde och hög betalningsvilja." },
  base: { title: "Del av grundpaketet", text: "Högt kundvärde men låg betalningsvilja. Bör övervägas som del av grundpaketet." },
  low_priority: { title: "Lägre utvecklingsprioritet", text: "Lågt kundvärde." },
  explore: { title: "Undersök vidare", text: "Lägre upplevt värde men en del vill ändå betala. Kan vara en nischtjänst." },
  too_few: { title: "För få svar", text: "För få jämförbara svar för att dra slutsatser." },
};

export type ServiceInsight = {
  id: string;
  label: string;
  /** Snitt av poängen på motprestationerna som tjänsten motsvarar, per intervju och sedan över intervjuer. */
  value: number | null;
  valueN: number;
  wtp: WtpStat;
  /** Antal intervjuer som har både värdering och betalningsvilja för tjänsten. */
  comparableN: number;
  category: InsightCategory;
};

export function serviceInsights(records: InterviewRecord[]): ServiceInsight[] {
  const wtp = wtpStats(records);
  return WTP_SERVICES.map((s, i) => {
    const perInterview: { id: string; m: number }[] = [];
    for (const r of records) {
      const vals = s.offeringIds.map((id) => r.answers.ratings[id]).filter(isScore);
      const m = mean(vals);
      if (m !== null) perInterview.push({ id: r.id, m });
    }
    const value = mean(perInterview.map((p) => p.m));
    const comparableN = perInterview.filter((p) => {
      const a = records.find((r) => r.id === p.id)!.answers.wtp[s.id];
      return a && a.kind !== "unknown";
    }).length;
    const w = wtp[i];
    let category: InsightCategory;
    const t = INSIGHT_THRESHOLDS;
    if (value === null || w.shareWilling === null || comparableN < t.minAnswers) category = "too_few";
    else if (value >= t.highValue && w.shareWilling >= t.highWillingness) category = "premium";
    else if (value >= t.highValue) category = "base";
    else if (w.shareWilling >= t.highWillingness) category = "explore";
    else category = "low_priority";
    return { id: s.id, label: s.label, value, valueN: perInterview.length, wtp: w, comparableN, category };
  });
}

/** Intresset för företagsnätverket, samlat från skalfrågan, poängsättningen och betalningsviljan. */
export function networkInsight(records: InterviewRecord[]) {
  const interest = scaleMean(records, ITEM_IDS.networkInterest);
  const area = areaStats(records).find((a) => a.id === "network")!;
  const membership = wtpStats(records).find((w) => w.id === "network_membership")!;
  const strong =
    interest.n >= INSIGHT_THRESHOLDS.minAnswers &&
    (interest.mean ?? 0) >= INSIGHT_THRESHOLDS.highValue &&
    (membership.shareWilling ?? 0) >= 0.3;
  return { interest, area, membership, strong };
}
