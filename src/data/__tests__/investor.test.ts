import { describe, expect, it } from "vitest";
import { DEMO_TODAY } from "@/data/seed/catalog";
import { generateDataset } from "@/data/seed/generate";
import { investorMetrics } from "@/data/selectors";

describe("investorMetrics", () => {
  const m = investorMetrics(generateDataset(), DEMO_TODAY);
  it("räknar andelar mellan 0 och 1 ur datan", () => {
    expect(m.closedCount).toBeGreaterThan(0);
    expect(m.successRate).toBeGreaterThan(0);
    expect(m.successRate).toBeLessThanOrEqual(1);
    expect(m.repeatRate).toBeGreaterThan(0);
    expect(m.repeatRate).toBeLessThanOrEqual(1);
  });
  it("enhetsekonomin går ihop: avgift plus netto är insamlat", () => {
    expect(m.unit.feeOre + m.unit.netOre).toBe(m.unit.grossOre);
    expect(m.unit.feeOre).toBe(Math.round(m.unit.grossOre * 0.08));
  });
});
