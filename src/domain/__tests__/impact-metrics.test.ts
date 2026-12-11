import { describe, expect, it } from "vitest";
import { kr } from "../money";
import { activityHoursPerYear, allocateImpact, certificationLevel, costPerUnit, overYears, type CertEvidence } from "../impact-metrics";

const none: CertEvidence = {
  fundingVerified: false,
  publicPurposeDocumented: false,
  participationRegistered: false,
  projectCompleted: false,
  resultDocumented: false,
  goalsReviewed: false,
  impactReportCompiled: false,
  followedUpAfterCompletion: false,
  actualUseDocumented: false,
  reviewedByMethod: false,
};

describe("impact-metrics", () => {
  it("räknar aktivitetstimmar ur besök i månaden", () => {
    expect(activityHoursPerYear(550)).toBe(6_600);
    expect(activityHoursPerYear(550, 1, 9)).toBe(4_950);
  });

  it("räknar kostnad per enhet i hela kronor", () => {
    expect(costPerUnit(kr(1_310_000), 6_600)).toBe(kr(198));
    expect(costPerUnit(kr(1_310_000), 66_000)).toBe(kr(20));
    expect(costPerUnit(kr(100), 0)).toBeNull();
  });

  it("fördelar effekten utan dubbelräkning", () => {
    const shares = allocateImpact(6_600, [kr(400_000), kr(100_000), kr(810_000)]);
    expect(shares.reduce((s, x) => s + x, 0)).toBe(6_600);
    expect(shares[1]).toBe(504);
  });

  it("räknar över livslängden som intervall", () => {
    expect(overYears(6_600, [10, 12])).toEqual([66_000, 79_200]);
    expect(overYears(6_600, 3)).toEqual([19_800, 19_800]);
  });

  it("nivån bygger på underlag, inte belopp", () => {
    expect(certificationLevel(none)).toBeNull();
    const partner = { ...none, fundingVerified: true, publicPurposeDocumented: true, participationRegistered: true };
    expect(certificationLevel(partner)).toBe("partner");
    const certified = { ...partner, projectCompleted: true, resultDocumented: true, goalsReviewed: true, impactReportCompiled: true };
    expect(certificationLevel(certified)).toBe("certified");
    expect(certificationLevel({ ...certified, followedUpAfterCompletion: true, actualUseDocumented: true })).toBe("certified");
    expect(certificationLevel({ ...certified, followedUpAfterCompletion: true, actualUseDocumented: true, reviewedByMethod: true })).toBe("verified_impact");
  });
});
