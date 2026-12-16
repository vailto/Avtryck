import { describe, expect, it } from "vitest";
import { exportSheets } from "../export";
import { entriesOf, filterInterviews, offerInsights, optOuts, projectVsOffers, tally } from "../insights";
import { activeSteps, INTERVIEW_STEPS, neighbourStep } from "../steps";
import { TEMPLATE_VERSION, activeViews, amountText, firstChoice, mostValued, resolveAnswers, summaryLines, toggle } from "../template";
import { emptyAnswers, normalizeAnswers, type InterviewAnswers, type InterviewRecord } from "../types";

function answers(choices: Record<string, string[]>, extra: Partial<InterviewAnswers> = {}): InterviewAnswers {
  const a = emptyAnswers("2026-12-15");
  return { ...a, ...extra, choices, company: { ...a.company, name: "Test AB", ...(extra.company ?? {}) } };
}

function record(id: string, a: InterviewAnswers, status: InterviewRecord["status"] = "completed"): InterviewRecord {
  return { id, status, answers: a, internalNotes: "", followUp: false, step: 0, createdAt: "2026-12-15T10:00:00Z", updatedAt: "2026-12-15T10:00:00Z", completedAt: null, source: "interview", shareToken: null };
}

const MANY = answers(
  {
    supported: ["club", "event"],
    support_count: ["2-3"],
    contribution: ["money"],
    amount: ["100-250"],
    decision_kind: ["renewal"],
    reason_yes: ["personal"],
    decider: ["ceo"],
    got: ["visibility", "continued", "feedback"],
    used: ["visibility"],
    most: ["continued"],
    "evidence.continued": ["dont_know"],
    more_wanted: ["followup"],
    missing_why: ["never_included"],
    project_answer: ["more_info"],
    project_questions: ["money_use", "owner_after"],
    offers_picked: ["followup", "event"],
    offer_first: ["followup"],
    "detail.followup": ["management"],
    impact: ["renew"],
  },
  { notes: { decision_name: "Lokala IK", more: "Vi fick aldrig veta vad pengarna räckte till." } },
);

describe("intervjumall 2", () => {
  it("nya intervjuer får den nya mallen och gamla sparade svar tolkas som den första", () => {
    expect(emptyAnswers("2026-12-15").version).toBe(TEMPLATE_VERSION);
    expect(normalizeAnswers({ choices: { today_any: ["yes"] } }, "2026-12-15").version).toBe(1);
    expect(normalizeAnswers({ version: 2, choices: {} }, "2026-12-15").version).toBe(2);
  });

  it("uteslutande alternativ och högst två val", () => {
    const item = { kind: "multi" as const, max: 2, exclusive: ["just_contribute"] };
    expect(toggle(item, ["followup", "network"], "material")).toEqual(["followup", "network"]);
    expect(toggle(item, ["followup", "network"], "just_contribute")).toEqual(["just_contribute"]);
    expect(toggle(item, ["just_contribute"], "material")).toEqual(["material"]);
    expect(toggle({ kind: "single" }, ["a"], "b")).toEqual(["b"]);
  });

  it("ett bytt förstahandsval tar bort de gamla följdsvaren", () => {
    const switched = { ...MANY, choices: { ...MANY.choices, offer_first: ["event"] } };
    const r = resolveAnswers(switched);
    expect(firstChoice(r.choices)).toBe("event");
    expect(r.choices["detail.followup"]).toBeUndefined();
    expect(r.asked.has("detail.event")).toBe(true);
    // Påverkan gäller förstahandsvalet oavsett vilket, så den finns kvar.
    expect(r.choices.impact).toEqual(["renew"]);
  });

  it("det som betydde mest väljs bland det de fått, och följdfrågan följer det", () => {
    const r = resolveAnswers(MANY);
    expect(mostValued(r.choices)).toBe("continued");
    expect(r.choices["evidence.continued"]).toEqual(["dont_know"]);
    const changed = resolveAnswers({ ...MANY, choices: { ...MANY.choices, got: ["visibility"] } });
    expect(mostValued(changed.choices)).toBe("visibility");
    expect(changed.choices.most).toBeUndefined();
    expect(changed.choices["evidence.continued"]).toBeUndefined();
  });

  it("ett företag som tackat nej hoppar över frågorna om samarbetet", () => {
    const a = answers({ supported: ["nothing"], decision_kind: ["declined"], reason_no: ["geo"], decider: ["marketing"], got: ["visibility"], more_wanted: ["network"] });
    const views = activeViews(a).map((v) => v.id);
    expect(views).toEqual(["last_year", "decision", "project", "offers", "closing"]);
    const r = resolveAnswers(a);
    expect(r.choices.got).toBeUndefined();
    expect(r.choices.more_wanted).toBeUndefined();
    expect(amountText(a)).toBe("");
    const lines = summaryLines(a);
    expect(lines.find((l) => l.key === "decision")?.answer).toContain("fel geografiskt område");
    expect(lines.find((l) => l.key === "value")?.answer).toBe("Inget samarbete att utgå från.");
  });

  it("navigeringen hoppar över vyer som inte gäller", () => {
    const a = answers({ decision_kind: ["none"] });
    const decisionStep = INTERVIEW_STEPS.findIndex((s) => s.kind === "view" && s.view.id === "decision");
    const projectStep = INTERVIEW_STEPS.findIndex((s) => s.kind === "view" && s.view.id === "project");
    expect(neighbourStep(a, decisionStep, 1)).toBe(projectStep);
    expect(neighbourStep(a, projectStep, -1)).toBe(decisionStep);
    expect(activeSteps(a)).not.toContain(decisionStep + 1);
  });

  it("den som bara vill bidra får frågan om varför, inte om påverkan", () => {
    const a = answers({ decision_kind: ["none"], project_answer: ["take_forward"], offers_picked: ["just_contribute"], optout_reason: ["no_returns"], impact: ["decision"] });
    const r = resolveAnswers(a);
    expect(r.choices.impact).toBeUndefined();
    expect(r.choices.optout_reason).toEqual(["no_returns"]);
    const lines = summaryLines(a);
    expect(lines.find((l) => l.key === "choice")?.answer).toBe("Vill bara bidra till projektet.");
    expect(lines.find((l) => l.key === "impact")?.answer).toContain("vi vill inte ha något tillbaka");
  });

  it("sammanfattningen läses som en sammanhängande rad", () => {
    const lines = summaryLines(MANY);
    const text = Object.fromEntries(lines.map((l) => [l.key, l.answer]));
    expect(text.today).toBe("Har stöttat förening och evenemang med pengar, 100 000–250 000 kr per år.");
    expect(text.decision).toBe("Förnyelse (Lokala IK). Avgjordes av: personlig koppling. Beslut: VD eller ägare.");
    expect(text.value).toContain("Betydde mest: att verksamheten vi stödde kunde fortsätta.");
    expect(text.missing).toBe("Veta vad pengarna ledde till. Det ingick aldrig.");
    expect(text.choice).toContain("Förstahandsval: uppföljning från planen.");
    expect(text.impact).toBe("Ökat viljan att förnya.");
  });

  it("obesvarat skrivs ut som inte besvarat, inte som ett nej", () => {
    const lines = summaryLines(answers({}));
    expect(lines.find((l) => l.key === "decision")?.answer).toBe("Inte besvarat");
    expect(lines.find((l) => l.key === "choice")?.answer).toBe("Inte besvarat");
  });
});

describe("analysen av mall 2", () => {
  const recs = [
    record("a", MANY),
    record("b", answers({ decision_kind: ["new"], got: ["tickets"], more_wanted: ["satisfied"], project_answer: ["take_forward"], offers_picked: ["event"], impact: ["decision"] })),
    record("c", answers({ decision_kind: ["declined"], project_answer: ["decline"], project_weighs: ["amount"], offers_picked: ["none_relevant"] })),
    record("d", answers({ decision_kind: ["none"], project_answer: ["in_kind"], offers_picked: ["just_contribute"] })),
    record("old", normalizeAnswers({ choices: { today_any: ["yes"] }, company: { name: "Gammal AB" } }, "2026-12-01")),
  ];

  it("äldre intervjuer räknas inte in i den nya analysen", () => {
    expect(filterInterviews(recs, {}).map((r) => r.id)).toEqual(["a", "b", "c", "d"]);
    expect(entriesOf(recs)).toHaveLength(4);
  });

  it("räknar antal av dem som fick frågan", () => {
    const t = tally(entriesOf(recs), "more_wanted");
    expect(t.asked).toBe(2);
    expect(t.answered).toBe(2);
    expect(t.rows.find((r) => r.id === "followup")?.count).toBe(1);
    expect(t.rows.find((r) => r.id === "satisfied")?.count).toBe(1);
  });

  it("jämför spontant behov med val efter visning, med delade placeringar", () => {
    const o = offerInsights(entriesOf(recs));
    const follow = o.find((x) => x.id === "followup")!;
    const network = o.find((x) => x.id === "event")!;
    expect(follow).toMatchObject({ spontaneous: 1, spontaneousAsked: 2, picked: 1, first: 1, pickedAsked: 4 });
    expect(network).toMatchObject({ picked: 2, first: 1, gotToday: 1, gotAsked: 2, spontaneous: 0, spontaneousAsked: 2 });
    expect(network.rank).toBe(1);
    expect(o.map((x) => x.id)).not.toContain("network");
    expect(follow.rank).toBe(2);
    const unpicked = o.filter((x) => x.picked === 0);
    expect(new Set(unpicked.map((x) => x.rank)).size).toBe(1);
    expect(unpicked.every((x) => x.sharedRank)).toBe(true);
  });

  it("håller isär bara bidra, inget relevant och något annat", () => {
    expect(optOuts(entriesOf(recs))).toEqual({ asked: 4, justContribute: 1, noneRelevant: 1, somethingElse: 0 });
    expect(projectVsOffers(entriesOf(recs))).toEqual({ n: 4, projectAndOffer: 2, projectOnly: 1, offerOnly: 0, neither: 1 });
  });

  it("svar från mall 2 läses med sin gamla betydelse", () => {
    const old = answers({ decision_kind: ["none"], project_reaction: ["internal"], project_needs: ["amount"], offers_picked: ["material", "network"], offer_first: ["network"], "detail.network": ["intro"] }, { version: 2 });
    const r = resolveAnswers(old);
    expect(r.choices.project_reaction).toEqual(["internal"]);
    expect(firstChoice(r.choices)).toBe("network");
    const lines = summaryLines(old);
    expect(lines.find((l) => l.key === "project")?.answer).toBe("Ta upp den internt. Behöver veta: beloppet.");
    expect(lines.find((l) => l.key === "choice")?.answer).toContain("Valde material att publicera och lokala affärskontakter.");
    // I en ny intervju finns varken den gamla frågan eller det gamla kortet.
    const fresh = resolveAnswers({ ...old, version: 3 });
    expect(fresh.choices.project_reaction).toBeUndefined();
    expect(fresh.choices.offers_picked).toEqual(["material"]);
    // I analysen räknas mall 2-kortet bara bland dem som såg det.
    const o = offerInsights(entriesOf([record("v2", old), record("v3", MANY)]));
    expect(o.find((x) => x.id === "network")).toMatchObject({ picked: 1, pickedAsked: 1, current: false });
    expect(o.find((x) => x.id === "sustainability")).toMatchObject({ picked: 0, pickedAsked: 1 });
    expect(o.find((x) => x.id === "followup")).toMatchObject({ picked: 1, pickedAsked: 2 });
  });

  it("enkätsvar får källan Enkät och en rubrik som inte påstår att behovet var spontant", () => {
    const formRec = { ...record("form", answers({ decision_kind: ["new"], more_wanted: ["sustainability"], offers_picked: ["sustainability"] })), source: "form" as const };
    const all = [...recs, formRec];
    const lines = summaryLines(formRec.answers, "form");
    expect(lines.find((l) => l.key === "missing")?.question).toBe("Vad företaget uppger att det saknade");
    expect(summaryLines(MANY).find((l) => l.key === "missing")?.question).toBe("Vad saknades spontant?");
    const sust = offerInsights(entriesOf(all)).find((x) => x.id === "sustainability")!;
    expect(sust).toMatchObject({ spontaneous: 0, spontaneousAsked: 2, stated: 1, statedAsked: 1, picked: 1 });
    expect(filterInterviews(all, { source: "form" }).map((r) => r.id)).toEqual(["form"]);
    expect(filterInterviews(all, { source: "interview" })).toHaveLength(4);
    const sheets = exportSheets(all);
    const head = sheets[0].rows[0];
    const row = sheets[0].rows.find((r) => r[0] === "Test AB" && r[head.indexOf("Källa")] === "Enkät");
    expect(row?.[head.indexOf("Vad företaget saknade (spontant i intervju, valt i enkät)")]).toBe("Underlag för hållbarhetsarbetet.");
    expect(sheets[2].rows.some((r) => r[1] === "Enkät" && r[3] === "Underlag för hållbarhetsarbetet" && r[5] === "Ja")).toBe(true);
  });

  it("exporten märker mallen och lägger den första mallen på egna blad", () => {
    const sheets = exportSheets(recs);
    expect(sheets.map((s) => s.name)).toEqual(["Intervjuer", "Svar", "Exempel", "Deras egna ord", "Mall 1 Sponsorskap", "Mall 1 Motprestationer", "Mall 1 Delfrågor", "Mall 1 Anteckningar"]);
    const head = sheets[0].rows[0];
    const mall = head.indexOf("Mall");
    expect(sheets[0].rows.slice(1).map((r) => r[mall])).toEqual([3, 3, 3, 3, 1]);
    const svar = sheets[1].rows;
    expect(svar.some((r) => r[0] === "Test AB" && r[6] === "Inte besvarat")).toBe(true);
    expect(sheets[2].rows.filter((r) => r[0] === "Test AB").map((r) => r[3])).toContain("Löpande synlighet i Avtrycks kanaler");
    expect(sheets[3].rows[1]).toEqual(["Test AB", "Intervju", "", "Mer av något?", "Vi fick aldrig veta vad pengarna räckte till."]);
  });
});
