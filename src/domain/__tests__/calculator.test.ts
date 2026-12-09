import { describe, expect, it } from "vitest";
import { compareFunding } from "@/domain/calculator";
import { kr } from "@/domain/money";

describe("compareFunding", () => {
  it("räknar avgift, netto och skillnad för pitchexemplet", () => {
    const r = compareFunding({ viaAvtryckOre: kr(1_600_000), ownFundraisingOre: kr(1_500_000), ownHours: 350, avtryckHours: 60 });
    expect(r.feeOre).toBe(kr(80_000));
    expect(r.netOre).toBe(kr(1_520_000));
    expect(r.differenceOre).toBe(kr(20_000));
    expect(r.hoursSaved).toBe(290);
  });
  it("sparar aldrig negativa timmar", () => {
    expect(compareFunding({ viaAvtryckOre: 0, ownFundraisingOre: 0, ownHours: 10, avtryckHours: 40 }).hoursSaved).toBe(0);
  });
});
