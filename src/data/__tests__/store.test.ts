import { describe, expect, it } from "vitest";
import { fundingSnapshot, projectLedger } from "@/domain/funding";
import { MAIN_COMPANY_ID, MAIN_PROJECT_ID } from "../seed/catalog";
import { companyDashboard, projectById } from "../selectors";
import { useDemo } from "../store";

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
    expect(dash.impact.find((m) => m.key === "area_m2")!.attributed).toBeGreaterThan(0);
  });

  it("återställs till ursprungsläget", () => {
    useDemo.getState().reset();
    const p = projectById(useDemo.getState().dataset, MAIN_PROJECT_ID)!;
    expect(p.completedAt).toBeUndefined();
    expect(useDemo.getState().today).toBe("2026-12-08");
  });
});
