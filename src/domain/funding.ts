/**
 * All finansieringslogik på ett ställe. Rena funktioner utan sidoeffekter:
 * de tar data in och returnerar resultat eller nya poster att spara.
 */
import { grossFromNet, netFromGross, platformFee, type Ore } from "./money";
import type {
  FundingLevel,
  FundingStatus,
  IsoDate,
  Project,
  ProjectEvent,
  Sponsorship,
  SponsorshipTier,
  Transaction,
} from "./types";

export interface FundingTarget {
  level: FundingLevel;
  grossOre: Ore;
}

export interface FundingTargets {
  minimum: FundingTarget;
  goal: FundingTarget;
  stretch: FundingTarget[];
  cap: FundingTarget;
  /** Alla nivåer i stigande ordning. */
  all: FundingTarget[];
}

export function fundingTargets(project: Project): FundingTargets {
  const all = [...project.fundingLevels]
    .sort((a, b) => a.netAmountOre - b.netAmountOre)
    .map((level) => ({ level, grossOre: grossFromNet(level.netAmountOre) }));
  const goal = all.find((t) => t.level.kind === "goal");
  if (!goal) throw new Error(`Projektet ${project.id} saknar ordinarie mål`);
  const minimum = all.find((t) => t.level.kind === "minimum") ?? goal;
  const cap = all.find((t) => t.level.kind === "max") ?? all[all.length - 1];
  return {
    minimum,
    goal,
    stretch: all.filter((t) => t.level.kind === "stretch"),
    cap,
    all,
  };
}

export interface ProjectLedger {
  /** Utfäst och inte hävt. Det är detta som räknas mot finansieringen. */
  committedOre: Ore;
  invoicedOre: Ore;
  paidOre: Ore;
  refundedOre: Ore;
  returnedToBudgetOre: Ore;
  platformFeeOre: Ore;
  payoutOre: Ore;
}

export function projectLedger(projectId: string, transactions: Transaction[]): ProjectLedger {
  const ledger: ProjectLedger = {
    committedOre: 0,
    invoicedOre: 0,
    paidOre: 0,
    refundedOre: 0,
    returnedToBudgetOre: 0,
    platformFeeOre: 0,
    payoutOre: 0,
  };
  for (const t of transactions) {
    if (t.projectId !== projectId) continue;
    switch (t.type) {
      case "pledge":
        ledger.committedOre += t.amountOre;
        break;
      case "pledge_cancelled":
        ledger.committedOre -= t.amountOre;
        break;
      case "invoice":
        ledger.invoicedOre += t.amountOre;
        break;
      case "payment":
        ledger.paidOre += t.amountOre;
        break;
      case "refund":
        ledger.refundedOre += t.amountOre;
        break;
      case "returned_to_budget":
        ledger.returnedToBudgetOre += t.amountOre;
        break;
      case "platform_fee":
        ledger.platformFeeOre += t.amountOre;
        break;
      case "payout":
        ledger.payoutOre += t.amountOre;
        break;
    }
  }
  return ledger;
}

/** Sponsringar som inte hävts. */
export function activeSponsorships(
  sponsorships: Sponsorship[],
  transactions: Transaction[],
): Sponsorship[] {
  const cancelled = new Set(
    transactions.filter((t) => t.type === "pledge_cancelled").map((t) => t.sponsorshipId),
  );
  return sponsorships.filter((s) => !cancelled.has(s.id));
}

export interface FundingSnapshot {
  status: FundingStatus;
  committedOre: Ore;
  /** Andel av ordinarie mål (kan överstiga 1). */
  ratioToGoal: number;
  /** Nivåer vars bruttomål är nått. */
  levelsReached: FundingLevel[];
  nextLevel: FundingTarget | null;
  remainingToCapOre: Ore;
  feeOre: Ore;
  netOre: Ore;
  daysLeft: number;
  isOpenForSponsoring: boolean;
}

export function daysBetween(from: IsoDate, to: IsoDate): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

export function fundingSnapshot(
  project: Project,
  transactions: Transaction[],
  now: IsoDate,
): FundingSnapshot {
  const targets = fundingTargets(project);
  const { committedOre } = projectLedger(project.id, transactions);
  const levelsReached = targets.all
    .filter((t) => committedOre >= t.grossOre)
    .map((t) => t.level);
  const nextLevel = targets.all.find((t) => committedOre < t.grossOre) ?? null;

  let status: FundingStatus;
  if (project.reviewStatus !== "approved") status = "not_published";
  else if (now < project.campaignOpensAt) status = "upcoming";
  else if (
    now <= project.campaignClosesAt &&
    !(project.fundingClosedAt && now >= project.fundingClosedAt) &&
    project.executionStatus !== "cancelled"
  ) {
    if (committedOre >= targets.cap.grossOre) status = "cap_reached";
    else if (committedOre >= targets.goal.grossOre) status = "goal_reached";
    else if (committedOre >= targets.minimum.grossOre) status = "minimum_reached";
    else status = "open";
  } else {
    status = committedOre >= targets.minimum.grossOre ? "closed_funded" : "closed_unfunded";
  }

  const isOpenForSponsoring =
    status === "open" || status === "minimum_reached" || status === "goal_reached";

  return {
    status,
    committedOre,
    ratioToGoal: targets.goal.grossOre > 0 ? committedOre / targets.goal.grossOre : 0,
    levelsReached,
    nextLevel,
    remainingToCapOre: Math.max(0, targets.cap.grossOre - committedOre),
    feeOre: platformFee(committedOre),
    netOre: netFromGross(committedOre),
    daysLeft: Math.max(0, daysBetween(now, project.campaignClosesAt)),
    isOpenForSponsoring,
  };
}

export interface TierUsage {
  tier: SponsorshipTier;
  taken: number;
  remaining: number | null;
  isFull: boolean;
}

export function tierUsage(
  project: Project,
  sponsorships: Sponsorship[],
  transactions: Transaction[],
): TierUsage[] {
  const active = activeSponsorships(
    sponsorships.filter((s) => s.projectId === project.id),
    transactions,
  );
  return project.tiers.map((tier) => {
    const taken = active.filter((s) => s.tierId === tier.id).length;
    const remaining = tier.maxSlots === null ? null : Math.max(0, tier.maxSlots - taken);
    return { tier, taken, remaining, isFull: remaining === 0 };
  });
}

export type SponsorshipCheck =
  | { ok: true }
  | {
      ok: false;
      reason: "not_open" | "tier_missing" | "tier_full" | "exceeds_cap" | "already_sponsor";
      message: string;
    };

export function checkSponsorship(input: {
  project: Project;
  tierId: string;
  companyId: string;
  sponsorships: Sponsorship[];
  transactions: Transaction[];
  now: IsoDate;
}): SponsorshipCheck {
  const { project, tierId, companyId, sponsorships, transactions, now } = input;
  const snapshot = fundingSnapshot(project, transactions, now);
  if (!snapshot.isOpenForSponsoring) {
    return { ok: false, reason: "not_open", message: "Projektet tar inte emot sponsring just nu." };
  }
  const usage = tierUsage(project, sponsorships, transactions).find((u) => u.tier.id === tierId);
  if (!usage) {
    return { ok: false, reason: "tier_missing", message: "Sponsringsnivån finns inte." };
  }
  if (usage.isFull) {
    return { ok: false, reason: "tier_full", message: `Alla platser för ${usage.tier.name} är tagna.` };
  }
  const alreadySponsor = activeSponsorships(sponsorships, transactions).some(
    (s) => s.projectId === project.id && s.companyId === companyId,
  );
  if (alreadySponsor) {
    return { ok: false, reason: "already_sponsor", message: "Företaget backar redan projektet." };
  }
  if (usage.tier.amountOre > snapshot.remainingToCapOre) {
    return {
      ok: false,
      reason: "exceeds_cap",
      message: "Beloppet skulle överskrida projektets finansieringstak.",
    };
  }
  return { ok: true };
}

export interface NewRecords {
  sponsorships: Sponsorship[];
  transactions: Transaction[];
  events: ProjectEvent[];
}

/**
 * Skapar en sponsring med utfästelse och de tidslinjehändelser den utlöser.
 * Kastar fel om sponsringen inte är tillåten; anropa checkSponsorship först för att visa orsaken.
 */
export function createSponsorship(input: {
  project: Project;
  tierId: string;
  companyId: string;
  companyName: string;
  sponsorships: Sponsorship[];
  transactions: Transaction[];
  now: IsoDate;
  newId: (prefix: string) => string;
}): NewRecords {
  const check = checkSponsorship(input);
  if (!check.ok) throw new Error(check.message);
  const { project, tierId, companyId, companyName, transactions, now, newId } = input;
  const tier = project.tiers.find((t) => t.id === tierId)!;
  const before = fundingSnapshot(project, transactions, now);

  const sponsorship: Sponsorship = {
    id: newId("sp"),
    projectId: project.id,
    companyId,
    tierId,
    amountOre: tier.amountOre,
    createdAt: now,
  };
  const pledge: Transaction = {
    id: newId("tx"),
    type: "pledge",
    projectId: project.id,
    companyId,
    sponsorshipId: sponsorship.id,
    amountOre: tier.amountOre,
    at: now,
  };
  const after = fundingSnapshot(project, [...transactions, pledge], now);
  const events = fundingEvents({ project, before, after, companyId, companyName, tier, now, newId });
  return { sponsorships: [sponsorship], transactions: [pledge], events };
}

function fundingEvents(input: {
  project: Project;
  before: FundingSnapshot;
  after: FundingSnapshot;
  companyId: string;
  companyName: string;
  tier: SponsorshipTier;
  now: IsoDate;
  newId: (prefix: string) => string;
}): ProjectEvent[] {
  const { project, before, after, companyId, companyName, tier, now, newId } = input;
  const ev = (type: ProjectEvent["type"], title: string, extra?: Partial<ProjectEvent>): ProjectEvent => ({
    id: newId("ev"),
    projectId: project.id,
    type,
    at: now,
    title,
    ...extra,
  });
  const events: ProjectEvent[] = [];
  events.push(
    before.committedOre === 0
      ? ev("first_sponsor", `${companyName} blev första sponsor`, { companyId })
      : ev("sponsor_joined", `${companyName} anslöt som ${tier.name}`, { companyId }),
  );
  if (before.ratioToGoal < 0.5 && after.ratioToGoal >= 0.5 && after.ratioToGoal < 1) {
    events.push(ev("funding_50", "Projektet nådde 50 % av målet"));
  }
  const reached = (kind: FundingLevel["kind"]) =>
    !before.levelsReached.some((l) => l.kind === kind) &&
    after.levelsReached.some((l) => l.kind === kind);
  if (reached("minimum") && project.fundingLevels.some((l) => l.kind === "minimum")) {
    events.push(ev("minimum_reached", "Miniminivån är nådd och projektet kan genomföras"));
  }
  if (reached("goal")) {
    events.push(ev("goal_reached", "Projektet är fullfinansierat"));
  }
  return events;
}

/**
 * Stänger insamlingen. Vid lyckad finansiering faktureras och betalas alla utfästelser,
 * avgiften dras och nettot betalas ut. Vid underfinansiering hävs utfästelserna och
 * eventuella betalningar återbetalas eller förs tillbaka enligt projektets villkor.
 */
export function closeCampaign(input: {
  project: Project;
  sponsorships: Sponsorship[];
  transactions: Transaction[];
  now: IsoDate;
  newId: (prefix: string) => string;
}): NewRecords {
  const { project, sponsorships, transactions, now, newId } = input;
  const targets = fundingTargets(project);
  const ledger = projectLedger(project.id, transactions);
  const active = activeSponsorships(
    sponsorships.filter((s) => s.projectId === project.id),
    transactions,
  );
  const paidBySponsorship = new Map<string, Ore>();
  for (const t of transactions) {
    if (t.projectId === project.id && t.type === "payment" && t.sponsorshipId) {
      paidBySponsorship.set(t.sponsorshipId, (paidBySponsorship.get(t.sponsorshipId) ?? 0) + t.amountOre);
    }
  }
  const tx = (type: Transaction["type"], amountOre: Ore, s?: Sponsorship): Transaction => ({
    id: newId("tx"),
    type,
    projectId: project.id,
    companyId: s?.companyId,
    sponsorshipId: s?.id,
    amountOre,
    at: now,
  });

  const out: Transaction[] = [];
  const funded = ledger.committedOre >= targets.minimum.grossOre;
  if (funded) {
    for (const s of active) {
      const alreadyPaid = paidBySponsorship.get(s.id) ?? 0;
      if (alreadyPaid < s.amountOre) {
        out.push(tx("invoice", s.amountOre - alreadyPaid, s));
        out.push(tx("payment", s.amountOre - alreadyPaid, s));
      }
    }
    const fee = platformFee(ledger.committedOre) - ledger.platformFeeOre;
    if (fee > 0) out.push(tx("platform_fee", fee));
    const payout = netFromGross(ledger.committedOre) - ledger.payoutOre;
    if (payout > 0) out.push(tx("payout", payout));
  } else {
    for (const s of active) {
      out.push(tx("pledge_cancelled", s.amountOre, s));
      const alreadyPaid = paidBySponsorship.get(s.id) ?? 0;
      if (alreadyPaid > 0) {
        out.push(
          tx(project.underfundingPolicy === "refund" ? "refund" : "returned_to_budget", alreadyPaid, s),
        );
      }
    }
  }

  const events: ProjectEvent[] = [
    {
      id: newId("ev"),
      projectId: project.id,
      type: "campaign_closed",
      at: now,
      title: funded ? "Insamlingen avslutades med full finansiering" : "Insamlingen nådde inte miniminivån",
      body: funded
        ? undefined
        : project.underfundingPolicy === "refund"
          ? "Utfästelserna har hävts och inbetalda belopp återbetalas."
          : "Utfästelserna har hävts och beloppen förs tillbaka till företagens samhällsbudget.",
    },
  ];
  return { sponsorships: [], transactions: out, events };
}

/** Hur ett ordinarie projekt fördelas mellan netto, avgift och totalt mål. */
export function budgetBreakdown(project: Project) {
  const netBudgetOre = project.budget.reduce((sum, item) => sum + item.amountOre, 0);
  const targets = fundingTargets(project);
  return {
    netBudgetOre,
    goalGrossOre: targets.goal.grossOre,
    platformFeeOre: targets.goal.grossOre - targets.goal.level.netAmountOre,
    goalNetOre: targets.goal.level.netAmountOre,
  };
}

/**
 * Avslutar insamlingen i förtid. Tillåtet när miniminivån är nådd, så att genomförandet kan börja.
 */
export function closeFundingEarly(input: {
  project: Project;
  sponsorships: Sponsorship[];
  transactions: Transaction[];
  now: IsoDate;
  newId: (prefix: string) => string;
}): NewRecords & { project: Project } {
  const snapshot = fundingSnapshot(input.project, input.transactions, input.now);
  if (!snapshot.isOpenForSponsoring) throw new Error("Insamlingen är inte öppen");
  if (!snapshot.levelsReached.some((l) => l.kind === "minimum" || l.kind === "goal")) {
    throw new Error("Insamlingen kan avslutas först när miniminivån är nådd");
  }
  const project: Project = { ...input.project, fundingClosedAt: input.now };
  return { project, ...closeCampaign({ ...input, project }) };
}
