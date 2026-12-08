import { describe, expect, it } from "vitest";
import { generateDataset } from "@/data/seed/generate";
import { DEMO_TODAY, MAIN_COMPANY_ID, SECOND_COMPANY_ID } from "@/data/seed/catalog";
import { companyInsights } from "@/data/selectors";

describe("companyInsights", () => {
  const d = generateDataset();

  it("fördelar hela engagemanget per år och per kategori", () => {
    for (const id of [MAIN_COMPANY_ID, SECOND_COMPANY_ID]) {
      const i = companyInsights(d, id, DEMO_TODAY);
      expect(i.byYear.reduce((s, y) => s + y.ore, 0)).toBe(i.totalOre);
      expect(i.byCategory.reduce((s, c) => s + c.ore, 0)).toBe(i.totalOre);
      expect(i.places).toHaveLength(i.projectCount);
      expect(i.byYear.at(-1)!.year).toBe(DEMO_TODAY.slice(0, 4));
    }
  });

  it("ger sparbanken en mindre men egen historik", () => {
    const bank = companyInsights(d, SECOND_COMPANY_ID, DEMO_TODAY);
    const nordvik = companyInsights(d, MAIN_COMPANY_ID, DEMO_TODAY);
    expect(bank.projectCount).toBeGreaterThanOrEqual(3);
    expect(bank.completed).toBeGreaterThanOrEqual(2);
    expect(bank.totalOre).toBeLessThan(nordvik.totalOre);
  });
});
