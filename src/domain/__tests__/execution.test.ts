import { describe, expect, it } from "vitest";
import { addYears, changeExecutionStatus, projectProgress, publishUpdate, reportImpact } from "../execution";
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

describe("projectProgress", () => {
  it("visar insamling mot grundnivån innan genomförandet startat", () => {
    const p = projectProgress(makeProject(), { status: "open", ratioToGoal: 0.42 });
    expect(p).toEqual({ phase: "funding", ratio: 0.42, label: "42 % av grundnivån" });
  });
  it("räknar klara delmål under genomförandet", () => {
    const project = {
      ...makeProject(),
      executionStatus: "in_progress" as const,
      milestones: [
        { id: "m1", title: "A", plannedDate: "2026-01-01", completedDate: "2026-01-02" },
        { id: "m2", title: "B", plannedDate: "2026-02-01" },
      ],
    };
    expect(projectProgress(project, { status: "closed_funded", ratioToGoal: 1 })).toEqual({ phase: "execution", ratio: 0.5, label: "1 av 2 delmål klara" });
  });
  it("är klart när projektet är färdigställt", () => {
    const project = { ...makeProject(), executionStatus: "completed" as const };
    expect(projectProgress(project, { status: "closed_funded", ratioToGoal: 1 }).phase).toBe("done");
  });
});

describe("addYears", () => {
  it("ger samma datum år senare", () => {
    expect(addYears("2027-04-18", 3)).toBe("2030-04-18");
  });
  it("gör 29 februari till 28 februari när året inte är skottår", () => {
    expect(addYears("2028-02-29", 3)).toBe("2031-02-28");
  });
});
