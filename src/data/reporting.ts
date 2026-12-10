/**
 * Underlag för företagets hållbarhetsrapport och employer branding. Texterna byggs ur samma
 * data som översikten, så att siffrorna alltid stämmer överens.
 */
import { formatSek, formatSekCompact } from "@/domain/money";
import type { CategoryId, Dataset } from "@/domain/types";
import { activeSponsorships, fundingSnapshot } from "@/domain/funding";
import { currentMetricValues } from "@/domain/impact";
import { formatDate, formatNumber, metricPhrase } from "@/lib/format";
import { companyById, companyInsights, organizationById, projectById } from "./selectors";

/** Globala målen som varje område främst bidrar till. Vägledande koppling, inte en certifiering. */
export const categoryGoals: Record<CategoryId, { number: number; name: string }[]> = {
  idrott: [
    { number: 3, name: "Hälsa och välbefinnande" },
    { number: 11, name: "Hållbara städer och samhällen" },
  ],
  lek: [
    { number: 3, name: "Hälsa och välbefinnande" },
    { number: 11, name: "Hållbara städer och samhällen" },
  ],
  natur: [
    { number: 15, name: "Ekosystem och biologisk mångfald" },
    { number: 3, name: "Hälsa och välbefinnande" },
  ],
  gemenskap: [
    { number: 10, name: "Minskad ojämlikhet" },
    { number: 11, name: "Hållbara städer och samhällen" },
  ],
  utbildning: [
    { number: 4, name: "God utbildning för alla" },
    { number: 10, name: "Minskad ojämlikhet" },
  ],
  halsa: [{ number: 3, name: "Hälsa och välbefinnande" }],
  miljo: [
    { number: 15, name: "Ekosystem och biologisk mångfald" },
    { number: 13, name: "Bekämpa klimatförändringarna" },
  ],
};

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

function listSv(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} och ${items.at(-1)}`;
}

export function sustainabilityReport(d: Dataset, companyId: string, now: string) {
  const i = companyInsights(d, companyId, now);
  const yearRows = i.rows.filter((r) => r.sponsorship.createdAt.startsWith(i.year));
  const goals = new Map<number, { number: number; name: string; categories: Set<string> }>();
  for (const c of i.byCategory) {
    for (const g of categoryGoals[c.categoryId]) {
      const entry = goals.get(g.number) ?? { ...g, categories: new Set<string>() };
      entry.categories.add(c.name);
      goals.set(g.number, entry);
    }
  }
  const municipalities = [...new Set(i.rows.map((r) => r.project.location.municipality))].sort((a, b) => a.localeCompare(b, "sv"));
  const topResults = i.results
    .filter((r) => r.results.length > 0)
    .slice(0, 3)
    .map((r) => `${r.project.name} (${r.results[0].value} ${lower(r.results[0].label)})`);
  const summary =
    `Under ${i.year} finansierade ${i.company.name} ${yearRows.length === 1 ? "ett lokalt samhällsprojekt" : `${yearRows.length} lokala samhällsprojekt`} via Avtryck med totalt ${formatSek(i.thisYearOre)}. ` +
    `Sedan starten har företaget backat ${i.projectCount} projekt drivna av ${i.organizationCount} föreningar i ${listSv(municipalities)}, varav ${i.completed} är genomförda. ` +
    (topResults.length
      ? `Bland de genomförda projekten finns ${listSv(topResults)}. Resultaten gäller projekten som helhet, som företaget finansierat tillsammans med andra.`
      : "Resultaten rapporteras när projekten är genomförda.");
  return {
    ...i,
    yearRows,
    municipalityNames: municipalities,
    goals: [...goals.values()].sort((a, b) => a.number - b.number).map((g) => ({ ...g, categories: [...g.categories] })),
    summary,
  };
}

export function employerBranding(d: Dataset, companyId: string, now: string) {
  const i = companyInsights(d, companyId, now);
  const name = i.company.name;
  const areas = listSv(i.byCategory.slice(0, 3).map((c) => lower(c.name)));
  const latest = i.rows.filter((r) => r.project.completedAt).sort((a, b) => b.project.completedAt!.localeCompare(a.project.completedAt!))[0];
  const ongoing = i.rows.find((r) => !r.project.completedAt && r.project.executionStatus !== "cancelled");
  const done = i.results.find((r) => r.results.length > 0);
  const impactLine = done
    ? ` Ett exempel: ${done.project.name} i ${done.project.location.municipality}, där vi tillsammans med ${done.partners - 1} andra företag har varit med och skapat ${done.results[0].value} ${lower(done.results[0].label)}.`
    : "";

  return {
    insights: i,
    texts: [
      {
        id: "karriar",
        channel: "Karriärsidan",
        title: "Vi bygger mer än vår egen verksamhet",
        body:
          `På ${name} vill vi att orterna där vi verkar ska vara bra platser att växa upp, bo och arbeta på. ` +
          `Därför finansierar vi lokala projekt som föreningar driver, inom ${areas}. ` +
          `Hittills har vi backat ${i.projectCount} projekt i ${i.municipalities} kommuner, och ${i.completed} av dem är redan genomförda.${impactLine}`,
      },
      {
        id: "intranat",
        channel: "Intranätet",
        title: latest ? `Nu står ${latest.project.name} klart` : "Våra samhällsprojekt",
        body: latest
          ? `${latest.project.name} är invigt, och vi är med som ${latest.tier.name}. ${latest.project.shortDescription} ` +
            (ongoing ? `Nästa projekt på tur är ${ongoing.project.name} i ${ongoing.project.location.municipality}. ` : "") +
            `Följ alla våra projekt i företagets översikt på Avtryck.`
          : `Vi har backat ${i.projectCount} lokala projekt via Avtryck. Följ dem i företagets översikt.`,
      },
      {
        id: "linkedin",
        channel: "LinkedIn",
        title: "Inlägg från företagets sida",
        body:
          `${i.projectCount} projekt, ${i.municipalities} kommuner och ${formatSekCompact(i.totalOre)} till lokala föreningar. ` +
          `Vi är stolta över att vara med och skapa ${areas} där våra kunder och medarbetare bor. ` +
          (latest ? `Senast invigdes ${latest.project.name}. ` : "") +
          `Tack till alla eldsjälar som gör jobbet. #samhällsengagemang #Avtryck`,
      },
      {
        id: "annons",
        channel: "Platsannonser",
        title: "Rad till varje annons",
        body: `Hos oss blir du del av ett företag som tar ansvar lokalt. Vi har finansierat ${i.projectCount} samhällsprojekt i regionen.`,
      },
    ],
  };
}

/** Årlig impact report för kunder och medarbetare: samma siffror som hållbarhetsrapporten, med årets höjdpunkter. */
export function annualImpactReport(d: Dataset, companyId: string, now: string) {
  const r = sustainabilityReport(d, companyId, now);
  const completedThisYear = r.rows.filter((row) => row.project.completedAt?.startsWith(r.year));
  const ongoing = r.rows.filter((row) => !row.project.completedAt && row.project.executionStatus !== "cancelled");
  const highlights = (completedThisYear.length ? completedThisYear : r.rows.filter((row) => row.project.completedAt).slice(0, 3)).map((row) => ({
    project: row.project,
    tier: row.tier.name,
    organization: d.organizations.find((o) => o.id === row.project.organizationId)?.name ?? "",
  }));
  return { ...r, completedThisYear, ongoing, highlights };
}

/**
 * Sammanställningen som en sponsor får när initiativtagaren publicerar en uppdatering. Föreningen skriver uppdateringen
 * en gång; varje sponsor får den tillsammans med sitt eget bidrag och projektets gemensamma resultat. Resultat visas bara
 * när de är rapporterade eller uppmätta, aldrig som förväntade värden.
 */
export function sponsorBrief(d: Dataset, projectId: string, companyId: string, now: string) {
  const project = projectById(d, projectId);
  const company = companyById(d, companyId);
  if (!project || !company) return null;
  const own = activeSponsorships(d.sponsorships, d.transactions).filter((s) => s.projectId === projectId && s.companyId === companyId);
  if (own.length === 0) return null;
  const update = d.events.filter((e) => e.projectId === projectId && e.type === "update").at(-1);
  if (!update) return null;
  const funding = fundingSnapshot(project, d.transactions, now);
  const amountOre = own.reduce((s, x) => s + x.amountOre, 0);
  const tierName = project.tiers.find((t) => t.id === own[0].tierId)?.name ?? "";
  const partners = new Set(
    activeSponsorships(d.sponsorships, d.transactions)
      .filter((s) => s.projectId === projectId)
      .map((s) => s.companyId),
  ).size;
  const results = currentMetricValues(project, d.measurements)
    .filter((m) => m.kind !== "expected" && m.metric.aggregatable)
    .map((m) => ({ label: m.metric.label, value: m.value, unit: m.metric.unit, kind: m.kind }));
  const organization = organizationById(d, project.organizationId);
  return {
    project,
    company,
    organization,
    update,
    amountOre,
    tierName,
    share: funding.committedOre > 0 ? amountOre / funding.committedOre : 0,
    totalOre: funding.committedOre,
    partners,
    results,
  };
}

export type SponsorBrief = NonNullable<ReturnType<typeof sponsorBrief>>;

/** Sammanställningen som ren text, att klistra in i ett mail eller internt forum. */
export function sponsorBriefText(b: SponsorBrief, url: string): string {
  const lines = [
    `${b.project.name}, ${b.organization?.name ?? ""}`.replace(/, $/, ""),
    "",
    `Senaste nytt (${formatDate(b.update.at)}): ${b.update.title}.${b.update.body ? ` ${b.update.body}` : ""}`,
    "",
    `Vårt bidrag: ${formatSek(b.amountOre)} som ${b.tierName}, ${Math.round(b.share * 100)} % av det som samlats in.`,
    `Projektet totalt: ${formatSek(b.totalOre)} från ${b.partners} företag.`,
  ];
  if (b.results.length > 0) lines.push(`Resultat hittills: ${listSv(b.results.map((r) => `${formatNumber(r.value)} ${metricPhrase(r.unit, r.label)}`))}.`);
  lines.push("", `Mer om projektet: ${url}`);
  return lines.join("\n");
}

/** Sammanställningar från de projekt företaget backat, senast uppdaterade först. */
export function companyBriefs(d: Dataset, companyId: string, now: string, limit = 2): SponsorBrief[] {
  const projectIds = new Set(
    activeSponsorships(d.sponsorships, d.transactions)
      .filter((s) => s.companyId === companyId)
      .map((s) => s.projectId),
  );
  return [...projectIds]
    .map((id) => sponsorBrief(d, id, companyId, now))
    .filter((b): b is SponsorBrief => b !== null)
    .sort((a, b) => b.update.at.localeCompare(a.update.at) || b.update.id.localeCompare(a.update.id))
    .slice(0, limit);
}
