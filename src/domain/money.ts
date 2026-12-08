/**
 * Monetära värden lagras alltid som heltal i öre (SEK).
 * Inga flyttal används för belopp i affärslogiken.
 */
export type Ore = number;

export const PLATFORM_FEE_BASIS_POINTS = 500; // 5,00 %

export function kr(amountKr: number): Ore {
  return Math.round(amountKr * 100);
}

export function assertOre(value: Ore): void {
  if (!Number.isSafeInteger(value)) {
    throw new Error(`Belopp måste vara heltal i öre, fick ${value}`);
  }
}

/** Plattformens avgift på ett bruttobelopp, avrundad till närmaste öre. */
export function platformFee(grossOre: Ore): Ore {
  assertOre(grossOre);
  return Math.round((grossOre * PLATFORM_FEE_BASIS_POINTS) / 10_000);
}

/** Nettobelopp till projektet efter plattformsavgift. */
export function netFromGross(grossOre: Ore): Ore {
  return grossOre - platformFee(grossOre);
}

/**
 * Bruttobelopp som behövs för att projektet ska få minst `netOre` efter avgift.
 * Avrundas uppåt till hela kronor så att mål visas som jämna belopp.
 */
export function grossFromNet(netOre: Ore): Ore {
  assertOre(netOre);
  const keep = 10_000 - PLATFORM_FEE_BASIS_POINTS;
  let gross = Math.ceil((netOre * 10_000) / keep);
  gross = Math.ceil(gross / 100) * 100;
  // Säkerställ att avrundningen av avgiften aldrig ger för lite netto.
  while (netFromGross(gross) < netOre) gross += 100;
  return gross;
}

const sekFormatter = new Intl.NumberFormat("sv-SE", {
  style: "currency",
  currency: "SEK",
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});

/** Formaterar öre som "1 578 948 kr". */
export function formatSek(ore: Ore): string {
  return sekFormatter.format(Math.round(ore / 100));
}

/** Kompakt format för stora tal i dashboards: "1,6 mnkr", "450 tkr". */
export function formatSekCompact(ore: Ore): string {
  const krAmount = ore / 100;
  if (Math.abs(krAmount) >= 1_000_000) {
    return `${(krAmount / 1_000_000).toLocaleString("sv-SE", { maximumFractionDigits: 1 })} mnkr`;
  }
  if (Math.abs(krAmount) >= 10_000) {
    return `${Math.round(krAmount / 1_000).toLocaleString("sv-SE")} tkr`;
  }
  return formatSek(ore);
}

export function formatPercent(ratio: number, decimals = 0): string {
  return `${(ratio * 100).toLocaleString("sv-SE", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })} %`;
}
