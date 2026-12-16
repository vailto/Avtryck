import { beforeEach, describe, expect, it } from "vitest";
import { strFromU8, unzipSync } from "fflate";
import { buildXlsx } from "@/lib/xlsx";
import { createSessionToken, verifySessionToken } from "../auth";
import { createInterview, deleteInterview, getInterview, getInterviewByToken, listInterviews, publicForm, resetStoreForTests, saveForm, saveInterview, updateMeta } from "../store";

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

  it("formulär via länk: nyckel, sparning och låsning efter inskickning", () => {
    const plain = createInterview("Martin");
    expect(plain.source).toBe("interview");
    expect(plain.shareToken).toBeNull();
    const f = createInterview("Martin", { form: true, companyName: "Café Kronan" });
    expect(f.source).toBe("form");
    expect(f.shareToken).toMatch(/^[A-Za-z0-9_-]{24}$/);
    expect(f.answers.company.name).toBe("Café Kronan");
    expect(getInterviewByToken("fel")).toBeNull();
    expect(getInterviewByToken(f.shareToken!)?.id).toBe(f.id);
    // Det som visas för mottagaren saknar interna fält och id.
    updateMeta(f.id, { internalNotes: "Hemligt" });
    const pub = publicForm(getInterviewByToken(f.shareToken!)!);
    expect(pub.internalNotes).toBe("");
    expect(pub.id).toBe(f.shareToken);
    expect(pub.shareToken).toBeNull();
    // Martin kompletterar internt medan mottagaren fyller i.
    const internal = saveInterview(f.id, { answers: { ...f.answers, company: { ...f.answers.company, industry: "Handel", contactPerson: "Eva Ek" } }, step: 0, status: "in_progress", baseRevision: getInterview(f.id)!.revision });
    expect(internal.ok).toBe(true);
    // Mottagaren kan inte byta mall, intervjuare eller de interna uppgifterna, men kan rätta namn och roll.
    const answers = { ...f.answers, version: 1, company: { ...f.answers.company, name: "Café Kronan AB", role: "Annan roll", roleTitle: "Kock", interviewer: "Någon annan", contactPerson: "" }, choices: { supported: ["club"] } };
    const saved = saveForm(f.shareToken!, { answers, step: 2, status: "in_progress", baseRevision: f.revision });
    expect(saved.ok).toBe(true);
    const back = getInterview(f.id)!;
    expect(back.answers.version).toBe(f.answers.version);
    expect(back.answers.company.interviewer).toBe("Martin");
    expect(back.answers.company.contactPerson).toBe("Eva Ek");
    expect(back.answers.company.industry).toBe("Handel");
    expect(back.answers.company.name).toBe("Café Kronan AB");
    expect(back.answers.company.roleTitle).toBe("Kock");
    expect(back.internalNotes).toBe("Hemligt");
    const done = saveForm(f.shareToken!, { answers: back.answers, step: 10, status: "completed", baseRevision: back.revision });
    expect(done.ok).toBe(true);
    const again = saveForm(f.shareToken!, { answers: back.answers, step: 10, status: "in_progress", baseRevision: back.revision + 1 });
    expect(!again.ok && again.reason).toBe("submitted");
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
