/**
 * Sammanställning av intervjuerna enligt mall 2. Rena funktioner.
 *
 * Allt redovisas som antal av hur många som fick frågan ("3 av 5"), eftersom underlaget är litet.
 * "Annat", "Vet ej" och "inte besvarat" hålls isär. En fråga som aldrig ställdes räknas inte i nämnaren.
 */
import { AMOUNT_RANGES } from "./guide";
import {
  DECISION_KINDS,
  GOT,
  IMPACTS,
  ITEM_BY_ID,
  NEEDS,
  OFFERS,
  OFFER_DETAIL,
  TEMPLATE_VERSION,
  offerLabel,
  offersFor,
  projectPositive,
  VIEWS,
  amountRangeId,
  firstChoice,
  hasExperience,
  isTwoPart,
  labelOf,
  mostValued,
  optionsOf,
  resolveAnswers,
  type Resolved,
} from "./template";
import type { InterviewRecord } from "./types";

export type Row = { id: string; label: string; count: number };
export type Tally = { asked: number; answered: number; rows: Row[] };

type Entry = { record: InterviewRecord; r: Resolved };

export function isCurrentTemplate(rec: InterviewRecord): boolean {
  return isTwoPart(rec.answers);
}

export function entriesOf(records: InterviewRecord[]): Entry[] {
  return records.filter(isCurrentTemplate).map((record) => ({ record, r: resolveAnswers(record.answers) }));
}

// ---------------------------------------------------------------------------
// Filter
// ---------------------------------------------------------------------------

export const SIZE_BUCKETS = [
  { id: "1-9", label: "1–9 anställda", min: 0, max: 9 },
  { id: "10-49", label: "10–49 anställda", min: 10, max: 49 },
  { id: "50-249", label: "50–249 anställda", min: 50, max: 249 },
  { id: "250+", label: "250 anställda eller fler", min: 250, max: Infinity },
] as const;

export function sizeBucket(employees: number | null): string | null {
  if (employees === null || !Number.isFinite(employees)) return null;
  return SIZE_BUCKETS.find((b) => employees >= b.min && employees <= b.max)?.id ?? null;
}

export const BUDGET_OPTIONS = AMOUNT_RANGES.map((x) => ({ id: x.id, label: x.label }));

export type AnalysisFilters = {
  industry?: string;
  size?: string;
  budget?: string;
  role?: string;
  geography?: string;
  decision?: string;
  /** "interview" eller "form" (enkät). */
  source?: string;
  includeInProgress?: boolean;
};

export function filterInterviews(records: InterviewRecord[], f: AnalysisFilters): InterviewRecord[] {
  return records.filter((rec) => {
    if (!isCurrentTemplate(rec)) return false;
    if (!f.includeInProgress && rec.status !== "completed") return false;
    const c = rec.answers.company;
    if (f.industry && c.industry !== f.industry) return false;
    if (f.role && c.role !== f.role) return false;
    if (f.geography && c.geography !== f.geography) return false;
    if (f.size && sizeBucket(c.employees) !== f.size) return false;
    if (f.source && (rec.source ?? "interview") !== f.source) return false;
    const r = f.budget || f.decision ? resolveAnswers(rec.answers) : null;
    if (f.budget && r && amountRangeId(rec.answers, r) !== f.budget) return false;
    if (f.decision && r && r.choices.decision_kind?.[0] !== f.decision) return false;
    return true;
  });
}

export const DECISION_FILTER = DECISION_KINDS;

// ---------------------------------------------------------------------------
// Räkning
// ---------------------------------------------------------------------------

/** Hur många fick frågan, hur många svarade och hur ofta varje alternativ valdes. */
export function tally(entries: Entry[], itemId: string, options?: { id: string; label: string }[]): Tally {
  const item = ITEM_BY_ID.get(itemId);
  const asked = entries.filter((e) => e.r.asked.has(itemId));
  const answered = asked.filter((e) => (e.r.choices[itemId]?.length ?? 0) > 0);
  const opts = options ?? (item ? (typeof item.options === "function" ? [] : item.options) : []);
  const counts = new Map<string, number>();
  for (const e of answered) for (const v of e.r.choices[itemId] ?? []) counts.set(v, (counts.get(v) ?? 0) + 1);
  // Alternativ som bara finns dynamiskt (t.ex. "betydde mest") får sin etikett från sitt eget svar.
  const known = new Map(opts.map((x) => [x.id, x.label]));
  for (const e of answered) {
    if (!item) break;
    for (const x of optionsOf(item, e.r.choices)) if (!known.has(x.id)) known.set(x.id, x.label);
  }
  const rows = [...known.entries()].map(([id, label]) => ({ id, label, count: counts.get(id) ?? 0 }));
  return { asked: asked.length, answered: answered.length, rows };
}

/** Rader sorterade efter antal; alternativ ingen valt tas bort. */
export function nonZero(t: Tally): Row[] {
  return t.rows.filter((r) => r.count > 0).sort((a, b) => b.count - a.count);
}

/** Det som betydde mest (valt eller enda nämnda). */
export function mostTally(entries: Entry[]): Tally {
  const asked = entries.filter((e) => e.r.views.has("got") && hasExperience(e.r.choices));
  const values = asked.map((e) => mostValued(e.r.choices)).filter((v): v is string => !!v);
  return {
    asked: asked.length,
    answered: values.length,
    rows: GOT.filter((g) => g.id !== "nothing").map((g) => ({ id: g.id, label: g.label, count: values.filter((v) => v === g.id).length })),
  };
}

/** Fick, använde och betydde mest per sak. */
export function valueToday(entries: Entry[]) {
  const got = tally(entries, "got");
  const used = tally(entries, "used", GOT);
  const most = mostTally(entries);
  return {
    asked: got.asked,
    answered: got.answered,
    rows: GOT.filter((g) => g.id !== "nothing")
      .map((g) => ({
        id: g.id,
        label: g.label,
        got: got.rows.find((x) => x.id === g.id)?.count ?? 0,
        used: used.rows.find((x) => x.id === g.id)?.count ?? 0,
        most: most.rows.find((x) => x.id === g.id)?.count ?? 0,
      }))
      .filter((x) => x.got > 0)
      .sort((a, b) => b.most - a.most || b.got - a.got),
    nothing: got.rows.find((x) => x.id === "nothing")?.count ?? 0,
  };
}

/** Hur det märktes, per sak som betydde mest. */
export function evidenceByMost(entries: Entry[]) {
  return GOT.filter((g) => g.id !== "nothing")
    .map((g) => ({ id: g.id, label: g.label, tally: tally(entries, `evidence.${g.id}`) }))
    .filter((x) => x.tally.asked > 0);
}

// ---------------------------------------------------------------------------
// Produktinsikter: spontant behov, val efter visning och vad det skulle påverka
// ---------------------------------------------------------------------------

export type OfferInsight = {
  id: string;
  label: string;
  /** Nämndes spontant i en intervju, innan några alternativ visades. */
  spontaneous: number;
  spontaneousAsked: number;
  /** Valdes i enkätens lista över vad de saknade (alternativen syntes direkt). */
  stated: number;
  statedAsked: number;
  /** Fick det redan i dag (motsvarande sak i del 1). */
  gotToday: number;
  gotAsked: number;
  /** Valdes bland högst två efter visningen. */
  picked: number;
  /** Förstahandsval. */
  first: number;
  pickedAsked: number;
  /** Vad förstahandsvalet skulle påverka, bland dem som valt det först. */
  impacts: Row[];
  /** Vad förstahandsvalet betyder i praktiken. */
  details: Row[];
  /** Kortet finns i den nuvarande mallen (annars bara i äldre intervjuer). */
  current: boolean;
  /** Placering efter förstahandsval och sedan val. Delad placering får samma nummer. */
  rank: number;
  sharedRank: boolean;
};

/** Saker i del 1 som motsvarar ett erbjudande. */
export const GOT_FOR_OFFER: Record<string, string> = { followup: "feedback", visibility: "visibility", material: "material", network: "network", staff: "staff", event: "tickets" };

/** Spontana behov i del 1 som motsvarar ett exempel. Ett exempel utan motsvarighet visar inget spontant tal. */
export const NEEDS_FOR_OFFER: Record<string, string[]> = {
  followup: ["followup"],
  visibility: ["visibility"],
  material: ["material"],
  sustainability: ["sustainability"],
  finance: ["finance"],
  event: ["network", "staff", "customers"],
  network: ["network"],
  staff: ["staff"],
};

export function offerInsights(entries: Entry[]): OfferInsight[] {
  const needAsked = entries.filter((e) => e.r.asked.has("more_wanted"));
  const needAll = needAsked.filter((e) => (e.r.choices.more_wanted?.length ?? 0) > 0);
  // Intervju och enkät räknas var för sig: bara intervjusvaren är spontana.
  const needAnswered = needAll.filter((e) => e.record.source !== "form");
  const needForm = needAll.filter((e) => e.record.source === "form");
  const gotAsked = entries.filter((e) => (e.r.choices.got?.length ?? 0) > 0);
  const pickedAll = entries.filter((e) => (e.r.choices.offers_picked?.length ?? 0) > 0);
  // Ett kort räknas bara bland dem som faktiskt fick se det (korten skiljer sig mellan mall 2 och 3).
  const shownTo = (offerId: string) => (e: Entry) => offersFor(e.record.answers.version).some((x) => x.id === offerId);
  const rows = OFFERS.filter((offer) => offer.versions.includes(TEMPLATE_VERSION) || pickedAll.some(shownTo(offer.id))).map((offer) => {
    const pickedAsked = pickedAll.filter(shownTo(offer.id));
    const needIds = NEEDS_FOR_OFFER[offer.id] ?? [];
    const firstOnes = pickedAsked.filter((e) => firstChoice(e.r.choices) === offer.id);
    const impactCounts = IMPACTS.map((x) => ({ id: x.id, label: x.label, count: firstOnes.filter((e) => e.r.choices.impact?.[0] === x.id).length }));
    const detailOpts = OFFER_DETAIL[offer.id] ? [...OFFER_DETAIL[offer.id].options, { id: "other", label: "Annat" }, { id: "unknown", label: "Vet ej" }] : [];
    const details = detailOpts.map((x) => ({ id: x.id, label: x.label, count: firstOnes.filter((e) => (e.r.choices[`detail.${offer.id}`] ?? []).includes(x.id)).length }));
    const gotId = GOT_FOR_OFFER[offer.id];
    return {
      id: offer.id,
      label: offerLabel(offer.id),
      spontaneous: needIds.length ? needAnswered.filter((e) => (e.r.choices.more_wanted ?? []).some((n) => needIds.includes(n))).length : 0,
      spontaneousAsked: needIds.length ? needAnswered.length : 0,
      stated: needIds.length ? needForm.filter((e) => (e.r.choices.more_wanted ?? []).some((n) => needIds.includes(n))).length : 0,
      statedAsked: needIds.length ? needForm.length : 0,
      current: offer.versions.includes(TEMPLATE_VERSION),
      gotToday: gotId ? gotAsked.filter((e) => (e.r.choices.got ?? []).includes(gotId)).length : 0,
      gotAsked: gotId ? gotAsked.length : 0,
      picked: pickedAsked.filter((e) => (e.r.choices.offers_picked ?? []).includes(offer.id)).length,
      first: firstOnes.length,
      pickedAsked: pickedAsked.length,
      impacts: impactCounts.filter((x) => x.count > 0),
      details: details.filter((x) => x.count > 0).sort((a, b) => b.count - a.count),
      rank: 0,
      sharedRank: false,
    };
  }).sort((a, b) => b.first - a.first || b.picked - a.picked);
  // Delade placeringar: samma antal förstahandsval och val ger samma placering.
  rows.forEach((row, i) => {
    const prev = rows[i - 1];
    row.rank = prev && prev.first === row.first && prev.picked === row.picked ? prev.rank : i + 1;
  });
  for (const row of rows) row.sharedRank = rows.filter((x) => x.rank === row.rank).length > 1;
  return rows;
}

/** Valen som inte är ett erbjudande. De har olika betydelse och redovisas var för sig. */
export function optOuts(entries: Entry[]) {
  const asked = entries.filter((e) => (e.r.choices.offers_picked?.length ?? 0) > 0);
  const count = (id: string) => asked.filter((e) => (e.r.choices.offers_picked ?? []).includes(id)).length;
  return {
    asked: asked.length,
    justContribute: count("just_contribute"),
    noneRelevant: count("none_relevant"),
    somethingElse: count("something_else"),
  };
}

/** Gäller intresset projektet, något Avtryck tillför eller båda? */
export function projectVsOffers(entries: Entry[]) {
  const both = entries.filter((e) => projectPositive(e.r.choices) !== null && e.r.choices.offers_picked);
  const positive = (e: Entry) => projectPositive(e.r.choices) === true;
  const wantsOffer = (e: Entry) => !!firstChoice(e.r.choices);
  const cell = (p: boolean, w: boolean) => both.filter((e) => positive(e) === p && wantsOffer(e) === w).length;
  return {
    n: both.length,
    projectAndOffer: cell(true, true),
    projectOnly: cell(true, false),
    offerOnly: cell(false, true),
    neither: cell(false, false),
  };
}

/** Vad företagen saknade, med hur många som fick frågan, uppdelat på intervju (spontant) och enkät (valt i listan). */
export function spontaneousNeeds(entries: Entry[]) {
  const interview = entries.filter((e) => e.record.source !== "form");
  const form = entries.filter((e) => e.record.source === "form");
  return {
    needs: tally(interview, "more_wanted", NEEDS),
    why: tally(interview, "missing_why"),
    formNeeds: tally(form, "more_wanted", NEEDS),
    formWhy: tally(form, "missing_why"),
  };
}

/** Citat ("Deras egna ord") för en vy. */
export function quotes(entries: Entry[], viewIds: string[]): { company: string; view: string; text: string; id: string }[] {
  return entries.flatMap((e) =>
    viewIds
      .map((v) => ({ v, text: (e.record.answers.notes[v] ?? "").trim() }))
      .filter((x) => x.text && e.r.views.has(x.v))
      .map((x) => ({ id: `${e.record.id}-${x.v}`, company: e.record.answers.company.name || "Namnlöst företag", view: VIEWS.find((v) => v.id === x.v)?.title ?? x.v, text: x.text })),
  );
}

export function decisionLabel(id: string): string {
  return labelOf(DECISION_KINDS, id);
}
