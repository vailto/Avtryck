import { kr, type Ore } from "@/domain/money";
import type { BudgetItem, CategoryId, ImpactMetric, SponsorshipTier } from "@/domain/types";

/** Standardmallar som initiativtagaren utgår från. Beloppen skalas efter projektets storlek. */

function roundNice(ore: Ore): Ore {
  const krAmount = ore / 100;
  const step = krAmount >= 100_000 ? 25_000 : krAmount >= 20_000 ? 5_000 : krAmount >= 5_000 ? 1_000 : 500;
  return kr(Math.max(step, Math.round(krAmount / step) * step));
}

export const tierBenefits = {
  bronze: ["Digitalt projektdiplom", "Företagets namn på projektsidan", "Tillgång till slutrapporten"],
  silver: ["Allt i Bronze", "Logotyp på fysisk plakett där det är möjligt", "Färdigt SoMe-paket"],
  gold: ["Allt i Silver", "Fysiskt projektdiplom", "Utökad exponering på projektsidan", "Tillgång till projektfilm", "Företagsanpassade bilder"],
  platinum: ["Allt i Gold", "Framträdande placering på plakett och projektsida", "Utökat marknadsföringspaket", "Medverkan vid invigningen"],
  main: [
    "Huvudpartnerskap i projektets namn och kommunikation",
    "Mest framträdande exponering",
    "Individuellt kommunikationspaket",
    "Företagsanpassad projektfilm",
  ],
};

/** Standardnivåer utifrån projektets ordinarie bruttomål. */
export function standardTiers(projectKey: string, goalGrossOre: Ore): SponsorshipTier[] {
  const t = (
    tone: SponsorshipTier["tone"],
    name: string,
    share: number,
    maxSlots: number | null,
    exposure: SponsorshipTier["exposure"],
    description: string,
  ): SponsorshipTier => ({
    id: `${projectKey}-${tone}`,
    name,
    amountOre: roundNice(goalGrossOre * share),
    description,
    benefits: tierBenefits[tone],
    maxSlots,
    exposure,
    tone,
  });
  return [
    t("main", "Main Partner", 0.25, 1, 5, "Huvudpartner som syns mest och får ett eget kommunikationspaket."),
    t("platinum", "Platinum Partner", 0.12, 2, 4, "Framträdande partner med utökat marknadsföringspaket."),
    t("gold", "Gold Partner", 0.06, 5, 3, "Fysiskt diplom, projektfilm och företagsanpassade bilder."),
    t("silver", "Silver Partner", 0.025, 8, 2, "Logotyp på plaketten och färdigt SoMe-paket."),
    t("bronze", "Bronze Partner", 0.01, null, 1, "Digitalt diplom och namn på projektsidan."),
  ];
}

const budgetShares: Record<CategoryId, [string, number][]> = {
  idrott: [
    ["Markarbete", 0.22],
    ["Material och konstgräs", 0.38],
    ["Byggnation och montering", 0.2],
    ["Tillstånd och projektering", 0.04],
    ["Plakett, dokumentation och film", 0.03],
    ["Underhållsfond, tre år", 0.06],
    ["Oförutsett", 0.07],
  ],
  lek: [
    ["Markarbete och fallskydd", 0.25],
    ["Lekutrustning", 0.45],
    ["Montering", 0.15],
    ["Plakett och dokumentation", 0.03],
    ["Underhållsfond", 0.05],
    ["Oförutsett", 0.07],
  ],
  natur: [
    ["Material", 0.35],
    ["Transporter", 0.12],
    ["Arbetskostnader", 0.3],
    ["Skyltning och plakett", 0.06],
    ["Underhåll", 0.08],
    ["Oförutsett", 0.09],
  ],
  gemenskap: [
    ["Lokal och inredning", 0.4],
    ["Aktiviteter och material", 0.3],
    ["Samordnare, deltid", 0.2],
    ["Dokumentation", 0.04],
    ["Oförutsett", 0.06],
  ],
  utbildning: [
    ["Utrustning", 0.35],
    ["Kursledare", 0.4],
    ["Lokaler", 0.12],
    ["Dokumentation", 0.05],
    ["Oförutsett", 0.08],
  ],
  halsa: [
    ["Utrustning och anläggning", 0.5],
    ["Instruktörer", 0.25],
    ["Tillstånd", 0.05],
    ["Dokumentation och plakett", 0.05],
    ["Underhåll", 0.07],
    ["Oförutsett", 0.08],
  ],
  miljo: [
    ["Växter och material", 0.4],
    ["Markarbete", 0.25],
    ["Arbetsdagar och verktyg", 0.15],
    ["Skyltning", 0.06],
    ["Skötsel, två år", 0.08],
    ["Oförutsett", 0.06],
  ],
};

/** Budgetposter som summerar exakt till nettobudgeten. */
export function standardBudget(projectKey: string, categoryId: CategoryId, netOre: Ore): BudgetItem[] {
  const shares = budgetShares[categoryId];
  const items = shares.map(([label, share], i) => ({
    id: `${projectKey}-b${i + 1}`,
    label,
    amountOre: Math.round((netOre * share) / 100_000) * 100_000, // jämna tusentals kronor
  }));
  const diff = netOre - items.reduce((s, i) => s + i.amountOre, 0);
  items[0].amountOre += diff;
  return items;
}

type MetricDef = Omit<ImpactMetric, "id" | "expectedValue"> & { per100k: number };

const metricDefs: Record<CategoryId, MetricDef[]> = {
  idrott: [
    { key: "area_m2", label: "Ny idrottsyta", unit: "m²", aggregatable: true, per100k: 150 },
    { key: "visits_month", label: "Besök per månad", unit: "besök", aggregatable: true, per100k: 140 },
    { key: "youth", label: "Barn och unga som använder platsen", unit: "personer", aggregatable: true, per100k: 28 },
    { key: "volunteer_hours", label: "Ideella arbetstimmar", unit: "timmar", aggregatable: true, per100k: 45 },
    { key: "lifetime", label: "Förväntad livslängd", unit: "år", aggregatable: false, per100k: 0 },
  ],
  lek: [
    { key: "area_m2", label: "Ny lekyta", unit: "m²", aggregatable: true, per100k: 90 },
    { key: "visits_month", label: "Besök per månad", unit: "besök", aggregatable: true, per100k: 160 },
    { key: "youth", label: "Barn som använder platsen", unit: "personer", aggregatable: true, per100k: 40 },
    { key: "volunteer_hours", label: "Ideella arbetstimmar", unit: "timmar", aggregatable: true, per100k: 50 },
  ],
  natur: [
    { key: "trail_km", label: "Upprustad led", unit: "km", aggregatable: true, per100k: 4 },
    { key: "visits_month", label: "Besök per månad", unit: "besök", aggregatable: true, per100k: 220 },
    { key: "volunteer_hours", label: "Ideella arbetstimmar", unit: "timmar", aggregatable: true, per100k: 90 },
  ],
  gemenskap: [
    { key: "participants", label: "Deltagare per år", unit: "personer", aggregatable: true, per100k: 120 },
    { key: "activities", label: "Aktivitetstillfällen per år", unit: "tillfällen", aggregatable: true, per100k: 40 },
    { key: "volunteer_hours", label: "Ideella arbetstimmar", unit: "timmar", aggregatable: true, per100k: 110 },
  ],
  utbildning: [
    { key: "participants", label: "Deltagare per år", unit: "personer", aggregatable: true, per100k: 110 },
    { key: "course_hours", label: "Utbildningstimmar", unit: "timmar", aggregatable: true, per100k: 260 },
    { key: "volunteer_hours", label: "Ideella arbetstimmar", unit: "timmar", aggregatable: true, per100k: 80 },
  ],
  halsa: [
    { key: "participants", label: "Deltagare per år", unit: "personer", aggregatable: true, per100k: 90 },
    { key: "visits_month", label: "Besök per månad", unit: "besök", aggregatable: true, per100k: 150 },
    { key: "volunteer_hours", label: "Ideella arbetstimmar", unit: "timmar", aggregatable: true, per100k: 60 },
  ],
  miljo: [
    { key: "area_m2", label: "Ny grönyta", unit: "m²", aggregatable: true, per100k: 600 },
    { key: "participants", label: "Deltagare per år", unit: "personer", aggregatable: true, per100k: 70 },
    { key: "volunteer_hours", label: "Ideella arbetstimmar", unit: "timmar", aggregatable: true, per100k: 140 },
  ],
};

function roundMetric(v: number): number {
  if (v >= 1000) return Math.round(v / 50) * 50;
  if (v >= 100) return Math.round(v / 10) * 10;
  if (v >= 20) return Math.round(v / 5) * 5;
  return Math.max(1, Math.round(v));
}

export function standardMetrics(projectKey: string, categoryId: CategoryId, netOre: Ore): ImpactMetric[] {
  const units = netOre / kr(100_000);
  return metricDefs[categoryId].map((d, i) => ({
    id: `${projectKey}-m${i + 1}`,
    key: d.key,
    label: d.label,
    unit: d.unit,
    aggregatable: d.aggregatable,
    expectedValue: d.key === "lifetime" ? 15 : roundMetric(d.per100k * units),
  }));
}
