import { describe, expect, it } from "vitest";
import { caseStory, featuredCases } from "@/data/cases";
import { generateDataset } from "@/data/seed/generate";

describe("referenscase", () => {
  const d = generateDataset();
  it("har tre utvalda, genomförda fall med tre röster var", () => {
    const cases = featuredCases(d);
    expect(cases).toHaveLength(3);
    for (const c of cases) {
      expect(c.voices).toHaveLength(3);
      expect(c.fundedRatio).toBeGreaterThanOrEqual(1);
      expect(c.goalDay).not.toBeNull();
      expect(c.curve.at(-1)!.ore).toBe(c.committedOre);
    }
  });
  it("berättar i datumordning från behovet till resultaten", () => {
    for (const c of featuredCases(d)) {
      const dates = c.chapters.map((ch) => ch.at);
      expect(dates).toEqual([...dates].sort());
      expect(c.chapters[0].kind).toBe("need");
      expect(c.chapters.some((ch) => ch.kind === "completed")).toBe(true);
    }
  });
  it("visar aldrig förväntade värden som resultat", () => {
    for (const p of d.projects.filter((x) => x.completedAt)) {
      for (const row of caseStory(d, p.id)!.promise) if (row.kind === "expected") expect(row.result).toBeNull();
    }
  });
  it("ger inget case för projekt som inte är klara", () => {
    expect(caseStory(d, d.projects.find((p) => !p.completedAt)!.id)).toBeNull();
  });
});
