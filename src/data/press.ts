/**
 * Pressmaterial för ett genomfört projekt. Texten byggs ur projektdata; citaten är exempel
 * som företaget och föreningen ersätter med egna innan utskick.
 */
import { formatSek } from "@/domain/money";
import type { Dataset } from "@/domain/types";
import { formatDate, formatNumber, metricPhrase } from "@/lib/format";
import { certificateFor, reportFor } from "./materials";

export interface PressRelease {
  headline: string;
  lead: string;
  body: string[];
  quotes: { name: string; role: string; text: string }[];
  facts: { label: string; value: string }[];
  about: string;
}

export function pressReleaseFor(d: Dataset, projectId: string, companyId: string): PressRelease | null {
  const cert = certificateFor(d, projectId, companyId);
  const report = reportFor(d, projectId, companyId);
  if (!cert || !report) return null;
  const p = report.project;
  const top = report.metrics.filter((m) => m.metric.aggregatable && m.kind !== "expected").slice(0, 2);
  const others = report.sponsors.length - 1;
  const short = p.shortDescription.charAt(0).toLowerCase() + p.shortDescription.slice(1).replace(/\.$/, "");

  const f = report.followUp;
  return {
    headline: f
      ? `${p.name} står klar – ${report.organization.name} och de boende har rustat upp grusplanen med stöd av lokala företag`
      : `${p.name} står klart – ${report.organization.name} och lokala företag har byggt det tillsammans`,
    lead: `${p.location.municipality}, ${formatDate(p.completedAt!)}. ${report.organization.name} har invigt ${f ? "den upprustade planen" : p.name.split(" – ")[0]} i ${p.location.area}. Projektet finansierades av ${report.sponsors.length} företag via plattformen Avtryck, med ${cert.company.name} som ${cert.tier.name}.`,
    body: [
      f ? `${p.problem} Målet var enkelt: ${f.goal.charAt(0).toLowerCase() + f.goal.slice(1)}` : `Projektet innebär ${short}. ${p.problem}`,
      `Insamlingen gav ${formatSek(report.committedOre)} från ${cert.company.name} och ${others} ${others === 1 ? "annat företag" : "andra företag"}. ${f ? "Föreningen har drivit bygget tillsammans med de boende och leverantörerna." : "Föreningen har drivit bygget tillsammans med volontärer och leverantörer."}`,
      f
        ? `Vad har förändrats för barnen och ungdomarna som bor här? ”${f.after.short.charAt(0).toUpperCase() + f.after.short.slice(1)}” Föreningen och de boende räknade spelarna under en månad och uppskattar användningen till ${f.usage.estimated.figure} ${f.usage.estimated.unit}.`
        : top.length
        ? `De första resultaten är redan rapporterade: ${top.map((m) => `${formatNumber(m.value)} ${metricPhrase(m.metric.unit, m.metric.label)}`).join(" och ")}.`
        : `Föreningen rapporterar resultaten till Avtryck och sponsorerna under det första året.`,
    ],
    quotes: [
      {
        name: report.organization.contactName,
        role: report.organization.name,
        text: f
          ? `Det började med att vi och de boende undrade varför ingen spelade på grusplanen. Nu går barnen ner med en boll när de vill, och det hade inte gått utan företagen i närområdet.`
          : `Det här hade inte gått utan företagen i närområdet. Nu har vi en plats som ${p.beneficiaries.charAt(0).toLowerCase() + p.beneficiaries.slice(1).replace(/\.$/, "")} kan använda varje dag.`,
      },
      {
        name: "Hållbarhetsansvarig",
        role: `${cert.company.name}`,
        text: f
          ? `${f.sponsorMessage} Vi vill att orterna där vi verkar ska vara bra platser att växa upp på.`
          : `Vi vill att orterna där vi verkar ska vara bra platser att leva i. Att se ${p.name.split(" – ")[0]} stå klart är precis den sortens avtryck vi vill lämna.`,
      },
    ],
    facts: [
      { label: "Projekt", value: p.name },
      { label: "Plats", value: cert.location },
      { label: "Förening", value: report.organization.name },
      { label: "Finansiering", value: `${formatSek(report.committedOre)} från ${report.sponsors.length} företag` },
      { label: "Färdigställt", value: formatDate(p.completedAt!) },
      ...(f ? [{ label: "Användning", value: `${f.usage.estimated.figure} ${f.usage.estimated.unit}, uppskattat` }] : []),
    ],
    about: "Avtryck är en plattform där företag finansierar lokala samhällsprojekt som föreningar driver. Pengarna betalas bara ut om projektet når sin grundnivå, och resultaten följs upp och redovisas för alla som bidragit.",
  };
}

export function pressReleaseText(pr: PressRelease): string {
  return [
    "PRESSMEDDELANDE",
    "",
    pr.headline,
    "",
    pr.lead,
    "",
    ...pr.body.flatMap((b) => [b, ""]),
    ...pr.quotes.flatMap((q) => [`"${q.text}" säger ${q.name}, ${q.role}.`, ""]),
    "Fakta",
    ...pr.facts.map((f) => `${f.label}: ${f.value}`),
    "",
    "Om Avtryck",
    pr.about,
  ].join("\n");
}
