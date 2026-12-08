import { describe, expect, it } from "vitest";
import { companyLibrary } from "@/data/materials";
import { pressReleaseFor, pressReleaseText } from "@/data/press";
import { annualImpactReport } from "@/data/reporting";
import { DEMO_TODAY, MAIN_COMPANY_ID, SECOND_COMPANY_ID } from "@/data/seed/catalog";
import { generateDataset } from "@/data/seed/generate";

describe("pressmaterial och impact report", () => {
  const d = generateDataset();
  it("ger ett pressmeddelande för varje genomfört projekt i biblioteket", () => {
    for (const id of [MAIN_COMPANY_ID, SECOND_COMPANY_ID]) {
      for (const p of companyLibrary(d, id)) {
        const pr = pressReleaseFor(d, p.id, id)!;
        expect(pr.headline).toContain(p.name);
        expect(pressReleaseText(pr)).not.toMatch(/undefined|NaN/);
      }
    }
  });
  it("ger inget pressmeddelande för ett projekt som inte är klart", () => {
    const open = d.projects.find((p) => !p.completedAt)!;
    expect(pressReleaseFor(d, open.id, MAIN_COMPANY_ID)).toBeNull();
  });
  it("visar höjdpunkter även när inget projekt invigts i år", () => {
    const r = annualImpactReport(d, SECOND_COMPANY_ID, DEMO_TODAY);
    expect(r.highlights.length).toBeGreaterThan(0);
  });
});
