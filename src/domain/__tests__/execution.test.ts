import { describe, expect, it } from "vitest";
import { changeExecutionStatus, publishUpdate, reportImpact } from "../execution";
import { closeFundingEarly, fundingSnapshot, fundingTargets, projectLedger } from "../funding";
import { makeProject, newId } from "./fixtures";

const now = "2026-12-08";

describe("genomförande", () => {
  it("avslutar insamlingen i förtid när målet är nått och betalar ut", () => {
    const p = makeProject();
    const goal = fundingTargets(p).goal.grossOre;
    const tx = [{ id: "x", type: "pledge" as const, projectId: p.id, amountOre: goal, at: now }];
    const out = closeFundingEarly({ project: p, sponsorships: [], transactions: tx, now, newId });
    const all = [...tx, ...out.transactions];
    expect(fundingSnapshot(out.project, all, now).status).toBe("closed_funded");
    expect(projectLedger(p.id, all).payoutOre).toBeGreaterThan(0);
  });

  it("vägrar avsluta insamlingen under miniminivån", () => {
    const p = makeProject();
    expect(() => closeFundingEarly({ project: p, sponsorships: [], transactions: [], now, newId })).toThrow();
  });

  it("går från planering till färdigställt och bockar av milstolpar", () => {
    let p = makeProject();
    p = changeExecutionStatus({ project: p, to: "planning", role: "initiator", now, newId }).project;
    expect(p.milestones).toHaveLength(4);
    p = changeExecutionStatus({ project: p, to: "in_progress", role: "initiator", now: "2027-01-10", newId }).project;
    expect(p.milestones[0].completedDate).toBe("2027-01-10");
    const done = changeExecutionStatus({ project: p, to: "completed", role: "initiator", now: "2027-05-01", newId });
    expect(done.project.completedAt).toBe("2027-05-01");
    expect(done.project.milestones.every((m) => m.completedDate)).toBe(true);
    expect(done.events[0].type).toBe("completed");
  });

  it("stoppar otillåtna statusbyten", () => {
    expect(() => changeExecutionStatus({ project: makeProject(), to: "completed", role: "initiator", now, newId })).toThrow();
  });

  it("rapporterar resultat först när projektet är färdigt", () => {
    const p = makeProject({ impactMetrics: [{ id: "m1", key: "area_m2", label: "Yta", unit: "m²", expectedValue: 100, aggregatable: true }] });
    expect(() => reportImpact({ project: p, values: { m1: 120 }, now, newId })).toThrow();
    const out = reportImpact({ project: { ...p, completedAt: now }, values: { m1: 120 }, now, newId });
    expect(out.measurements?.[0]).toMatchObject({ kind: "reported", value: 120 });
  });

  it("kräver rubrik på uppdateringar", () => {
    expect(() => publishUpdate({ project: makeProject(), title: " ", body: "", now, newId })).toThrow();
  });
});
