import { describe, expect, it } from "vitest";
import { backaFollowUp, exampleInitiative } from "@/data/journey";
import { reportFor } from "@/data/materials";
import { pressReleaseFor, pressReleaseText } from "@/data/press";
import { MAIN_COMPANY_ID, MAIN_PROJECT_ID } from "@/data/seed/catalog";

describe("Backaplanen som spontanplan", () => {
  it("bär samma fråga och inga gamla mått om lagträningar", () => {
    const all = JSON.stringify({ exampleInitiative, backaFollowUp });
    expect(all).not.toMatch(/träningar i veckan|kvällstimmar|yngsta lagen|7-manna|Backavallen/i);
    expect(backaFollowUp.question).toBe("Vad förändrades för barnen och ungdomarna som bor här?");
  });

  it("visar 550+ bara när uträkningen stödjer minst 550", () => {
    expect(backaFollowUp.usage.estimated.figure).toBe("550+");
    expect(6 * 3 * 31).toBeGreaterThanOrEqual(550);
    expect(backaFollowUp.usage.estimated.method).toContain("6 × 3 × 31");
    expect(backaFollowUp.research.source.href).toMatch(/^https:\/\/www\.folkhalsomyndigheten\.se\//);
  });

  it("ger Nordvik bidrag i kronor och andel, och projektets helhet i rapport och press", async () => {
    const { useDemo } = await import("@/data/store");
    useDemo.getState().reset();
    expect(useDemo.getState().ensureTourStage("completed").ok).toBe(true);
    const d = useDemo.getState().dataset;
    const r = reportFor(d, MAIN_PROJECT_ID, MAIN_COMPANY_ID)!;
    expect(r.amountOre).toBe(40_000_000);
    expect(r.share).toBeGreaterThan(0);
    expect(r.followUp).toBe(backaFollowUp);
    expect(r.metrics.map((m) => m.metric.key)).not.toContain("visits_month");
    expect(r.metrics.find((m) => m.metric.key === "area_m2")?.value).toBe(1_300);
    const text = pressReleaseText(pressReleaseFor(d, MAIN_PROJECT_ID, MAIN_COMPANY_ID)!);
    expect(text).toContain("de boende");
    expect(text).not.toMatch(/undefined|NaN|\b[Ee]r andel/);
  });
});
