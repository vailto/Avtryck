import { describe, expect, it } from "vitest";
import {
  areaPointsStats,
  areaStats,
  budgetBucket,
  choiceStats,
  filterInterviews,
  hasValidPoints,
  offeringDrilldown,
  offeringStats,
  rankOfferings,
  serviceInsights,
  sizeBucket,
  top3Stats,
  wtpStats,
} from "../analysis";
import { ALL_OFFERINGS, ALL_QUESTIONS, OFFERING_AREAS, QUESTION_IDS, WTP_SERVICES } from "../guide";
import { emptyAnswers, normalizeAnswers, type InterviewAnswers, type InterviewRecord } from "../types";
import { exportSheets } from "../export";
import { kr } from "@/domain/money";

function rec(id: string, fn: (a: InterviewAnswers) => void, status: InterviewRecord["status"] = "completed"): InterviewRecord {
  const answers = emptyAnswers("2026-12-15");
  answers.company.name = id;
  fn(answers);
  return { id, status, answers, internalNotes: "", followUp: false, step: 0, createdAt: "2026-12-15T10:00:00Z", updatedAt: "2026-12-15T10:00:00Z", completedAt: null };
}

describe("intervjuguiden", () => {
  it("har unika id för frågor och motprestationer", () => {
    const q = ALL_QUESTIONS.map((x) => x.id);
    expect(new Set(q).size).toBe(q.length);
    const o = ALL_OFFERINGS.map((x) => x.id);
    expect(new Set(o).size).toBe(o.length);
    expect(o.length).toBe(30);
    expect(OFFERING_AREAS.length).toBe(5);
  });
  it("tjänsterna för betalningsvilja pekar på befintliga motprestationer", () => {
    for (const s of WTP_SERVICES) for (const id of s.offeringIds) expect(ALL_OFFERINGS.some((o) => o.id === id)).toBe(true);
  });
  it("frågor som analysen läser finns och har val", () => {
    for (const id of Object.values(QUESTION_IDS)) expect(ALL_QUESTIONS.find((q) => q.id === id)?.choice).toBeDefined();
  });
});

describe("poängsättning", () => {
  const records = [
    rec("A", (a) => {
      a.ratings.signage = 5;
      a.ratings.film = "na";
    }),
    rec("B", (a) => {
      a.ratings.signage = 3;
      a.ratings.film = 4;
    }),
    rec("C", () => {}),
  ];
  it("räknar inte obesvarat eller Ej relevant som noll", () => {
    const s = offeringStats(records);
    const signage = s.find((x) => x.id === "signage")!;
    expect(signage.n).toBe(2);
    expect(signage.mean).toBe(4);
    const film = s.find((x) => x.id === "film")!;
    expect(film.n).toBe(1);
    expect(film.mean).toBe(4);
    expect(film.notRelevant).toBe(1);
    expect(s.find((x) => x.id === "photos")!.mean).toBeNull();
  });
  it("snitt per område räknas per företag först", () => {
    const r = [
      rec("A", (a) => {
        a.ratings.signage = 5;
        a.ratings.film = 5;
        a.ratings.photos = 5;
      }),
      rec("B", (a) => {
        a.ratings.signage = 1;
      }),
    ];
    const m = areaStats(r).find((x) => x.id === "marketing")!;
    expect(m.mean).toBe(3);
    expect(m.n).toBe(2);
    expect(areaStats(r).find((x) => x.id === "impact")!.n).toBe(0);
  });
  it("rankar med obesvarade sist", () => {
    const ranked = rankOfferings(offeringStats(records));
    expect(ranked[0].id).toMatch(/signage|film/);
    expect(ranked[ranked.length - 1].mean).toBeNull();
  });
  it("drilldown visar företag med 4–5 och deras kommentarer", () => {
    const r = [
      rec("Hög", (a) => {
        a.ratings.network_access = 5;
        a.ratingComments.network_access = "Viktigt för oss";
        a.top3 = ["network_access", null, null];
      }),
      rec("Låg", (a) => {
        a.ratings.network_access = 2;
      }),
    ];
    const d = offeringDrilldown(r, "network_access")!;
    expect(d.companies.map((c) => c.company)).toEqual(["Hög"]);
    expect(d.companies[0].comment).toBe("Viktigt för oss");
    expect(d.companies[0].inTop3).toBe(1);
  });
});

describe("prioritering", () => {
  it("topp tre viktas 3–2–1", () => {
    const r = [rec("A", (a) => (a.top3 = ["film", "photos", null])), rec("B", (a) => (a.top3 = ["photos", null, null])), rec("C", () => {})];
    const t = top3Stats(r);
    expect(t.n).toBe(2);
    expect(t.items[0]).toMatchObject({ id: "photos", count: 2, weighted: 5, first: 1 });
  });
  it("100-poängsfördelning räknas bara när summan är exakt 100", () => {
    expect(hasValidPoints({ marketing: 50, impact: 50 })).toBe(true);
    expect(hasValidPoints({ marketing: 50, impact: 40 })).toBe(false);
    expect(hasValidPoints({})).toBe(false);
    const r = [rec("A", (a) => (a.areaPoints = { marketing: 60, impact: 40 })), rec("B", (a) => (a.areaPoints = { marketing: 90 })), rec("C", (a) => (a.areaPoints = { network: 100 }))];
    const p = areaPointsStats(r);
    expect(p.n).toBe(2);
    expect(p.items.find((x) => x.id === "marketing")!.mean).toBe(30);
    expect(p.items.find((x) => x.id === "network")!.mean).toBe(50);
  });
});

describe("betalningsvilja", () => {
  it("skiljer på 0 kr, belopp och vet ej", () => {
    const r = [
      rec("A", (a) => (a.wtp.photo_film = { kind: "amount", ore: kr(20_000) })),
      rec("B", (a) => (a.wtp.photo_film = { kind: "zero" })),
      rec("C", (a) => (a.wtp.photo_film = { kind: "unknown" })),
      rec("D", () => {}),
    ];
    const w = wtpStats(r).find((x) => x.id === "photo_film")!;
    expect(w.n).toBe(2);
    expect(w.unknown).toBe(1);
    expect(w.shareWilling).toBe(0.5);
    expect(w.meanOre).toBe(kr(10_000));
    expect(w.meanWillingOre).toBe(kr(20_000));
  });
  it("klassar tjänster först vid tillräckligt många jämförbara svar", () => {
    const many = Array.from({ length: 5 }, (_, i) =>
      rec(`F${i}`, (a) => {
        a.ratings.photos = 5;
        a.ratings.film = 4;
        a.wtp.photo_film = { kind: "amount", ore: kr(10_000) };
        a.ratings.bookkeeping = 5;
        a.wtp.finance_docs = { kind: "zero" };
      }),
    );
    const ins = serviceInsights(many);
    expect(ins.find((s) => s.id === "photo_film")!.category).toBe("premium");
    expect(ins.find((s) => s.id === "finance_docs")!.category).toBe("base");
    expect(serviceInsights(many.slice(0, 2)).find((s) => s.id === "photo_film")!.category).toBe("too_few");
  });
});

describe("filter och val", () => {
  it("filtrerar på storlek, budget och status", () => {
    const r = [
      rec("Litet", (a) => {
        a.company.employees = 5;
        a.company.annualBudgetOre = kr(20_000);
      }),
      rec("Stort", (a) => {
        a.company.employees = 300;
        a.company.annualBudgetOre = kr(600_000);
      }),
      rec("Påbörjat", (a) => (a.company.employees = 5), "in_progress"),
    ];
    expect(filterInterviews(r, { size: "1-9" }).map((x) => x.id)).toEqual(["Litet"]);
    expect(filterInterviews(r, { size: "1-9", includeInProgress: true }).length).toBe(2);
    expect(filterInterviews(r, { budget: "500+" }).map((x) => x.id)).toEqual(["Stort"]);
    expect(sizeBucket(null)).toBeNull();
    expect(budgetBucket(kr(50_000))).toBe("50-199");
  });
  it("överhoppade frågor räknas inte", () => {
    const r = [
      rec("A", (a) => (a.choices[QUESTION_IDS.challenges] = ["requests_time"])),
      rec("B", (a) => {
        a.choices[QUESTION_IDS.challenges] = ["requests_time"];
        a.skipped = [QUESTION_IDS.challenges];
      }),
      rec("C", () => {}),
    ];
    const c = choiceStats(r, QUESTION_IDS.challenges);
    expect(c.n).toBe(1);
    expect(c.options.find((o) => o.id === "requests_time")!.count).toBe(1);
  });
});

describe("lagrade svar och export", () => {
  it("normaliserar äldre eller ofullständiga svar", () => {
    const a = normalizeAnswers({ company: { name: "X" }, top3: ["film"] }, "2026-01-01");
    expect(a.company.name).toBe("X");
    expect(a.company.date).toBe("2026-01-01");
    expect(a.top3).toEqual(["film", null, null]);
    expect(a.ratings).toEqual({});
  });
  it("exporten har en rad per intervju och skyddar mot formler", () => {
    const r = [rec("=HYPERLINK()", (a) => (a.ratings.signage = 4))];
    const sheets = exportSheets(r);
    expect(sheets[0].rows.length).toBe(2);
    expect(sheets[0].rows[1][0]).toBe("'=HYPERLINK()");
    expect(sheets[1].rows.length).toBe(2);
  });
});
