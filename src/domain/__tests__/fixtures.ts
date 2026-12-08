import { kr } from "../money";
import type { Project, Sponsorship, Transaction } from "../types";

export function makeProject(overrides: Partial<Project> = {}): Project {
  return {
    id: "p1",
    slug: "test",
    name: "Testprojekt",
    shortDescription: "",
    description: "",
    problem: "",
    beneficiaries: "",
    categoryId: "idrott",
    location: { municipality: "Göteborg", area: "Backa", region: "Västra Götaland", lat: 57.75, lng: 11.98 },
    organizationId: "o1",
    projectLead: "Test",
    image: { alt: "", tone: "grass" },
    reviewStatus: "approved",
    executionStatus: "not_started",
    fundingModel: "all_or_nothing",
    campaignOpensAt: "2026-10-01",
    campaignClosesAt: "2027-01-31",
    fundingLevels: [
      { id: "min", kind: "minimum", name: "Grund", netAmountOre: kr(1_200_000), description: "" },
      { id: "goal", kind: "goal", name: "Ordinarie", netAmountOre: kr(1_500_000), description: "" },
      { id: "light", kind: "stretch", name: "Belysning", netAmountOre: kr(1_700_000), description: "" },
      { id: "max", kind: "max", name: "Tak", netAmountOre: kr(1_800_000), description: "" },
    ],
    tiers: [
      { id: "bronze", name: "Bronze", amountOre: kr(25_000), description: "", benefits: [], maxSlots: null, exposure: 1, tone: "bronze" },
      { id: "gold", name: "Gold", amountOre: kr(150_000), description: "", benefits: [], maxSlots: 2, exposure: 3, tone: "gold" },
      { id: "main", name: "Main Partner", amountOre: kr(1_000_000), description: "", benefits: [], maxSlots: 1, exposure: 5, tone: "main" },
    ],
    budget: [{ id: "b1", label: "Bygg", amountOre: kr(1_500_000) }],
    impactMetrics: [],
    milestones: [],
    underfundingPolicy: "refund",
    createdAt: "2026-09-01",
    ...overrides,
  };
}

let n = 0;
export const newId = (prefix: string) => `${prefix}-${++n}`;

export function pledge(projectId: string, companyId: string, tierId: string, amountKr: number) {
  const s: Sponsorship = { id: newId("sp"), projectId, companyId, tierId, amountOre: kr(amountKr), createdAt: "2026-11-01" };
  const t: Transaction = { id: newId("tx"), type: "pledge", projectId, companyId, sponsorshipId: s.id, amountOre: s.amountOre, at: s.createdAt };
  return { s, t };
}
