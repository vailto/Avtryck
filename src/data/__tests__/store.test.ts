import { describe, expect, it } from "vitest";
import { fundingSnapshot, projectLedger } from "@/domain/funding";
import { MAIN_COMPANY_ID, MAIN_PROJECT_ID } from "../seed/catalog";
import { companyDashboard, nordvikDeal, projectById } from "../selectors";
import { tourStageOf, useDemo } from "../store";

describe("demoflödet", () => {
  it("går från sponsring till färdigställt projekt med rapporterade resultat", () => {
    const s = useDemo.getState();
    s.reset();
    s.setPersona({ role: "company", companyId: MAIN_COMPANY_ID });
    expect(useDemo.getState().sponsor(MAIN_PROJECT_ID, `${MAIN_PROJECT_ID}-main`)).toEqual({ ok: true });
    expect(useDemo.getState().publishUpdate(MAIN_PROJECT_ID, "Tack Nordvik!", "")).toEqual({ ok: true });
    expect(useDemo.getState().fastForwardToCompleted(MAIN_PROJECT_ID)).toEqual({ ok: true });

    const { dataset, today } = useDemo.getState();
    const p = projectById(dataset, MAIN_PROJECT_ID)!;
    expect(p.completedAt).toBeTruthy();
    // Demoklockan flyttas fram: bygget tar flera månader efter att insamlingen stängts.
    expect(p.completedAt! > p.fundingClosedAt!).toBe(true);
    expect(today > p.completedAt!).toBe(true);
    expect(fundingSnapshot(p, dataset.transactions, today).status).toBe("closed_funded");
    const ledger = projectLedger(p.id, dataset.transactions);
    expect(ledger.paidOre).toBe(ledger.committedOre);
    expect(dataset.measurements.some((m) => m.projectId === p.id && m.kind === "reported")).toBe(true);

    const dash = companyDashboard(dataset, MAIN_COMPANY_ID, today);
    expect(dash.rows.find((r) => r.project.id === MAIN_PROJECT_ID)?.project.completedAt).toBeTruthy();
    const main = dash.results.find((r) => r.project.id === MAIN_PROJECT_ID)!;
    expect(main.amountOre).toBeGreaterThan(0);
    expect(main.share).toBeGreaterThan(0);
    expect(main.results.map((r) => r.value)).toContain("550+");
  });

  it("återställs till ursprungsläget", () => {
    useDemo.getState().reset();
    const p = projectById(useDemo.getState().dataset, MAIN_PROJECT_ID)!;
    expect(p.completedAt).toBeUndefined();
    expect(useDemo.getState().today).toBe("2026-12-08");
  });
});

describe("ansökan och granskning", () => {
  it("går från ansökan till publicerat projekt", async () => {
    const { exampleApplication } = await import("../application");
    const { reviewChecks } = await import("@/domain/application");
    const { publishedProjects } = await import("../selectors");
    useDemo.getState().reset();
    useDemo.getState().setPersona({ role: "initiator", organizationId: "o-kvarnbacken" });
    const res = useDemo.getState().submitApplication(exampleApplication);
    expect(res.ok).toBe(true);
    const p = useDemo.getState().dataset.projects.find((x) => x.slug === res.slug)!;
    expect(p.reviewStatus).toBe("submitted");
    expect(publishedProjects(useDemo.getState().dataset).some((x) => x.id === p.id)).toBe(false);

    expect(useDemo.getState().decideReview(p.id, "changes_requested", { landowner: "needs_info" }, "Skicka med markavtalet.")).toEqual({ ok: true });
    expect(useDemo.getState().resubmitApplication(p.id)).toEqual({ ok: true });
    const checks = Object.fromEntries(reviewChecks.map((c) => [c.id, "ok" as const]));
    expect(useDemo.getState().decideReview(p.id, "approved", checks, "")).toEqual({ ok: true });
    expect(publishedProjects(useDemo.getState().dataset).some((x) => x.id === p.id)).toBe(true);
  });

  it("låter föreningen lägga till en nivå som fler företag sedan når", () => {
    useDemo.getState().reset();
    useDemo.getState().setPersona({ role: "company", companyId: MAIN_COMPANY_ID });
    useDemo.getState().sponsor(MAIN_PROJECT_ID, `${MAIN_PROJECT_ID}-main`);
    expect(useDemo.getState().addStretchGoal(MAIN_PROJECT_ID, "Konstgräs på grusytan", "", 1_700_000)).toEqual({ ok: true });
    expect(useDemo.getState().fillToGoal(MAIN_PROJECT_ID, 1.1)).toEqual({ ok: true });
    const { dataset, today } = useDemo.getState();
    const snap = fundingSnapshot(projectById(dataset, MAIN_PROJECT_ID)!, dataset.transactions, today);
    expect(snap.ratioToGoal).toBeGreaterThanOrEqual(1.1);
    expect(snap.levelsReached.some((l) => l.kind === "stretch")).toBe(true);
  });
});

describe("rundturens lägen", () => {
  it("sätter huvudprojektet i rätt läge åt båda hållen och räknar Nordvik en gång", () => {
    const s = useDemo.getState();
    s.reset();
    const nordvikCount = () =>
      useDemo.getState().dataset.sponsorships.filter((x) => x.projectId === MAIN_PROJECT_ID && x.companyId === MAIN_COMPANY_ID).length;
    expect(tourStageOf(useDemo.getState().dataset)).toBe("start");
    expect(useDemo.getState().ensureTourStage("completed").ok).toBe(true);
    expect(tourStageOf(useDemo.getState().dataset)).toBe("completed");
    expect(nordvikCount()).toBe(1);
    expect(useDemo.getState().ensureTourStage("backed").ok).toBe(true);
    expect(tourStageOf(useDemo.getState().dataset)).toBe("backed");
    expect(nordvikCount()).toBe(1);
    expect(useDemo.getState().ensureTourStage("backed")).toEqual({ ok: true });
    expect(nordvikCount()).toBe(1);
    expect(useDemo.getState().ensureTourStage("start").ok).toBe(true);
    expect(nordvikCount()).toBe(0);
  });

  it("visar affären när Nordvik backar: före, efter, passerad grundnivå och beräknad avgift", () => {
    const s = useDemo.getState();
    s.reset();
    s.ensureTourStage("backed");
    const { dataset, today } = useDemo.getState();
    const deal = nordvikDeal(dataset, today)!;
    expect(deal.afterOre - deal.beforeOre).toBe(deal.amountOre);
    expect(deal.beforeOre).toBeLessThan(deal.goal.grossOre);
    expect(deal.afterOre).toBeGreaterThanOrEqual(deal.goal.grossOre);
    expect(deal.crossed.some((c) => c.level.kind === "goal")).toBe(true);
    expect(deal.feeIfClosedOre).toBe(Math.round(deal.afterOre * 0.08));
    expect(deal.feeCollectedOre).toBe(0);
  });
});
