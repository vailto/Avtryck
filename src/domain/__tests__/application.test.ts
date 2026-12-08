import { describe, expect, it } from "vitest";
import { decideReview, emptyApplication, reviewChecks, slugify, uniqueSlug, validateApplication } from "../application";
import type { Project, Review } from "../types";
import { exampleApplication } from "@/data/application";
import { generateDataset } from "@/data/seed/generate";

const ids = () => {
  let n = 0;
  return (p: string) => `${p}-t${++n}`;
};

describe("projektansökan", () => {
  it("godkänner exempelansökan och underkänner en tom", () => {
    expect(validateApplication(exampleApplication)).toEqual({});
    const e = validateApplication(emptyApplication);
    expect(e.name).toBeTruthy();
    expect(e.goalKr).toBeTruthy();
    expect(e.landownerApproved).toBeTruthy();
  });

  it("kontrollerar att miniminivån hänger ihop med målet", () => {
    expect(validateApplication({ ...exampleApplication, minimumKr: 700_000 }).minimumKr).toMatch(/högre/);
    expect(validateApplication({ ...exampleApplication, minimumKr: 100_000 }).minimumKr).toMatch(/halva/);
    expect(validateApplication({ ...exampleApplication, stretchName: "" }).stretchName).toBeTruthy();
  });

  it("visar bara fel för det aktuella steget", () => {
    const e = validateApplication(emptyApplication, "project");
    expect(Object.keys(e).sort()).toEqual(["beneficiaries", "description", "name", "problem", "shortDescription"]);
  });

  it("skapar läsbara och unika slugs", () => {
    expect(slugify("Padelbana vid Kvarnbacksskolan – Göteborg")).toBe("padelbana-vid-kvarnbacksskolan-goteborg");
    expect(uniqueSlug("Ny bana", ["ny-bana", "ny-bana-2"])).toBe("ny-bana-3");
  });
});

describe("granskning", () => {
  const d = generateDataset();
  const submitted: Project = d.projects.find((p) => p.reviewStatus === "submitted")!;
  const allOk: Review = { projectId: submitted.id, checks: Object.fromEntries(reviewChecks.map((c) => [c.id, "ok"])) };

  it("publicerar ett godkänt projekt med insamlingsstart i dag", () => {
    const out = decideReview({ project: submitted, review: allOk, decision: "approved", role: "admin", now: "2026-12-08", newId: ids() });
    expect(out.project.reviewStatus).toBe("approved");
    expect(out.project.campaignOpensAt).toBe("2026-12-08");
    expect(out.project.campaignClosesAt > "2026-12-08").toBe(true);
    expect(out.events[0].type).toBe("published");
  });

  it("kräver att alla kontroller är klara innan godkännande", () => {
    expect(() =>
      decideReview({ project: submitted, review: { projectId: submitted.id, checks: { permits: "needs_info" } }, decision: "approved", role: "admin", now: "2026-12-08", newId: ids() }),
    ).toThrow(/kontroller/);
  });

  it("kräver kommentar vid komplettering och låter bara admin besluta", () => {
    expect(() => decideReview({ project: submitted, review: allOk, decision: "changes_requested", role: "admin", now: "2026-12-08", newId: ids() })).toThrow(/kommentar/);
    expect(() => decideReview({ project: submitted, review: allOk, decision: "approved", role: "initiator", now: "2026-12-08", newId: ids() })).toThrow();
  });
});
