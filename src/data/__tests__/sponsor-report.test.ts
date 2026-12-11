import { describe, expect, it } from "vitest";
import { kr } from "@/domain/money";
import { generateDataset } from "../seed/generate";
import { attachments, counterperformances, sponsorReport } from "../sponsor-report";

describe("exempelrapporten", () => {
  const r = sponsorReport(generateDataset());

  it("har samma siffror som beställningen", () => {
    expect(r).not.toBeNull();
    expect(r!.summary.costOre).toBe(kr(105_000));
    expect(r!.summary.marketValueOre).toBe(kr(136_500));
    expect(r!.summary.differenceOre).toBe(kr(31_500));
    expect(Math.round(r!.summary.valueRatio * 100)).toBe(130);
  });

  it("räknar projektets siffror ur demodatan", () => {
    expect(r!.projectBudgetOre).toBe(kr(1_200_000));
    expect(r!.projectFinancingOre).toBe(kr(1_310_000));
  });

  it("periodiserar hela kostnaden, varken mer eller mindre", () => {
    expect(r!.periodization.totalOre).toBe(kr(105_000));
    expect(r!.costByAccount.reduce((s, a) => s + a.ore, 0)).toBe(kr(105_000));
  });

  it("varje faktura motsvaras av motprestationer värda minst fakturabeloppet", () => {
    r!.coverage.forEach((c) => expect(c.valueOre).toBeGreaterThanOrEqual(c.amountOre));
  });

  it("premiumpaketet visar listpris, rabatt och paketpris som går ihop", () => {
    expect(r!.premium.priceOre).toBe(kr(5_000));
    expect(r!.premium.listOre - r!.premium.discountOre).toBe(r!.premium.priceOre);
  });

  it("varje bilaga som en motprestation pekar på finns", () => {
    const ids = new Set(attachments.map((a) => a.id));
    counterperformances.forEach((c) => c.attachments.forEach((a) => expect(ids.has(a)).toBe(true)));
  });
});
