import { ALL_ITEMS, ALL_OFFERINGS, ALL_SECTIONS, AREA_BY_ID, itemAnswerText, OFFERING_AREAS, OFFERING_BY_ID, WTP_SERVICES } from "./guide";
import { sizeBucket, SIZE_BUCKETS } from "./analysis";
import type { InterviewRecord, WtpAnswer } from "./types";

/**
 * Tabeller för Excel-exporten. Ett översiktsblad med en rad per intervju,
 * och tre blad i långt format som går att pivotera direkt i Excel.
 */

type Cell = string | number | null;
export type ExportSheet = { name: string; rows: Cell[][]; widths?: number[] };

/** Text som börjar med =, +, - eller @ tolkas annars som formel i Excel. */
function txt(s: string | null | undefined): string {
  const v = (s ?? "").trim();
  return /^[=+\-@]/.test(v) ? `'${v}` : v;
}

function wtpText(a: WtpAnswer | undefined): string {
  if (!a) return "";
  if (a.kind === "unknown") return "Vet ej";
  if (a.kind === "zero") return "0 kr";
  return "Belopp";
}

function wtpKr(a: WtpAnswer | undefined): number | null {
  if (!a) return null;
  if (a.kind === "zero") return 0;
  if (a.kind === "amount") return Math.round(a.ore / 100);
  return null;
}

const STATUS = { in_progress: "Påbörjad", completed: "Genomförd" } as const;

export function exportSheets(records: InterviewRecord[]): ExportSheet[] {
  const questions = ALL_SECTIONS.flatMap((s) => s.questions.map((q) => ({ ...q, section: s.title })));

  const header: Cell[] = [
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
    "Årlig sponsringsbudget (kr)",
    "Status",
    "Följ upp",
    "Interna anteckningar",
    "Övriga uppgifter",
    ...questions.flatMap((q) => [
      `${q.section}: ${q.text} (anteckning)`,
      ...ALL_ITEMS.filter((it) => it.questionId === q.id).map((it) => `${q.section}: ${it.text}`),
    ]),
    ...ALL_OFFERINGS.map((o) => `Poäng: ${o.label}`),
    ...OFFERING_AREAS.map((a) => `Snitt: ${a.title}`),
    "Topp 1",
    "Topp 2",
    "Topp 3",
    ...OFFERING_AREAS.map((a) => `100 poäng: ${a.title}`),
    "Kan vara utan",
    "Motprestation som saknas",
    "Kommentar till prioritering",
    ...WTP_SERVICES.map((s) => `Betalningsvilja (kr): ${s.label}`),
    "Kommentar till betalningsvilja",
    "Samlad bedömning / nästa steg",
    "Senast ändrad",
  ];

  const overview: Cell[][] = [header];
  const ratings: Cell[][] = [["Företag", "Bransch", "Område", "Motprestation", "Poäng", "Ej relevant", "Kommentar", "Topp 3-plats", "Kan vara utan"]];
  const notes: Cell[][] = [["Företag", "Bransch", "Område", "Fråga", "Anteckning", "Överhoppad"]];
  const items: Cell[][] = [["Företag", "Bransch", "Område", "Fråga", "Delfråga", "Svar", "Värde 1–5"]];
  const wtp: Cell[][] = [["Företag", "Bransch", "Tjänst", "Svar", "Belopp (kr)"]];

  for (const r of records) {
    const a = r.answers;
    const c = a.company;
    const company = txt(c.name) || "Namnlöst företag";
    const areaMeans = OFFERING_AREAS.map((area) => {
      const vals = area.offerings.map((o) => a.ratings[o.id]).filter((v): v is 1 | 2 | 3 | 4 | 5 => typeof v === "number");
      return vals.length ? Math.round((vals.reduce((x, y) => x + y, 0) / vals.length) * 100) / 100 : null;
    });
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
      c.annualBudgetOre === null ? null : Math.round(c.annualBudgetOre / 100),
      STATUS[r.status],
      r.followUp ? "Ja" : "",
      txt(r.internalNotes),
      txt(c.background),
      ...questions.flatMap((q) => {
        const skipped = a.skipped.includes(q.id);
        const note = skipped ? "(överhoppad)" : txt(a.notes[q.id]);
        return [note, ...ALL_ITEMS.filter((it) => it.questionId === q.id).map((it) => (skipped ? "" : itemAnswerText(a.choices, it.id)))];
      }),
      ...ALL_OFFERINGS.map((o) => {
        const v = a.ratings[o.id];
        return v === "na" ? "Ej relevant" : (v ?? null);
      }),
      ...areaMeans,
      ...a.top3.map((id) => (id ? (OFFERING_BY_ID.get(id)?.label ?? id) : "")),
      ...OFFERING_AREAS.map((area) => a.areaPoints[area.id] ?? null),
      a.canDoWithout.map((id) => OFFERING_BY_ID.get(id)?.label ?? id).join(", "),
      txt(a.missingOfferings),
      txt(a.priorityNotes),
      ...WTP_SERVICES.map((s) => {
        const w = a.wtp[s.id];
        return w?.kind === "unknown" ? "Vet ej" : wtpKr(w);
      }),
      txt(a.wtpNotes),
      txt(a.finalNotes),
      r.updatedAt.slice(0, 16).replace("T", " "),
    ]);

    for (const o of ALL_OFFERINGS) {
      const v = a.ratings[o.id];
      const comment = txt(a.ratingComments[o.id]);
      const pos = a.top3.indexOf(o.id);
      const without = a.canDoWithout.includes(o.id);
      if (v === undefined && !comment && pos < 0 && !without) continue;
      ratings.push([
        company,
        txt(c.industry),
        AREA_BY_ID.get(o.areaId)!.title,
        o.label,
        typeof v === "number" ? v : null,
        v === "na" ? "Ja" : "",
        comment,
        pos >= 0 ? pos + 1 : null,
        without ? "Ja" : "",
      ]);
    }

    for (const q of questions) {
      const note = txt(a.notes[q.id]);
      const skipped = a.skipped.includes(q.id);
      if (note || skipped) notes.push([company, txt(c.industry), q.section, q.text, note, skipped ? "Ja" : ""]);
      if (skipped) continue;
      for (const it of ALL_ITEMS.filter((x) => x.questionId === q.id)) {
        const answer = itemAnswerText(a.choices, it.id);
        if (!answer) continue;
        const first = a.choices[it.id]?.[0];
        const scale = (it.kind === "agree5" || it.kind === "scale5") && first && /^[1-5]$/.test(first) ? Number(first) : null;
        items.push([company, txt(c.industry), q.section, q.text, it.text, answer, scale]);
      }
    }

    for (const s of WTP_SERVICES) {
      const w = a.wtp[s.id];
      if (!w) continue;
      wtp.push([company, txt(c.industry), s.label, wtpText(w), wtpKr(w)]);
    }
  }

  return [
    { name: "Intervjuer", rows: overview, widths: [28, 22, 22, 20, 24, 12, 22, 18, 18, 12, 18, 18, 12, 10, 40, 40] },
    { name: "Poängsättning", rows: ratings, widths: [28, 24, 30, 44, 8, 12, 50, 12, 14] },
    { name: "Delfrågor", rows: items, widths: [28, 24, 30, 50, 50, 40, 10] },
    { name: "Anteckningar", rows: notes, widths: [28, 24, 30, 60, 80, 12] },
    { name: "Betalningsvilja", rows: wtp, widths: [28, 24, 44, 12, 14] },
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
