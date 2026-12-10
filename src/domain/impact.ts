/**
 * Samhällsnytta och attribution. Ett företag tillskrivs bara sin andel av ett projekts
 * resultat, i proportion till sitt betalda bidrag, så att inget dubbelräknas.
 */
import { activeSponsorships, projectLedger } from "./funding";
import type { Ore } from "./money";
import type {
  ImpactMeasurement,
  ImpactMetric,
  MeasurementKind,
  Project,
  Sponsorship,
  Transaction,
} from "./types";

const kindRank: Record<MeasurementKind, number> = {
  expected: 0,
  reported: 1,
  measured: 2,
  verified: 3,
};

export interface MetricValue {
  metric: ImpactMetric;
  value: number;
  kind: MeasurementKind;
}

/**
 * Senaste och mest tillförlitliga värdet per mätpunkt. Saknas mätning används det förväntade värdet.
 */
export function currentMetricValues(
  project: Project,
  measurements: ImpactMeasurement[],
): MetricValue[] {
  return project.impactMetrics.map((metric) => {
    const own = measurements
      .filter((m) => m.projectId === project.id && m.metricId === metric.id)
      .sort((a, b) => kindRank[b.kind] - kindRank[a.kind] || b.at.localeCompare(a.at));
    const best = own[0];
    return best
      ? { metric, value: best.value, kind: best.kind }
      : { metric, value: metric.expectedValue, kind: "expected" as const };
  });
}

/** Företagets andel av projektets finansiering (0–1), baserat på utfästa och ej hävda belopp. */
export function companyShare(
  projectId: string,
  companyId: string,
  sponsorships: Sponsorship[],
  transactions: Transaction[],
): number {
  const { committedOre } = projectLedger(projectId, transactions);
  if (committedOre <= 0) return 0;
  const own = activeSponsorships(sponsorships, transactions)
    .filter((s) => s.projectId === projectId && s.companyId === companyId)
    .reduce((sum, s) => sum + s.amountOre, 0);
  return own / committedOre;
}

export interface AttributedMetric {
  key: string;
  label: string;
  unit: string;
  /** Summan av projektens totala resultat. */
  projectTotal: number;
  /** Företagets proportionella andel. */
  attributed: number;
  /** Lägsta tillförlitlighet bland de ingående värdena. */
  weakestKind: MeasurementKind;
}

/**
 * Sammanställer samhällsnyttan för ett företag över flera projekt. Bara summerbara
 * mätpunkter med samma nyckel och enhet slås ihop.
 */
export function companyImpact(input: {
  companyId: string;
  projects: Project[];
  sponsorships: Sponsorship[];
  transactions: Transaction[];
  measurements: ImpactMeasurement[];
  onlyKinds?: MeasurementKind[];
}): AttributedMetric[] {
  const { companyId, projects, sponsorships, transactions, measurements, onlyKinds } = input;
  const byKey = new Map<string, AttributedMetric>();
  for (const project of projects) {
    const share = companyShare(project.id, companyId, sponsorships, transactions);
    if (share === 0) continue;
    for (const mv of currentMetricValues(project, measurements)) {
      if (!mv.metric.aggregatable) continue;
      if (onlyKinds && !onlyKinds.includes(mv.kind)) continue;
      const id = `${mv.metric.key}|${mv.metric.unit}`;
      const row = byKey.get(id) ?? {
        key: mv.metric.key,
        label: mv.metric.label,
        unit: mv.metric.unit,
        projectTotal: 0,
        attributed: 0,
        weakestKind: mv.kind,
      };
      row.projectTotal += mv.value;
      row.attributed += mv.value * share;
      if (kindRank[mv.kind] < kindRank[row.weakestKind]) row.weakestKind = mv.kind;
      byKey.set(id, row);
    }
  }
  return [...byKey.values()];
}

export function companyTotals(
  companyId: string,
  sponsorships: Sponsorship[],
  transactions: Transaction[],
): { committedOre: Ore; projectCount: number } {
  const own = activeSponsorships(sponsorships, transactions).filter((s) => s.companyId === companyId);
  return {
    committedOre: own.reduce((sum, s) => sum + s.amountOre, 0),
    projectCount: new Set(own.map((s) => s.projectId)).size,
  };
}

/** Rubrik för en grupp resultat, t.ex. "Rapporterade resultat". */
export const resultsKindLabel: Record<MeasurementKind, string> = {
  expected: "Förväntade resultat",
  reported: "Rapporterade resultat",
  measured: "Uppmätta resultat",
  verified: "Verifierade resultat",
};

export const measurementKindLabel: Record<MeasurementKind, string> = {
  expected: "Förväntad",
  reported: "Rapporterad",
  measured: "Uppmätt",
  verified: "Verifierad",
};
