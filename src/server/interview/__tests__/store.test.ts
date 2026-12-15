import { beforeEach, describe, expect, it } from "vitest";
import { strFromU8, unzipSync } from "fflate";
import { buildXlsx } from "@/lib/xlsx";
import { createSessionToken, verifySessionToken } from "../auth";
import { createInterview, deleteInterview, getInterview, listInterviews, resetStoreForTests, saveInterview, updateMeta } from "../store";

describe("lagringen", () => {
  beforeEach(() => resetStoreForTests(":memory:"));

  it("skapar, sparar och läser tillbaka en intervju", () => {
    const r = createInterview("Martin");
    expect(r.answers.company.interviewer).toBe("Martin");
    const answers = { ...r.answers, company: { ...r.answers.company, name: "Nordvik" }, choices: { today_any: ["yes"] } };
    const s = saveInterview(r.id, { answers, step: 3, status: "in_progress", baseRevision: r.revision });
    expect(s.ok).toBe(true);
    const back = getInterview(r.id)!;
    expect(back.answers.company.name).toBe("Nordvik");
    expect(back.answers.choices.today_any).toEqual(["yes"]);
    expect(back.step).toBe(3);
    expect(back.revision).toBe(r.revision + 1);
  });

  it("vägrar skriva över en nyare version", () => {
    const r = createInterview();
    saveInterview(r.id, { answers: r.answers, step: 1, status: "in_progress", baseRevision: r.revision });
    const stale = saveInterview(r.id, { answers: r.answers, step: 2, status: "in_progress", baseRevision: r.revision });
    expect(stale.ok).toBe(false);
    expect(!stale.ok && stale.reason).toBe("conflict");
  });

  it("interna anteckningar ändrar inte intervjuns version", () => {
    const r = createInterview();
    const m = updateMeta(r.id, { internalNotes: "Ring i januari", followUp: true })!;
    expect(m.followUp).toBe(true);
    expect(m.internalNotes).toBe("Ring i januari");
    expect(m.revision).toBe(r.revision);
    expect(listInterviews()).toHaveLength(1);
    expect(deleteInterview(r.id)).toBe(true);
    expect(listInterviews()).toHaveLength(0);
  });

  it("markerar genomförd med tidpunkt", () => {
    const r = createInterview();
    const s = saveInterview(r.id, { answers: r.answers, step: 15, status: "completed", baseRevision: r.revision });
    expect(s.ok && s.interview.completedAt).toBeTruthy();
  });
});

describe("inloggning", () => {
  it("godtar giltig token och avvisar manipulerad eller utgången", () => {
    const t = createSessionToken()!;
    expect(verifySessionToken(t)).toBe(true);
    expect(verifySessionToken(t.slice(0, -2) + (t.endsWith("AA") ? "BB" : "AA"))).toBe(false);
    expect(verifySessionToken(createSessionToken(Date.now() - 40 * 86400_000))).toBe(false);
    expect(verifySessionToken(undefined)).toBe(false);
  });
});

describe("Excel", () => {
  it("bygger en giltig xlsx-fil", () => {
    const file = buildXlsx([{ name: "Intervjuer", rows: [["Företag", "Poäng"], ["A & B <AB>", 4]] }]);
    const files = unzipSync(file);
    expect(Object.keys(files)).toContain("xl/worksheets/sheet1.xml");
    const xml = strFromU8(files["xl/worksheets/sheet1.xml"]);
    expect(xml).toContain("A &amp; B &lt;AB&gt;");
    expect(xml).toContain("<v>4</v>");
  });
});
