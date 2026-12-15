import {
  AGREEMENT_FORMS,
  AGREEMENT_LENGTHS,
  ALL_ITEMS,
  ALL_SECTIONS,
  AMOUNT_RANGES,
  ORIGINS,
  REASONS,
  RENEW,
  RETURN_QUESTIONS,
  RETURNS,
  SPONSOR_TYPES,
  answerText,
  itemAnswerText,
  optionLabel,
  returnItemId,
} from "./guide";
import { sizeBucket, SIZE_BUCKETS } from "./analysis";
import { activeSponsorships, returnsInUse, totalAmount } from "./sponsorships";
import type { InterviewRecord } from "./types";

/**
 * Tabeller för Excel-exporten. Ett översiktsblad med en rad per intervju,
 * och blad i långt format (sponsorskap, motprestationer, delfrågor, anteckningar) som går att pivotera direkt i Excel.
 */

type Cell = string | number | null;
export type ExportSheet = { name: string; rows: Cell[][]; widths?: number[] };

/** Text som börjar med =, +, - eller @ tolkas annars som formel i Excel. */
function txt(s: string | null | undefined): string {
  const v = (s ?? "").trim();
  return /^[=+\-@]/.test(v) ? `'${v}` : v;
}

const STATUS = { in_progress: "Påbörjad", completed: "Genomförd" } as const;
const krOf = (ore: number | null | undefined) => (ore === null || ore === undefined ? null : Math.round(ore / 100));

export function exportSheets(records: InterviewRecord[]): ExportSheet[] {
  const questions = ALL_SECTIONS.flatMap((s) => s.questions.map((q) => ({ ...q, section: s.title })));
  const items = ALL_ITEMS;

  const overview: Cell[][] = [
    [
      "Företag",
      "Kontaktperson",
      "Befattning",
      "Rollkategori",
      "Bransch",
      "Antal anställda",
      "Storlek",
      "Geografisk verksamhet",
      "Ort/region",
      "Datum",
      "Intervjuare",
      "Status",
      "Följ upp",
      "Antal sponsorskap",
      "Total sponsring per år (kr)",
      "Totalen uppskattad",
      "Motprestationer de får",
      ...items.map((it) => it.text === it.questionText ? it.text : `${it.questionText}: ${it.text}`),
      ...questions.map((q) => `Anteckning: ${q.text}`),
      "Övriga uppgifter",
      "Interna anteckningar",
      "Samlad bedömning / nästa steg",
      "Senast ändrad",
    ],
  ];
  const sponsorships: Cell[][] = [["Företag", "Bransch", "Sponsorskap", "Typ", "Beloppsspann", "Exakt belopp (kr)", "Avtal", "Längd", "Hur det kom till", "Varför", "Får tillbaka", "Värt pengarna 1–5", "Förnyar"]];
  const returns: Cell[][] = [["Företag", "Bransch", "Motprestation", ...RETURN_QUESTIONS.map((q) => q.text)]];
  const answers: Cell[][] = [["Företag", "Bransch", "Område", "Fråga", "Delfråga", "Svar"]];
  const notes: Cell[][] = [["Företag", "Bransch", "Område", "Fråga", "Anteckning", "Överhoppad"]];

  for (const r of records) {
    const a = r.answers;
    const c = a.company;
    const company = txt(c.name) || "Namnlöst företag";
    const active = activeSponsorships(a);
    const total = totalAmount(a);
    const used = returnsInUse(a);
    overview.push([
      company,
      txt(c.contactPerson),
      txt(c.roleTitle),
      txt(c.role),
      txt(c.industry),
      c.employees,
      SIZE_BUCKETS.find((b) => b.id === sizeBucket(c.employees))?.label ?? "",
      txt(c.geography),
      txt(c.location),
      c.date,
      txt(c.interviewer),
      STATUS[r.status],
      r.followUp ? "Ja" : "",
      active.length,
      krOf(total?.ore),
      total && !total.exact ? "Ja" : "",
      used.map((id) => optionLabel(RETURNS, id)).join(", "),
      ...items.map((it) => (a.skipped.includes(it.questionId) ? "" : itemAnswerText(a.choices, it.id))),
      ...questions.map((q) => (a.skipped.includes(q.id) ? "(överhoppad)" : txt(a.notes[q.id]))),
      txt(c.background),
      txt(r.internalNotes),
      txt(a.finalNotes),
      r.updatedAt.slice(0, 16).replace("T", " "),
    ]);

    active.forEach((s, i) => {
      sponsorships.push([
        company,
        txt(c.industry),
        txt(s.name) || `Sponsorskap ${i + 1}`,
        optionLabel(SPONSOR_TYPES, s.type),
        optionLabel(AMOUNT_RANGES, s.amountRange),
        krOf(s.amountOre),
        optionLabel(AGREEMENT_FORMS, s.agreement),
        optionLabel(AGREEMENT_LENGTHS, s.length),
        optionLabel(ORIGINS, s.origin),
        s.reasons.map((x) => optionLabel(REASONS, x)).join(", "),
        s.returns.map((x) => optionLabel(RETURNS, x)).join(", "),
        s.satisfaction,
        optionLabel(RENEW, s.renew),
      ]);
    });

    for (const rid of used) {
      returns.push([
        company,
        txt(c.industry),
        optionLabel(RETURNS, rid),
        ...RETURN_QUESTIONS.map((q) => {
          const v = a.choices[returnItemId(rid, q.key)] ?? [];
          if (v.length === 0) return null;
          if (q.key === "value") return Number(v[0]);
          return answerText({ text: q.text, kind: q.kind, options: q.options }, v);
        }),
      ]);
    }

    for (const q of questions) {
      const note = txt(a.notes[q.id]);
      const skipped = a.skipped.includes(q.id);
      if (note || skipped) notes.push([company, txt(c.industry), q.section, q.text, note, skipped ? "Ja" : ""]);
      if (skipped) continue;
      for (const it of items.filter((x) => x.questionId === q.id)) {
        const answer = itemAnswerText(a.choices, it.id);
        if (answer) answers.push([company, txt(c.industry), q.section, q.text, it.text, answer]);
      }
    }
  }

  return [
    { name: "Intervjuer", rows: overview, widths: [28, 22, 22, 20, 24, 12, 22, 18, 18, 12, 18, 12, 10, 12, 16, 12, 50] },
    { name: "Sponsorskap", rows: sponsorships, widths: [28, 24, 28, 22, 22, 14, 18, 14, 24, 50, 60, 14, 10] },
    { name: "Motprestationer", rows: returns, widths: [28, 24, 40, 14, 50, 14, 14] },
    { name: "Delfrågor", rows: answers, widths: [28, 24, 24, 50, 40, 50] },
    { name: "Anteckningar", rows: notes, widths: [28, 24, 24, 50, 80, 12] },
  ];
}

export function exportFileName(records: InterviewRecord[], today: string): string {
  if (records.length === 1) {
    const slug = (records[0].answers.company.name || "intervju")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    return `avtryck-intervju-${slug || "intervju"}-${today}.xlsx`;
  }
  return `avtryck-foretagsintervjuer-${today}.xlsx`;
}
