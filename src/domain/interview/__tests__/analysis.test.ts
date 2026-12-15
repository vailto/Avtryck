import { describe, expect, it } from "vitest";
import {
  benefitStats,
  budgetBucket,
  filterInterviews,
  insightCategory,
  itemStats,
  offerStats,
  outcomeStats,
  returnDrilldown,
  returnStats,
  sizeBucket,
  sponsorshipOverview,
} from "../analysis";
import { ALL_ITEMS, ALL_QUESTIONS, ITEM_BY_ID, ITEM_IDS, OFFERS, OFFERS_INTRO, OUTCOMES, OUTCOMES_INTRO, offerItemId, RETURNS, itemAnswerText, outcomeItemId, returnItemId } from "../guide";
import { returnsInUse, totalAmount } from "../sponsorships";
import { emptyAnswers, newSponsorship, normalizeAnswers, type InterviewAnswers, type InterviewRecord, type Sponsorship } from "../types";
import { exportSheets } from "../export";
import { kr } from "@/domain/money";

function rec(id: string, fn: (a: InterviewAnswers) => void, status: InterviewRecord["status"] = "completed"): InterviewRecord {
  const answers = emptyAnswers("2026-12-15");
  answers.company.name = id;
  fn(answers);
  return { id, status, answers, internalNotes: "", followUp: false, step: 0, createdAt: "2026-12-15T10:00:00Z", updatedAt: "2026-12-15T10:00:00Z", completedAt: null };
}

function sp(p: Partial<Sponsorship>): Sponsorship {
  return { ...newSponsorship(Math.random().toString(36).slice(2)), ...p };
}

/** Ett företag som sponsrar, med givna sponsorskap. */
function sponsor(a: InterviewAnswers, ...list: Partial<Sponsorship>[]) {
  a.choices[ITEM_IDS.sponsorsToday] = ["yes"];
  a.sponsorships = list.map(sp);
}

describe("intervjuguiden", () => {
  it("har unika id för frågor och delfrågor", () => {
    const q = ALL_QUESTIONS.map((x) => x.id);
    expect(new Set(q).size).toBe(q.length);
    const items = ALL_ITEMS.map((i) => i.id);
    expect(new Set(items).size).toBe(items.length);
    for (const id of Object.values(ITEM_IDS)) expect(ITEM_BY_ID.get(id)?.kind, id).toBeDefined();
  });
  it("villkor pekar på delfrågor och alternativ som finns", () => {
    const conds = [...ALL_QUESTIONS.map((q) => q.showIf), ...ALL_ITEMS.map((i) => i.showIf)].filter((c) => c !== undefined);
    for (const c of conds) expect(ITEM_BY_ID.get(c.itemId)?.options?.some((o) => o.id === c.optionId), `${c.itemId}=${c.optionId}`).toBe(true);
    for (const it of ALL_ITEMS.filter((i) => i.pickFrom)) expect(ITEM_BY_ID.get(it.pickFrom!)).toBeDefined();
  });
});

describe("nuläge och sponsorskap", () => {
  it("räknar total med exakta belopp eller mitten av spannet", () => {
    const r = rec("A", (a) => sponsor(a, { amountOre: kr(500_000) }, { amountRange: "25-100" }, {}));
    expect(totalAmount(r.answers)).toEqual({ ore: kr(562_500), exact: false });
    const exact = rec("B", (a) => sponsor(a, { amountOre: kr(10_000), amountRange: "gt1000" }));
    expect(totalAmount(exact.answers)).toEqual({ ore: kr(10_000), exact: true });
    expect(totalAmount(rec("C", (a) => sponsor(a, {})).answers)).toBeNull();
  });
  it("sponsorskap räknas inte när de svarat att de inte sponsrar", () => {
    const r = rec("A", (a) => {
      sponsor(a, { returns: ["events"], amountRange: "lt25" });
      a.choices[ITEM_IDS.sponsorsToday] = ["no"];
      a.choices[returnItemId("events", "value")] = ["5"];
    });
    expect(totalAmount(r.answers)).toBeNull();
    expect(returnsInUse(r.answers)).toEqual([]);
    expect(returnStats([r]).find((s) => s.id === "events")!.value.n).toBe(0);
  });
  it("sammanställer typ, belopp, skäl och nöjdhet per sponsorskap", () => {
    const r = [
      rec("A", (a) => sponsor(a, { type: "club", amountOre: kr(500_000), reasons: ["relation", "brand"], satisfaction: 4 }, { type: "event", amountRange: "lt25", reasons: ["goodwill"], satisfaction: 2 })),
      rec("B", (a) => sponsor(a, { type: "club", amountRange: "25-100", reasons: ["goodwill"] })),
      rec("C", (a) => (a.choices[ITEM_IDS.sponsorsToday] = ["no"])),
      rec("D", () => {}),
    ];
    const o = sponsorshipOverview(r);
    expect(o.today.n).toBe(3);
    expect(o.sponsorships).toBe(3);
    expect(o.companies).toBe(2);
    expect(o.perCompany).toBe(1.5);
    expect(o.types.items.find((t) => t.id === "club")!.count).toBe(2);
    expect(o.ranges.items.find((t) => t.id === "500-1000")!.count).toBe(1);
    expect(o.reasons.items[0]).toMatchObject({ id: "goodwill", count: 2 });
    expect(o.satisfaction).toEqual({ mean: 3, n: 2 });
  });
  it("filtrerar på skäl och total sponsring", () => {
    const r = [rec("A", (a) => sponsor(a, { reasons: ["relation"], amountOre: kr(600_000) })), rec("B", (a) => sponsor(a, { reasons: ["brand"], amountRange: "lt25" }))];
    expect(filterInterviews(r, { reason: "relation" }).map((x) => x.id)).toEqual(["A"]);
    expect(filterInterviews(r, { budget: "500+" }).map((x) => x.id)).toEqual(["A"]);
    expect(sizeBucket(12)).toBe("10-49");
    expect(budgetBucket(kr(50_000))).toBe("50-199");
  });
});

describe("motprestationer", () => {
  const records = [
    rec("A", (a) => {
      sponsor(a, { name: "Frölunda", returns: ["exposure", "events", "travel"] }, { returns: ["events"] });
      a.choices[returnItemId("exposure", "value")] = ["2"];
      a.choices[returnItemId("events", "value")] = ["5"];
      a.choices[returnItemId("events", "benefit")] = ["existing_customers", "staff"];
      a.choices[returnItemId("events", "used")] = ["yes"];
      a.choices[returnItemId("media", "value")] = ["5"]; // får inte media, räknas inte
    }),
    rec("B", (a) => {
      sponsor(a, { returns: ["events", "nothing"] });
      a.choices[returnItemId("events", "value")] = ["4"];
      a.choices[returnItemId("events", "benefit")] = ["existing_customers"];
      a.choices[returnItemId("events", "used")] = ["partly"];
    }),
    rec("C", (a) => sponsor(a, { returns: ["nothing"] })),
  ];
  it("räknar varje motprestation en gång per företag och bara hos dem som får den", () => {
    expect(returnsInUse(records[0].answers)).toEqual(["exposure", "events", "travel"]);
    const s = returnStats(records);
    const events = s.find((x) => x.id === "events")!;
    expect(events.companies).toBe(2);
    expect(events.sponsorships).toBe(3);
    expect(events.share).toBeCloseTo(2 / 3);
    expect(events.value).toMatchObject({ mean: 4.5, n: 2 });
    expect(events.used).toEqual({ yes: 0.5, n: 2 });
    expect(events.benefits.items[0]).toMatchObject({ id: "existing_customers", count: 2 });
    expect(s.find((x) => x.id === "media")!.value.n).toBe(0);
    expect(s.some((x) => x.id === "nothing")).toBe(false);
    expect(s[0].id).toBe("events");
  });
  it("nytta räknas en gång per företag", () => {
    const b = benefitStats(records);
    expect(b.n).toBe(2);
    expect(b.items.find((x) => x.id === "existing_customers")!.count).toBe(2);
  });
  it("drilldown visar företagen, högst värderade först", () => {
    const d = returnDrilldown(records, "events")!;
    expect(d.companies.map((c) => c.company)).toEqual(["A", "B"]);
    expect(d.companies[0].from).toEqual(["Frölunda", "Sponsorskap"]);
    expect(d.companies[1].used).toBe("Delvis");
  });
  it("klassar först vid tillräckligt många värderingar", () => {
    const few = returnStats(records).find((x) => x.id === "events")!;
    expect(insightCategory(few)).toBe("too_few");
    const many = Array.from({ length: 4 }, (_, i) =>
      rec(`R${i}`, (a) => {
        sponsor(a, { returns: ["events"] });
        a.choices[returnItemId("events", "value")] = ["4"];
      }),
    );
    expect(insightCategory(returnStats(many).find((x) => x.id === "events")!)).toBe("core");
  });
  it("alla motprestationer har unika id", () => {
    expect(new Set(RETURNS.map((r) => r.id)).size).toBe(RETURNS.length);
  });
});

describe("områden och klickade frågor", () => {
  it("introtexten till erbjudandena ställer inga frågor och varje erbjudande har en egen fråga", () => {
    expect(OUTCOMES_INTRO).not.toContain("?");
    for (const o of OUTCOMES) expect(ITEM_BY_ID.get(outcomeItemId(o.id))?.kind).toBe("scale5");
    expect(ITEM_BY_ID.get(ITEM_IDS.top3)?.max).toBe(3);
  });
  it("viktiga resultat räknas utan Vet ej och överhoppade, med topp tre och minst roll", () => {
    const r = [
      rec("A", (a) => {
        a.choices[outcomeItemId("lasting")] = ["5"];
        a.choices[outcomeItemId("network")] = ["2"];
        a.choices[ITEM_IDS.top3] = ["lasting", "reputation"];
        a.choices[ITEM_IDS.least] = ["network"];
      }),
      rec("B", (a) => {
        a.choices[outcomeItemId("lasting")] = ["4"];
        a.choices[outcomeItemId("network")] = ["unknown"];
        a.choices[ITEM_IDS.top3] = ["lasting"];
        a.choices[ITEM_IDS.least] = ["network"];
      }),
      rec("C", (a) => {
        a.choices[outcomeItemId("lasting")] = ["1"];
        a.skipped = ["outcome_lasting"];
      }),
    ];
    const o = outcomeStats(r);
    expect(o.items[0]).toMatchObject({ id: "lasting", mean: 4.5, n: 2, shareHigh: 1, top3: 2 });
    expect(o.items.find((x) => x.id === "network")).toMatchObject({ mean: 2, n: 1, unknown: 1, least: 2 });
    expect(o.top3N).toBe(2);
    expect(OUTCOMES.length).toBe(14);
  });
  it("det som går att få visas efter resultaten och värderas för sig", () => {
    const order = ALL_QUESTIONS.map((q) => q.sectionId);
    expect(order.indexOf("offers")).toBeGreaterThan(order.lastIndexOf("outcomes"));
    expect(OFFERS_INTRO).not.toContain("?");
    expect(ITEM_BY_ID.get(ITEM_IDS.offerTop3)?.max).toBe(3);
    const r = [
      rec("A", (a) => {
        a.choices[offerItemId("lasting")] = ["5"];
        a.choices[ITEM_IDS.offerTop3] = ["lasting"];
      }),
      rec("B", (a) => (a.choices[offerItemId("lasting")] = ["3"])),
    ];
    const o = offerStats(r);
    expect(o.items[0]).toMatchObject({ id: "lasting", mean: 4, n: 2, top3: 1, least: 0 });
    expect(OFFERS.length).toBe(12);
  });
  it("sammanställer hur sponsorskapen kom till och om de förnyas", () => {
    const r = [rec("A", (a) => sponsor(a, { origin: "asked", renew: "yes" }, { origin: "personal", renew: "no" })), rec("B", (a) => sponsor(a, { origin: "asked" }))];
    const o = sponsorshipOverview(r);
    expect(o.origins.items.find((x) => x.id === "asked")).toMatchObject({ count: 2 });
    expect(o.renew.n).toBe(2);
    expect(o.renew.items.find((x) => x.id === "yes")!.share).toBe(0.5);
  });
  it("överhoppade frågor och dolda delfrågor räknas inte", () => {
    const r = [
      rec("A", (a) => (a.choices[ITEM_IDS.challenges] = ["requests"])),
      rec("B", (a) => {
        a.choices[ITEM_IDS.challenges] = ["requests"];
        a.skipped = ["challenges"];
      }),
      rec("C", (a) => {
        a.choices[ITEM_IDS.sponsorsToday] = ["yes"];
        a.choices[ITEM_IDS.whyNot] = ["no_budget"]; // klickat innan svaret ändrades till Ja
      }),
    ];
    expect(itemStats(r, ITEM_IDS.challenges).n).toBe(1);
    expect(itemStats(r, ITEM_IDS.whyNot).n).toBe(0);
    expect(itemAnswerText(r[2].answers.choices, ITEM_IDS.whyNot)).toBe("");
  });
});

describe("lagrade svar och export", () => {
  it("normaliserar äldre svar och behåller fält från tidigare versioner", () => {
    const a = normalizeAnswers({ company: { name: "X" }, ratings: { film: 4 }, sponsorships: [{ name: "Y" }] }, "2026-01-01") as InterviewAnswers & { ratings?: unknown };
    expect(a.company.name).toBe("X");
    expect(a.company.date).toBe("2026-01-01");
    expect(a.ratings).toEqual({ film: 4 });
    expect(a.sponsorships[0]).toMatchObject({ name: "Y", returns: [], reasons: [] });
    expect(a.choices).toEqual({});
  });
  it("exporten har en rad per intervju, sponsorskap och motprestation, och skyddar mot formler", () => {
    const r = [
      rec("=HYPERLINK()", (a) => {
        sponsor(a, { name: "Frölunda", type: "club", amountOre: kr(500_000), returns: ["events", "travel"], satisfaction: 4 });
        a.choices[returnItemId("events", "value")] = ["5"];
        a.choices[returnItemId("events", "benefit")] = ["staff", "brand"];
        a.choices[ITEM_IDS.challenges] = ["requests"];
      }),
    ];
    const sheets = exportSheets(r);
    const by = (n: string) => sheets.find((s) => s.name === n)!;
    expect(by("Intervjuer").rows.length).toBe(2);
    expect(by("Intervjuer").rows[1][0]).toBe("'=HYPERLINK()");
    expect(by("Sponsorskap").rows[1].slice(2, 6)).toEqual(["Frölunda", "Förening", "", 500_000]);
    expect(by("Sponsorskap").rows[0]).toContain("Förnyar");
    expect(by("Motprestationer").rows.length).toBe(3);
    expect(by("Motprestationer").rows[1].slice(2, 5)).toEqual(["Event och biljetter", 5, "Personalvård och stolthet, Stärkt varumärke"]);
    expect(by("Delfrågor").rows.some((row) => row[5] === "Många förfrågningar")).toBe(true);
  });
});
