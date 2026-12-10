"use client";

import { Check, Copy, Printer } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { RequirePersona } from "@/components/demo/require-persona";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Stat } from "@/components/ui/stat";
import { TierMark } from "@/components/ui/tier-mark";
import { sustainabilityReport } from "@/data/reporting";
import { MAIN_COMPANY_ID } from "@/data/seed/catalog";
import { categoryName } from "@/data/selectors";
import { useDemoData } from "@/data/use-demo-data";
import { formatPercent, formatSek, formatSekCompact } from "@/domain/money";
import { executionStatusLabel, fundingStatusLabel, isCompleted } from "@/domain/status";
import { formatDate } from "@/lib/format";

export function SustainabilityReport() {
  return (
    <RequirePersona role="company" fallback={{ role: "company", companyId: MAIN_COMPANY_ID }} title="Hållbarhetsrapporten är till för företag">
      <Content />
    </RequirePersona>
  );
}

function Content() {
  const { dataset, today, persona } = useDemoData();
  const [copied, setCopied] = useState(false);
  if (persona.role !== "company") return null;
  const r = sustainabilityReport(dataset, persona.companyId, today);

  return (
    <Container className="flex max-w-4xl flex-col gap-12 py-12 print:py-0">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex flex-col gap-2">
          <Link href="/foretag" className="text-sm text-ink-muted hover:text-ink print:hidden">
            {r.company.name} · Översikt
          </Link>
          <span className="eyebrow">Hållbarhetsrapport {r.year}</span>
          <h1 className="text-3xl tracking-tight [overflow-wrap:anywhere] sm:text-4xl">Samhällsengagemang via Avtryck</h1>
          <p className="text-ink-muted">
            {r.company.name} · Underlag sammanställt {formatDate(today)}
          </p>
        </div>
        <Button variant="secondary" onClick={() => window.print()} className="print:hidden">
          <Printer aria-hidden /> Skriv ut eller spara som PDF
        </Button>
      </div>

      <section data-tour="rapport" className="grid grid-cols-2 gap-8 border-y border-line py-8 md:grid-cols-4">
        <Stat size="lg" value={formatSekCompact(r.thisYearOre)} label={`Finansiering ${r.year}`} />
        <Stat size="lg" value={formatSekCompact(r.totalOre)} label="Sedan start" />
        <Stat size="lg" value={`${r.completed} av ${r.projectCount}`} label="Projekt genomförda" />
        <Stat size="lg" value={r.municipalities} label="Kommuner" />
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-2xl">Sammanfattning</h2>
        <p className="text-lg leading-relaxed">{r.summary}</p>
        <Button
          variant="ghost"
          size="sm"
          className="self-start print:hidden"
          onClick={() => {
            void navigator.clipboard?.writeText(r.summary);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2500);
          }}
        >
          {copied ? <Check aria-hidden /> : <Copy aria-hidden />} {copied ? "Kopierat" : "Kopiera texten"}
        </Button>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-2xl">Resultat</h2>
        <p className="text-ink-muted">
          Vad varje genomfört projekt har åstadkommit som helhet, med företagets bidrag och andel av finansieringen. Bara rapporterade, uppmätta eller
          verifierade värden och uppskattningar med redovisat underlag räknas. Förväntade värden tas aldrig med.
        </p>
        {r.results.length === 0 ? (
          <p className="text-sm text-ink-muted">Inga resultat är rapporterade ännu.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-line-strong text-left text-xs text-ink-muted">
              <tr>
                <th className="py-2 font-medium">Projekt och resultat</th>
                <th className="py-2 text-right font-medium">Ert bidrag</th>
                <th className="hidden py-2 text-right font-medium sm:table-cell print:table-cell">Andel av finansieringen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {r.results.map((x) => (
                <tr key={x.project.id} className="align-top">
                  <td className="py-2.5 pr-4">
                    <span className="font-medium">{x.project.name}</span>
                    <span className="block text-ink-muted">
                      {x.results.length ? x.results.map((y) => `${y.value} ${y.label.charAt(0).toLowerCase() + y.label.slice(1)}`).join(" · ") : "Rapporteras efter invigningen"}
                    </span>
                  </td>
                  <td className="tabular py-2.5 text-right whitespace-nowrap">
                    {formatSek(x.amountOre)}
                    <span className="block text-xs text-ink-muted sm:hidden print:hidden">{formatPercent(x.share)}</span>
                  </td>
                  <td className="tabular hidden py-2.5 text-right text-ink-muted sm:table-cell print:table-cell">{formatPercent(x.share)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-2xl">Projekt</h2>
        <table className="w-full text-sm">
          <thead className="border-b border-line-strong text-left text-xs text-ink-muted">
            <tr>
              <th className="py-2 font-medium">Projekt</th>
              <th className="hidden sm:table-cell print:table-cell py-2 font-medium">Område</th>
              <th className="hidden sm:table-cell print:table-cell py-2 font-medium">Nivå</th>
              <th className="py-2 text-right font-medium">Belopp</th>
              <th className="py-2 pl-3 font-medium sm:pl-6">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {r.rows.map((row) => {
              const done = isCompleted(row.project.executionStatus);
              return (
                <tr key={row.sponsorship.id}>
                  <td className="py-2.5">
                    <div className="font-medium">{row.project.name}</div>
                    <div className="text-xs text-ink-subtle">{row.project.location.municipality}</div>
                  </td>
                  <td className="hidden sm:table-cell print:table-cell py-2.5 text-ink-muted">{categoryName(dataset, row.project.categoryId)}</td>
                  <td className="hidden sm:table-cell print:table-cell py-2.5">
                    <TierMark tone={row.tier.tone} name={row.tier.name} className="font-normal" />
                  </td>
                  <td className="tabular py-2.5 text-right">{formatSek(row.sponsorship.amountOre)}</td>
                  <td className="py-2.5 pl-3 sm:pl-6">
                    <Badge tone={done ? "positive" : "neutral"}>
                      {done
                        ? "Genomfört"
                        : row.project.executionStatus !== "not_started"
                          ? executionStatusLabel[row.project.executionStatus]
                          : fundingStatusLabel[row.funding.status]}
                    </Badge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <section className="grid gap-8 md:grid-cols-2">
        <div className="flex flex-col gap-3">
          <h2 className="text-2xl">Koppling till Agenda 2030</h2>
          <p className="text-sm text-ink-muted">Globala mål som projektens områden främst bidrar till. Kopplingen är vägledande.</p>
          <ul className="flex flex-col gap-2.5">
            {r.goals.map((g) => (
              <li key={g.number} className="flex gap-3 text-sm">
                <span className="tabular grid size-8 shrink-0 place-items-center rounded-md bg-forest-800 font-semibold text-white">{g.number}</span>
                <span className="flex flex-col">
                  <span className="font-medium">{g.name}</span>
                  <span className="text-xs text-ink-muted">{g.categories.join(", ")}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-3">
          <h2 className="text-2xl">Användning i redovisningen</h2>
          <p className="text-sm leading-relaxed text-ink-muted">
            Underlaget passar i avsnitt om påverkan på lokalsamhällen, till exempel ESRS S3 Berörda samhällen eller GRI 413 Lokalsamhällen, och i
            årsredovisningens hållbarhetsrapport. Avtryck sammanställer data men ersätter inte er egen bedömning eller revisorns granskning.
          </p>
          <h3 className="mt-2 font-semibold">Så räknas siffrorna</h3>
          <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm text-ink-muted">
            <li>Belopp är det ni har åtagit er, inklusive Avtrycks avgift på 8 procent.</li>
            <li>Resultaten gäller hela projektet. De fördelas inte mellan partnerna; er andel avser finansieringen.</li>
            <li>Föreningen rapporterar resultaten efter invigningen, och Avtryck följer upp samma mått tre år senare.</li>
          </ul>
        </div>
      </section>
    </Container>
  );
}
