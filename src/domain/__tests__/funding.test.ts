import { describe, expect, it } from "vitest";
import {
  addStretchGoal,
  checkSponsorship,
  closeCampaign,
  createSponsorship,
  fundingSnapshot,
  fundingTargets,
  projectLedger,
  tierUsage,
} from "../funding";
import { kr } from "../money";
import { makeProject, newId, pledge } from "./fixtures";

const now = "2026-12-08";

describe("finansieringsstatus", () => {
  it("räknar insamlat belopp ur transaktioner", () => {
    const p = makeProject();
    const a = pledge(p.id, "c1", "gold", 150_000);
    const b = pledge(p.id, "c2", "bronze", 25_000);
    expect(projectLedger(p.id, [a.t, b.t]).committedOre).toBe(kr(175_000));
  });

  it("är inte publicerat innan granskning är godkänd", () => {
    const p = makeProject({ reviewStatus: "submitted" });
    expect(fundingSnapshot(p, [], now).status).toBe("not_published");
  });

  it("går från pågående till nått mål och fortsätter över målet", () => {
    const p = makeProject();
    const t = fundingTargets(p);
    const snap = (ore: number) => fundingSnapshot(p, [{ id: "x", type: "pledge", projectId: p.id, amountOre: ore, at: now }], now);
    expect(snap(t.goal.grossOre - 100).status).toBe("open");
    expect(snap(t.goal.grossOre).status).toBe("goal_reached");
    const over = snap(t.goal.grossOre * 2);
    expect(over.status).toBe("goal_reached");
    expect(over.isOpenForSponsoring).toBe(true);
    expect(over.ratioToGoal).toBeCloseTo(2);
  });

  it("visar vilka nivåer som är finansierade", () => {
    const p = makeProject();
    const t = fundingTargets(p);
    const s = fundingSnapshot(p, [{ id: "x", type: "pledge", projectId: p.id, amountOre: t.goal.grossOre, at: now }], now);
    expect(s.levelsReached.map((l) => l.id)).toEqual(["goal"]);
    expect(s.nextLevel?.level.id).toBe("light");
  });

  it("markerar avslutad insamling som underfinansierad under målet", () => {
    const p = makeProject({ campaignClosesAt: "2026-11-30" });
    expect(fundingSnapshot(p, [], now).status).toBe("closed_unfunded");
  });
});

describe("sponsringsnivåer", () => {
  it("stoppar fler sponsorer än nivån har platser", () => {
    const p = makeProject();
    const a = pledge(p.id, "c1", "gold", 150_000);
    const b = pledge(p.id, "c2", "gold", 150_000);
    const check = checkSponsorship({ project: p, tierId: "gold", companyId: "c3", sponsorships: [a.s, b.s], transactions: [a.t, b.t], now });
    expect(check).toMatchObject({ ok: false, reason: "tier_full" });
    expect(tierUsage(p, [a.s, b.s], [a.t, b.t]).find((u) => u.tier.id === "gold")?.remaining).toBe(0);
  });

  it("tar emot sponsring även över målet", () => {
    const p = makeProject();
    const big = { id: "x", type: "pledge" as const, projectId: p.id, amountOre: fundingTargets(p).goal.grossOre * 3, at: now };
    expect(checkSponsorship({ project: p, tierId: "gold", companyId: "c9", sponsorships: [], transactions: [big], now })).toEqual({ ok: true });
  });

  it("stängs för sponsring när insamlingen avslutats i förtid", () => {
    const p = makeProject({ fundingClosedAt: "2026-12-01" });
    expect(checkSponsorship({ project: p, tierId: "bronze", companyId: "c9", sponsorships: [], transactions: [], now })).toMatchObject({ ok: false, reason: "not_open" });
  });

  it("skapar sponsring, utfästelse och tidslinjehändelser", () => {
    const p = makeProject();
    const out = createSponsorship({ project: p, tierId: "main", companyId: "c1", companyName: "Nordvik Fastigheter", sponsorships: [], transactions: [], now, newId });
    expect(out.sponsorships).toHaveLength(1);
    expect(out.transactions[0]).toMatchObject({ type: "pledge", amountOre: kr(1_000_000) });
    expect(out.events.map((e) => e.type)).toEqual(["first_sponsor", "funding_50"]);
  });
});

describe("avslutad insamling", () => {
  it("återbetalar vid underfinansiering", () => {
    const p = makeProject({ campaignClosesAt: "2026-11-30" });
    const a = pledge(p.id, "c1", "gold", 150_000);
    const paid = { id: "pay", type: "payment" as const, projectId: p.id, companyId: "c1", sponsorshipId: a.s.id, amountOre: a.s.amountOre, at: now };
    const out = closeCampaign({ project: p, sponsorships: [a.s], transactions: [a.t, paid], now, newId });
    expect(out.transactions.map((t) => t.type)).toEqual(["pledge_cancelled", "refund"]);
    const ledger = projectLedger(p.id, [a.t, paid, ...out.transactions]);
    expect(ledger.committedOre).toBe(0);
    expect(ledger.refundedOre).toBe(ledger.paidOre);
  });

  it("för tillbaka till samhällsbudget när villkoren säger så", () => {
    const p = makeProject({ campaignClosesAt: "2026-11-30", underfundingPolicy: "return_to_budget" });
    const a = pledge(p.id, "c1", "gold", 150_000);
    const paid = { id: "pay", type: "payment" as const, projectId: p.id, companyId: "c1", sponsorshipId: a.s.id, amountOre: a.s.amountOre, at: now };
    const out = closeCampaign({ project: p, sponsorships: [a.s], transactions: [a.t, paid], now, newId });
    expect(out.transactions.map((t) => t.type)).toEqual(["pledge_cancelled", "returned_to_budget"]);
  });

  it("drar avgift och betalar ut netto vid överfinansiering", () => {
    const p = makeProject();
    const t = fundingTargets(p);
    const over = { id: "x", type: "pledge" as const, projectId: p.id, amountOre: t.stretch[0].grossOre, at: now };
    const out = closeCampaign({ project: p, sponsorships: [], transactions: [over], now, newId });
    const fee = out.transactions.find((x) => x.type === "platform_fee")!.amountOre;
    const payout = out.transactions.find((x) => x.type === "payout")!.amountOre;
    expect(fee + payout).toBe(t.stretch[0].grossOre);
    expect(payout).toBeGreaterThanOrEqual(kr(1_700_000));
  });
});

describe("utbyggnadsnivåer", () => {
  it("läggs över den högsta nivån, blir nytt finansieringsmål och meddelar sponsorerna", () => {
    const p = makeProject();
    const out = addStretchGoal({ project: p, name: "Läktare", description: "", netAmountOre: kr(1_800_000), transactions: [], now, newId });
    expect(fundingTargets(out.project).top.level).toMatchObject({ kind: "stretch", name: "Läktare", netAmountOre: kr(1_800_000) });
    expect(out.events[0].title).toBe("Ny nivå: Läktare");
    expect(() => addStretchGoal({ project: p, name: "Liten", description: "", netAmountOre: kr(1_600_000), transactions: [], now, newId })).toThrow(/högre/);
  });

  it("räknar procent mot den högsta nivån", () => {
    const p = makeProject();
    const top = fundingTargets(p).top.grossOre;
    const s = fundingSnapshot(p, [{ id: "x", type: "pledge", projectId: p.id, amountOre: Math.round(top * 1.32), at: now }], now);
    expect(s.ratioToTop).toBeCloseTo(1.32);
    expect(s.status).toBe("goal_reached");
  });

  it("ger en händelse när ett extramål nås", () => {
    const p = makeProject();
    const big = { id: "x", type: "pledge" as const, projectId: p.id, amountOre: fundingTargets(p).stretch[0].grossOre - kr(10_000), at: now };
    const out = createSponsorship({ project: p, tierId: "bronze", companyId: "c1", companyName: "Test AB", sponsorships: [], transactions: [big], now, newId });
    expect(out.events.map((e) => e.type)).toContain("stretch_reached");
  });

  it("kan inte läggas till efter insamlingen", () => {
    const p = makeProject({ campaignClosesAt: "2026-11-30" });
    expect(() => addStretchGoal({ project: p, name: "X", description: "", netAmountOre: kr(5_000_000), transactions: [], now, newId })).toThrow();
  });
});
