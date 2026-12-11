import { describe, expect, it } from "vitest";
import { deliveryState } from "@/domain/deliveries";
import { counterperformances, exampleCustomerFacts, sponsorReport } from "../sponsor-report";
import { deliverables, deliverablesFor, isIncluded, matrixCell, tierBenefitLines, TIER_ORDER, valueAreas } from "../offer";
import { generateDataset } from "../seed/generate";
import { MAIN_PROJECT_ID } from "../seed/catalog";
import { companyDashboard } from "../selectors";
import { MAIN_COMPANY_ID } from "../seed/catalog";

describe("företagserbjudandet", () => {
  it("har fyra kundvärden och varje leverabel hör till ett av dem", () => {
    expect(valueAreas.map((a) => a.title)).toEqual(["Ekonomi & affärsnytta", "Hållbarhet & samhällsnytta", "Marknadsföring & exponering", "Enkelhet & uppföljning"]);
    for (const d of deliverables) expect(valueAreas.some((a) => a.id === d.area)).toBe(true);
  });

  it("högre nivåer får allt som lägre nivåer får", () => {
    for (let i = 1; i < TIER_ORDER.length; i++) {
      const lower = deliverablesFor(TIER_ORDER[i - 1]).map((d) => d.id);
      const higher = deliverablesFor(TIER_ORDER[i]).map((d) => d.id);
      for (const id of lower) expect(higher).toContain(id);
    }
  });

  it("certifiering och Impact Report ingår på alla nivåer, oberoende av belopp", () => {
    for (const tone of TIER_ORDER) {
      expect(isIncluded(deliverables.find((d) => d.id === "certified")!, tone)).toBe(true);
      expect(isIncluded(deliverables.find((d) => d.id === "impact-report")!, tone)).toBe(true);
    }
  });

  it("premiumpaketet är tillval under Platinum och ingår därefter", () => {
    const report = deliverables.find((d) => d.id === "finance-report")!;
    expect(matrixCell(report, "gold")).toBe("addon");
    expect(matrixCell(report, "platinum")).toBe("included");
    expect(isIncluded(report, "gold", { premium: true })).toBe(true);
  });

  it("Sörbacka-exemplet stämmer med Gold och premiumpaketet", () => {
    const facts = exampleCustomerFacts(sponsorReport(generateDataset())!);
    expect(facts.costOre).toBe(10_500_000);
    expect(facts.marketValueOre).toBe(13_650_000);
    expect(Math.round(facts.surplusShare * 100)).toBe(30);
    expect(facts.signYears).toBe(10);
    expect(facts.digitalYears).toBe(3);
    expect(facts.followUpYears).toBe(3);
    // Varje motprestation i exemplet finns i katalogen för Gold med premiumpaketet.
    const gold = deliverablesFor("gold", { premium: true }).map((d) => d.id);
    const map: Record<string, string> = { skylt: "sign", digital: "digital", foto: "photo-film", film: "photo-film", artiklar: "articles", some: "some", rapport: "annual-impact", nyttjanderatt: "rights", dokumentation: "finance-report" };
    for (const c of counterperformances) expect(gold).toContain(map[c.id]);
  });

  it("Backaplanens nivåer byggs ur katalogen, med skylten i tio år", () => {
    const backa = generateDataset().projects.find((p) => p.id === MAIN_PROJECT_ID)!;
    const gold = backa.tiers.find((t) => t.tone === "gold")!;
    expect(gold.benefits).toEqual(tierBenefitLines("gold", { signYears: 10 }));
    expect(gold.benefits).toContain("Egen skylt vid anläggningen i 10 år");
  });
});

describe("leveransstatus", () => {
  it("följer projektets läge", () => {
    const before = { fundingReached: false, started: false };
    const done = { fundingReached: true, started: true, completedAt: "2027-06-12" };
    expect(deliveryState("at-start", before, "2027-01-01").state).toBe("upcoming");
    expect(deliveryState("at-completion", done, "2027-07-01").state).toBe("delivered");
    expect(deliveryState("on-site", done, "2027-07-01").state).toBe("ongoing");
    expect(deliveryState("follow-up", done, "2027-07-01")).toEqual({ state: "upcoming", at: "2030-06-12" });
  });

  it("översikten räknar levererat och återstående", () => {
    const d = generateDataset();
    const dash = companyDashboard(d, MAIN_COMPANY_ID, "2026-12-11");
    expect(dash.deliveries.delivered + dash.deliveries.ongoing + dash.deliveries.upcoming).toBeGreaterThan(0);
  });
});
