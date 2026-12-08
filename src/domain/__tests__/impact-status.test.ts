import { describe, expect, it } from "vitest";
import { companyImpact, companyShare, companyTotals } from "../impact";
import { canChangeExecution, canChangeReview } from "../status";
import { makeProject, pledge } from "./fixtures";

describe("statusbyten", () => {
  it("låter bara admin godkänna projekt", () => {
    expect(canChangeReview("submitted", "approved", "admin")).toBe(true);
    expect(canChangeReview("submitted", "approved", "initiator")).toBe(false);
  });
  it("tillåter inte att hoppa över genomförandet", () => {
    expect(canChangeExecution("planning", "completed", "initiator")).toBe(false);
    expect(canChangeExecution("in_progress", "completed", "initiator")).toBe(true);
  });
});

describe("samhällsnytta och sponsringshistorik", () => {
  const p1 = makeProject({
    id: "p1",
    impactMetrics: [{ id: "m1", key: "area_m2", label: "Ny idrottsyta", unit: "m²", expectedValue: 2000, aggregatable: true }],
  });
  const p2 = makeProject({
    id: "p2",
    impactMetrics: [
      { id: "m2", key: "area_m2", label: "Ny idrottsyta", unit: "m²", expectedValue: 1000, aggregatable: true },
      { id: "m3", key: "lifetime", label: "Livslängd", unit: "år", expectedValue: 15, aggregatable: false },
    ],
  });
  const a = pledge("p1", "nordvik", "gold", 150_000);
  const b = pledge("p1", "other", "gold", 150_000);
  const c = pledge("p2", "nordvik", "bronze", 25_000);
  const sponsorships = [a.s, b.s, c.s];
  const transactions = [a.t, b.t, c.t];

  it("tillskriver bara företagets andel", () => {
    expect(companyShare("p1", "nordvik", sponsorships, transactions)).toBe(0.5);
    expect(companyShare("p2", "nordvik", sponsorships, transactions)).toBe(1);
  });

  it("summerar utan dubbelräkning och hoppar över icke summerbara mätpunkter", () => {
    const rows = companyImpact({ companyId: "nordvik", projects: [p1, p2], sponsorships, transactions, measurements: [] });
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ projectTotal: 3000, attributed: 2000, weakestKind: "expected" });
  });

  it("räknar ihop företagets historik ur sponsringarna", () => {
    expect(companyTotals("nordvik", sponsorships, transactions)).toEqual({ committedOre: 17_500_000, projectCount: 2 });
  });
});
