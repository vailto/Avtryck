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
import { GOT_FOR_OFFER, NEEDS_FOR_OFFER, sizeBucket, SIZE_BUCKETS } from "./insights";
import {
  offerLabel,
  offersFor,
  PART_TITLES,
  isTwoPart,
  VIEWS,
  amountText,
  answerLabel,
  contextOf,
  firstChoice,
  quotesOf,
  resolveAnswers,
  summaryLines,
  SOURCE_LABEL,
  textOf,
} from "./template";
import { activeSponsorships, returnsInUse, totalAmount } from "./sponsorships";
import type { InterviewRecord } from "./types";

/**
 * Tabeller för Excel-exporten. Ett översiktsblad med en rad per intervju och kolumnen Mall,
 * och blad i långt format som går att pivotera direkt i Excel. Intervjuer med den första mallen
 * får egna blad ("Mall 1 …") så att gamla betyg inte blandas ihop med de nya valen.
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
  const current = records.filter((r) => isTwoPart(r.answers));
  const legacy = records.filter((r) => !isTwoPart(r.answers));
  const lineKeys = ["today", "decision", "value", "missing", "project", "choice", "impact"];
  const lineTitles = ["Det senaste året", "Vad styrde beslutet?", "Vad gav värde i dag?", "Vad företaget saknade (spontant i intervju, valt i enkät)", "Reaktion på projektet", "Vad valde de?", "Vad skulle det påverka?"];
  const items = VIEWS.flatMap((v) => v.items.map((i) => ({ ...i, view: v })));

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
      "Källa",
      "Mall",
      "Följ upp",
      "Belopp per år (som det uppgavs)",
      "Samarbetets namn",
      ...lineTitles,
      "Förstahandsval",
      "Övriga uppgifter",
      "Interna anteckningar",
      "Samlad bedömning / nästa steg",
      "Senast ändrad",
    ],
  ];
  const answers: Cell[][] = [["Företag", "Källa", "Bransch", "Del", "Vy", "Fråga", "Svar", "Svar-id"]];
  const offers: Cell[][] = [["Företag", "Källa", "Bransch", "Exempel", "Fick liknande i dag", "Saknades (spontant i intervju, valt i enkät)", "Valt efter visning", "Förstahandsval", "I praktiken", "Skulle påverka"]];
  const quoteRows: Cell[][] = [["Företag", "Källa", "Bransch", "Vy", "Deras egna ord"]];

  for (const r of records) {
    const a = r.answers;
    const c = a.company;
    const isCurrent = isTwoPart(a);
    const lines = isCurrent ? summaryLines(a, r.source) : [];
    const res = isCurrent ? resolveAnswers(a) : null;
    const f = res ? firstChoice(res.choices) : null;
    const legacyTotal = isCurrent ? null : totalAmount(a);
    overview.push([
      txt(c.name) || "Namnlöst företag",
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
      SOURCE_LABEL[r.source ?? "interview"],
      a.version,
      r.followUp ? "Ja" : "",
      isCurrent ? amountText(a, res ?? undefined) : legacyTotal ? `${legacyTotal.exact ? "" : "ca "}${krOf(legacyTotal.ore)?.toLocaleString("sv-SE")} kr per år` : "",
      isCurrent ? txt(a.notes.decision_name) : "",
      ...lineKeys.map((k) => txt(lines.find((l) => l.key === k)?.answer)),
      f ? offerLabel(f, a.version) : "",
      txt(c.background),
      txt(r.internalNotes),
      txt(a.finalNotes),
      r.updatedAt.slice(0, 16).replace("T", " "),
    ]);
  }

  for (const r of current) {
    const a = r.answers;
    const c = a.company;
    const company = txt(c.name) || "Namnlöst företag";
    const res = resolveAnswers(a);
    const ctx = contextOf(a, res.choices);
    const f = firstChoice(res.choices);
    const src = SOURCE_LABEL[r.source ?? "interview"];
    for (const it of items) {
      if (a.skipped.includes(it.view.id) && it === items.find((x) => x.view.id === it.view.id)) {
        answers.push([company, src, txt(c.industry), PART_TITLES[it.view.part], it.view.title, "(hela vyn)", "Inte besvarat", ""]);
      }
      if (!res.asked.has(it.id)) continue;
      const ids = res.choices[it.id] ?? [];
      answers.push([company, src, txt(c.industry), PART_TITLES[it.view.part], it.view.title, textOf(it.text, ctx), ids.length ? answerLabel(res, it.id) : "Inte besvarat", ids.join(",")]);
    }
    const picked = res.choices.offers_picked ?? [];
    for (const o of offersFor(a.version)) {
      const detail = f === o.id ? answerLabel(res, `detail.${o.id}`) : "";
      offers.push([
        company,
        src,
        txt(c.industry),
        offerLabel(o.id, a.version),
        GOT_FOR_OFFER[o.id] ? ((res.choices.got ?? []).includes(GOT_FOR_OFFER[o.id]) ? "Ja" : res.choices.got ? "Nej" : "") : "",
        res.choices.more_wanted && NEEDS_FOR_OFFER[o.id] ? ((res.choices.more_wanted ?? []).some((n) => NEEDS_FOR_OFFER[o.id].includes(n)) ? "Ja" : "Nämndes inte") : "",
        picked.length ? (picked.includes(o.id) ? "Ja" : "Nej") : "",
        f === o.id ? "Ja" : "",
        detail,
        f === o.id ? answerLabel(res, "impact") : "",
      ]);
    }
    for (const q of quotesOf(a)) quoteRows.push([company, src, txt(c.industry), q.title, txt(q.text)]);
  }

  const sheets: ExportSheet[] = [
    { name: "Intervjuer", rows: overview, widths: [28, 22, 22, 20, 24, 12, 22, 18, 18, 12, 18, 12, 10, 6, 10, 26, 22, 40, 50, 50, 40, 40, 50, 40, 26, 40, 40, 40, 16] },
  ];
  if (current.length) {
    sheets.push(
      { name: "Svar", rows: answers, widths: [28, 10, 24, 28, 22, 50, 50, 24] },
      { name: "Exempel", rows: offers, widths: [28, 10, 24, 32, 16, 22, 16, 14, 40, 40] },
      { name: "Deras egna ord", rows: quoteRows, widths: [28, 10, 24, 22, 80] },
    );
  }
  if (legacy.length) sheets.push(...legacySheets(legacy));
  return sheets;
}

/** Bladen för intervjuer gjorda med den första mallen, oförändrade i sak. */
function legacySheets(records: InterviewRecord[]): ExportSheet[] {
  const questions = ALL_SECTIONS.flatMap((s) => s.questions.map((q) => ({ ...q, section: s.title })));
  const items = ALL_ITEMS;

  const sponsorships: Cell[][] = [["Företag", "Bransch", "Sponsorskap", "Typ", "Beloppsspann", "Exakt belopp (kr)", "Avtal", "Längd", "Hur det kom till", "Varför", "Får tillbaka", "Värt pengarna 1–5", "Förnyar"]];
  const returns: Cell[][] = [["Företag", "Bransch", "Motprestation", ...RETURN_QUESTIONS.map((q) => q.text)]];
  const answers: Cell[][] = [["Företag", "Bransch", "Område", "Fråga", "Delfråga", "Svar"]];
  const notes: Cell[][] = [["Företag", "Bransch", "Område", "Fråga", "Anteckning", "Överhoppad"]];

  for (const r of records) {
    const a = r.answers;
    const c = a.company;
    const company = txt(c.name) || "Namnlöst företag";
    const active = activeSponsorships(a);
    const used = returnsInUse(a);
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
    { name: "Mall 1 Sponsorskap", rows: sponsorships, widths: [28, 24, 28, 22, 22, 14, 18, 14, 24, 50, 60, 14, 10] },
    { name: "Mall 1 Motprestationer", rows: returns, widths: [28, 24, 40, 14, 50, 14, 14] },
    { name: "Mall 1 Delfrågor", rows: answers, widths: [28, 24, 24, 50, 40, 50] },
    { name: "Mall 1 Anteckningar", rows: notes, widths: [28, 24, 24, 50, 80, 12] },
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
