import { describe, expect, it } from "vitest";
import { formatSek } from "@/domain/money";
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

describe("sponsorns sammanställning", () => {
  it("visar föreningens uppdatering med företagets bidrag och bara rapporterade resultat", async () => {
    const { useDemo } = await import("@/data/store");
    const { sponsorBrief, sponsorBriefText } = await import("@/data/reporting");
    const { MAIN_PROJECT_ID } = await import("@/data/seed/catalog");
    useDemo.getState().reset();
    expect(useDemo.getState().ensureTourStage("backed").ok).toBe(true);
    let s = useDemo.getState();
    let b = sponsorBrief(s.dataset, MAIN_PROJECT_ID, MAIN_COMPANY_ID, s.today)!;
    expect(b.amountOre).toBe(40_000_000);
    expect(b.tierName).toBe("Main Partner");
    expect(b.results).toHaveLength(0);
    expect(useDemo.getState().ensureTourStage("completed").ok).toBe(true);
    s = useDemo.getState();
    b = sponsorBrief(s.dataset, MAIN_PROJECT_ID, MAIN_COMPANY_ID, s.today)!;
    expect(b.update.title).toBe("Planen är invigd");
    expect(b.results.length).toBeGreaterThan(0);
    expect(b.results.every((r) => r.kind !== "expected")).toBe(true);
    const other = sponsorBrief(
      s.dataset,
      MAIN_PROJECT_ID,
      s.dataset.sponsorships.find((x) => x.projectId === MAIN_PROJECT_ID && x.companyId !== MAIN_COMPANY_ID)!.companyId,
      s.today,
    )!;
    expect(other.update.id).toBe(b.update.id);
    expect(other.amountOre).not.toBe(b.amountOre);
    const text = sponsorBriefText(b, "https://exempel/projekt");
    expect(text).toContain(formatSek(40_000_000));
    expect(text).not.toMatch(/undefined|NaN/);
  });
});
