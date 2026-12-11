import { describe, expect, it } from "vitest";
import { kr } from "../money";
import { allocateCost, allocateProportionally, monthlyCost, periodize, prepaidAt, valuationSummary, type ValuedItem } from "../valuation";

const items: ValuedItem[] = [
  { id: "sign", marketValueOre: kr(75_000), slices: [{ startMonth: "2027-06", months: 120, weight: 1 }] },
  { id: "photo", marketValueOre: kr(6_000), slices: [{ startMonth: "2027-06", months: 1, weight: 1 }] },
  {
    id: "articles",
    marketValueOre: kr(9_000),
    slices: [
      { startMonth: "2027-03", months: 1, weight: 1 },
      { startMonth: "2027-05", months: 1, weight: 1 },
      { startMonth: "2027-10", months: 1, weight: 1 },
    ],
  },
];

describe("valuation", () => {
  it("sammanfattar kostnad mot marknadsvärde", () => {
    const s = valuationSummary(kr(105_000), [{ marketValueOre: kr(136_500) }]);
    expect(s.differenceOre).toBe(kr(31_500));
    expect(s.valueRatio).toBeCloseTo(1.3, 10);
  });

  it("fördelar i hela kronor och summerar exakt", () => {
    const parts = allocateProportionally(kr(100), [1, 1, 1]);
    expect(parts.reduce((s, p) => s + p, 0)).toBe(kr(100));
    expect(parts.every((p) => p % 100 === 0)).toBe(true);
    expect(parts).toEqual([kr(34), kr(33), kr(33)]);
  });

  it("fördelar kostnaden efter marknadsvärde", () => {
    const a = allocateCost(kr(90_000), items);
    expect([...a.values()].reduce((s, v) => s + v, 0)).toBe(kr(90_000));
    expect(a.get("sign")).toBe(kr(75_000));
  });

  it("kostnadsför en skylt linjärt över tio år", () => {
    const m = monthlyCost(kr(60_000), items[0].slices);
    expect(m.size).toBe(120);
    expect(m.get("2027-06")).toBe(kr(500));
    expect(m.get("2037-05")).toBe(kr(500));
  });

  it("periodiserar per kalenderår utan att tappa en krona", () => {
    const p = periodize(kr(105_000), items);
    expect(p.years[0]).toBe(2027);
    expect(p.years[p.years.length - 1]).toBe(2037);
    expect(p.totalOre).toBe(kr(105_000));
    p.rows.forEach((r) => expect(r.byYear.reduce((s, v) => s + v, 0)).toBe(r.allocatedOre));
    const { shortTermOre, longTermOre } = prepaidAt(p, 2027);
    const expensed2027 = p.totalByYear[0];
    expect(expensed2027 + shortTermOre + longTermOre).toBe(kr(105_000));
  });
});
