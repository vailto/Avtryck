import { describe, expect, it } from "vitest";
import { formatSek, grossFromNet, kr, netFromGross, platformFee } from "../money";

describe("plattformsavgift 8 %", () => {
  it("räknar 8 % av bruttobeloppet", () => {
    expect(platformFee(kr(1_000_000))).toBe(kr(80_000));
  });

  it("ger mål på cirka 1 630 435 kr för 1,5 mnkr netto, avrundat uppåt till hel krona", () => {
    const gross = grossFromNet(kr(1_500_000));
    expect(gross).toBe(kr(1_630_435));
    expect(netFromGross(gross)).toBeGreaterThanOrEqual(kr(1_500_000));
  });

  it("ger alltid minst begärt netto", () => {
    for (const net of [1, 99, 12_345, 987_654_321]) {
      expect(netFromGross(grossFromNet(net))).toBeGreaterThanOrEqual(net);
    }
  });

  it("vägrar belopp som inte är heltal i öre", () => {
    expect(() => platformFee(10.5)).toThrow();
  });

  it("formaterar svenska kronor", () => {
    expect(formatSek(kr(1_578_948)).replace(/\s/g, " ")).toBe("1 578 948 kr");
  });
});
