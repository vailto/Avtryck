import { describe, expect, it } from "vitest";
import { agreement, globalGoals, impactReport, localGoals, nationalGoals, profileSummary } from "../impact-report";
import { sponsorReport } from "../sponsor-report";
import { generateDataset } from "../seed/generate";

describe("impact-report", () => {
  const d = generateDataset();
  const x = impactReport(d)!;

  it("använder samma siffror som den ekonomiska rapporten", () => {
    const r = sponsorReport(d)!;
    expect(x.r.projectFinancingOre).toBe(r.projectFinancingOre);
    expect(x.r.companyShare).toBeCloseTo(agreement.sponsorshipOre / r.projectFinancingOre);
  });

  it("fördelar projektets timmar utan dubbelräkning", () => {
    expect(x.hours).toBe(6_600);
    expect(x.allocationTotal).toBe(x.hours);
    expect(x.allocatedHours).toBeGreaterThan(400);
    expect(x.allocatedHours).toBeLessThan(600);
  });

  it("Backaplanen är Certified men inte Verified Impact före uppföljningen", () => {
    expect(x.level).toBe("certified");
  });

  it("varje mål har en källa med https-adress och ett utdrag", () => {
    for (const g of [...globalGoals, ...nationalGoals, ...localGoals]) {
      expect(g.source.href).toMatch(/^https:\/\//);
      expect(g.quote.length).toBeGreaterThan(10);
    }
  });

  it("profilens summor räknas ur projektlistan", () => {
    const s = profileSummary();
    expect(s.totalOre).toBe(125_000_000);
    expect(s.years.reduce((a, y) => a + y.amountOre, 0)).toBe(s.totalOre);
    expect(s.areas).toBe(8);
  });
});
