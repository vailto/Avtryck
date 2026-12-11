import { describe, expect, it } from "vitest";
import { kr } from "../money";
import { budgetFromQuotes, coversAll, partCoverage, toggleQuote, type NeedPart, type Quote } from "../quotes";

const parts: NeedPart[] = [
  { id: "a", label: "Mark", approach: "turnkey" },
  { id: "b", label: "Gräs", approach: "turnkey" },
];
const quotes: Quote[] = [
  { id: "q1", supplier: "A", scope: "Mark", amountOre: kr(100), partIds: ["a"] },
  { id: "q2", supplier: "B", scope: "Gräs", amountOre: kr(200), partIds: ["b"] },
  { id: "q3", supplier: "C", scope: "Allt", amountOre: kr(280), partIds: ["a", "b"] },
];

describe("offerter till budget", () => {
  it("känner igen en offert på hela projektet", () => {
    expect(coversAll(quotes[2], parts)).toBe(true);
    expect(coversAll(quotes[0], parts)).toBe(false);
  });

  it("räknar budgeten ur valda offerter och egna poster", () => {
    const b = budgetFromQuotes(quotes, ["q1", "q2"], [{ id: "o", label: "Invigning", amountOre: kr(50) }]);
    expect(b.netOre).toBe(kr(350));
    expect(b.grossOre).toBeGreaterThanOrEqual(b.netOre);
    expect(b.grossOre - b.feeOre).toBe(b.netOre);
    expect(budgetFromQuotes(quotes, [], []).grossOre).toBe(0);
  });

  it("visar delar som saknas eller täcks dubbelt", () => {
    expect(partCoverage(parts, quotes, ["q1"]).map((c) => c.status)).toEqual(["covered", "missing"]);
    expect(partCoverage(parts, quotes, ["q1", "q3"]).map((c) => c.status)).toEqual(["double", "covered"]);
  });

  it("byter delofferter mot en helhetsoffert och tvärtom", () => {
    expect(toggleQuote(quotes, ["q1", "q2"], "q3")).toEqual(["q3"]);
    expect(toggleQuote(quotes, ["q3"], "q1")).toEqual(["q1"]);
    expect(toggleQuote(quotes, ["q1"], "q1")).toEqual([]);
  });
});
