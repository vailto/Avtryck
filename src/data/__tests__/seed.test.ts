import { describe, expect, it } from "vitest";
import { activeSponsorships, createSponsorship, fundingSnapshot, fundingTargets, projectLedger } from "@/domain/funding";
import { companyTotals } from "@/domain/impact";
import { DEMO_TODAY, MAIN_COMPANY_ID, MAIN_PROJECT_ID } from "../seed/catalog";
import { generateDataset } from "../seed/generate";

const data = generateDataset();

describe("demodata", () => {
  it("är deterministisk", () => {
    expect(JSON.stringify(generateDataset())).toBe(JSON.stringify(data));
  });

  it("har rätt storlek", () => {
    expect(data.projects.length).toBe(20);
    expect(data.companies.length).toBe(30);
    expect(data.organizations.length).toBeGreaterThanOrEqual(10);
  });

  it("refererar bara till poster som finns", () => {
    const projectIds = new Set(data.projects.map((p) => p.id));
    const companyIds = new Set(data.companies.map((c) => c.id));
    const orgIds = new Set(data.organizations.map((o) => o.id));
    for (const p of data.projects) expect(orgIds.has(p.organizationId)).toBe(true);
    for (const s of data.sponsorships) {
      expect(projectIds.has(s.projectId)).toBe(true);
      expect(companyIds.has(s.companyId)).toBe(true);
      const tier = data.projects.find((p) => p.id === s.projectId)!.tiers.find((t) => t.id === s.tierId);
      expect(tier?.amountOre).toBe(s.amountOre);
    }
    for (const t of data.transactions) expect(projectIds.has(t.projectId)).toBe(true);
    for (const e of data.events) expect(projectIds.has(e.projectId)).toBe(true);
  });

  it("håller nivåernas platser och projektens tak", () => {
    for (const p of data.projects) {
      const active = activeSponsorships(data.sponsorships, data.transactions).filter((s) => s.projectId === p.id);
      for (const tier of p.tiers) {
        if (tier.maxSlots !== null) expect(active.filter((s) => s.tierId === tier.id).length).toBeLessThanOrEqual(tier.maxSlots);
      }
      expect(projectLedger(p.id, data.transactions).committedOre).toBeLessThanOrEqual(fundingTargets(p).cap.grossOre);
    }
  });

  it("har budgetar som summerar till ordinarie mål", () => {
    for (const p of data.projects) {
      const sum = p.budget.reduce((s, b) => s + b.amountOre, 0);
      expect(sum).toBe(fundingTargets(p).goal.level.netAmountOre);
    }
  });

  it("har färdiga projekt som faktiskt är finansierade och utbetalda", () => {
    for (const p of data.projects.filter((x) => x.completedAt)) {
      const s = fundingSnapshot(p, data.transactions, DEMO_TODAY);
      expect(s.status).toBe("closed_funded");
      const l = projectLedger(p.id, data.transactions);
      expect(l.paidOre).toBe(l.committedOre);
      expect(l.platformFeeOre + l.payoutOre).toBe(l.paidOre);
    }
  });

  it("visar ett underfinansierat projekt där utfästelserna hävts", () => {
    const lund = data.projects.find((p) => p.id === "p-pollinatorer-lund")!;
    expect(fundingSnapshot(lund, data.transactions, DEMO_TODAY).status).toBe("closed_unfunded");
    const l = projectLedger(lund.id, data.transactions);
    expect(l.committedOre).toBe(0);
    expect(l.returnedToBudgetOre).toBe(l.paidOre);
    expect(l.paidOre).toBeGreaterThan(0);
  });

  it("visar ett överfinansierat projekt som nått sitt extramål", () => {
    const skate = data.projects.find((p) => p.id === "p-skatepark-angered")!;
    const s = fundingSnapshot(skate, data.transactions, DEMO_TODAY);
    expect(s.levelsReached.some((l) => l.kind === "stretch")).toBe(true);
  });

  it("låter Nordvik backa huvudprojektet som Main Partner under demon", () => {
    const main = data.projects.find((p) => p.id === MAIN_PROJECT_ID)!;
    const s = fundingSnapshot(main, data.transactions, DEMO_TODAY);
    expect(s.status).toBe("open");
    expect(data.sponsorships.some((x) => x.projectId === MAIN_PROJECT_ID && x.companyId === MAIN_COMPANY_ID)).toBe(false);
    expect(data.sponsorships.some((x) => x.projectId === MAIN_PROJECT_ID && x.tierId.endsWith("-main"))).toBe(false);
    expect(companyTotals(MAIN_COMPANY_ID, data.sponsorships, data.transactions).projectCount).toBeGreaterThanOrEqual(5);
  });

  it("når miniminivån när Nordvik backar huvudprojektet i demon", () => {
    const main = data.projects.find((p) => p.id === MAIN_PROJECT_ID)!;
    let n = 0;
    const out = createSponsorship({
      project: main,
      tierId: `${MAIN_PROJECT_ID}-main`,
      companyId: MAIN_COMPANY_ID,
      companyName: "Nordvik Fastigheter",
      sponsorships: data.sponsorships,
      transactions: data.transactions,
      now: DEMO_TODAY,
      newId: (p) => `${p}-t${++n}`,
    });
    const after = fundingSnapshot(main, [...data.transactions, ...out.transactions], DEMO_TODAY);
    expect(after.status).toBe("minimum_reached");
    expect(out.events.map((e) => e.type)).toContain("minimum_reached");
  });
});
