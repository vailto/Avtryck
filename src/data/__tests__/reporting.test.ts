import { describe, expect, it } from "vitest";
import { employerBranding, sustainabilityReport } from "@/data/reporting";
import { DEMO_TODAY, MAIN_COMPANY_ID, SECOND_COMPANY_ID } from "@/data/seed/catalog";
import { generateDataset } from "@/data/seed/generate";

describe("hållbarhetsrapport och employer branding", () => {
  const d = generateDataset();
  it("bygger texterna ur samma siffror som översikten", () => {
    for (const id of [MAIN_COMPANY_ID, SECOND_COMPANY_ID]) {
      const r = sustainabilityReport(d, id, DEMO_TODAY);
      expect(r.summary).toContain(r.company.name);
      expect(r.summary).toContain(`${r.projectCount} projekt`);
      expect(r.goals.length).toBeGreaterThan(0);
      const e = employerBranding(d, id, DEMO_TODAY);
      expect(e.texts).toHaveLength(4);
      for (const t of e.texts) expect(t.body).not.toMatch(/undefined|NaN/);
    }
  });
});
