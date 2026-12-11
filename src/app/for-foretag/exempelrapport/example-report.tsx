"use client";

import { ArrowRight, Download } from "lucide-react";
import { useMemo, useState } from "react";
import { Container } from "@/components/layout/container";
import { AttachmentDialog } from "@/components/report/attachment-dialog";
import { BookkeepingPage, DocumentsPage, PeriodizationPage, TaxPage } from "@/components/report/report-finance";
import { GoalsPage, ImpactPage } from "@/components/report/report-impact";
import { ContentsPage, CounterperformancePage, CoverPage, SummaryPage, TimelinePage, ValuationPages } from "@/components/report/report-pages";
import { AttachmentContext } from "@/components/report/report-ui";
import { Button, ButtonLink } from "@/components/ui/button";
import { generateDataset } from "@/data/seed/generate";
import { agreement, automationSources, sponsorReport, type AttachmentId } from "@/data/sponsor-report";
import { formatSek } from "@/domain/money";

/** Traditionell sponsring jämfört med Avtryck, för den som vill förstå varför rapporten spelar roll. */
const compare = [
  ["Motprestationer", "Förhandlas fritt, ofta muntligt", "Bestäms i avtalet innan något betalas"],
  ["Värdering", "Saknas eller görs i efterhand", "Prislista, referenspriser och metod per rad"],
  ["Bevis på leverans", "Samlas in av marknadsavdelningen", "Foton, länkar och statistik loggas när de levereras"],
  ["Bokföring", "Ekonomi frågar efter underlag", "Fakturor, kontering och periodiseringsplan klara"],
  ["Samhällsnytta", "En bild och ett tack", "Före och efter, märkt med hur säker uppgiften är, följs upp i tre år"],
];

export function ExampleReport() {
  // Rapporten räknas fram ur demons utgångsdata, så att den ser likadan ut var i guiden besökaren än befinner sig.
  const r = useMemo(() => sponsorReport(generateDataset()), []);
  const [open, setOpen] = useState<AttachmentId | null>(null);
  if (!r) return null;

  return (
    <AttachmentContext.Provider value={setOpen}>
      <div className="report-root">
        <section className="border-b border-line bg-sand-50 print:hidden">
          <Container className="flex flex-col gap-6 py-10 md:flex-row md:items-end md:justify-between md:py-14">
            <div className="flex max-w-2xl flex-col gap-3">
              <span className="eyebrow text-forest-700">Exempelrapport för företag</span>
              <h1 className="text-3xl leading-tight md:text-4xl">Underlaget som ekonomichefen, marknadschefen och revisorn behöver</h1>
              <p className="text-lg leading-relaxed text-ink-muted">
                Så ser rapporten ut för ett företag som har finansierat {formatSek(agreement.sponsorshipOre)} av Backaplanen och valt premiumpaketet. Allt är samlat:
                kostnad, motprestationer, värdering, bokföring, bilagor och samhällsnytta.
              </p>
              <p className="text-sm text-ink-muted">
                Företaget och alla belopp i rapporten är påhittade, och marknadsvärdena är illustrativa. Avtryck garanterar inte avdragsrätt.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <Button onClick={() => window.print()}>
                <Download /> Spara som PDF
              </Button>
              <ButtonLink href="#rapport-sida-3" variant="secondary">
                Till sammanfattningen
              </ButtonLink>
            </div>
          </Container>
        </section>

        <div className="flex flex-col gap-8 bg-sand-100 px-3 py-8 sm:px-6 sm:py-12 print:gap-0 print:bg-white print:p-0">
          {[
            <CoverPage key={1} r={r} />,
            <ContentsPage key={2} />,
            <SummaryPage key={3} r={r} />,
            <CounterperformancePage key={4} r={r} />,
            <TimelinePage key={5} />,
            <ValuationPages key={6} r={r} />,
            <BookkeepingPage key={8} r={r} />,
            <PeriodizationPage key={9} r={r} />,
            <TaxPage key={10} r={r} />,
            <DocumentsPage key={11} />,
            <ImpactPage key={12} r={r} />,
            <GoalsPage key={13} />,
          ]}
        </div>

        <section className="print:hidden">
          <Container className="grid gap-12 py-16 lg:grid-cols-2">
            <div className="flex min-w-0 flex-col gap-4">
              <span className="eyebrow text-forest-700">Varför det spelar roll</span>
              <h2 className="text-2xl tracking-tight">Traditionell sponsring jämfört med Avtryck</h2>
              <div className="overflow-x-auto rounded-lg border border-line bg-surface text-sm">
                <table className="w-full text-left">
                  <thead className="bg-sand-50 text-xs text-ink-muted">
                    <tr>
                      <th className="p-3 font-semibold" />
                      <th className="p-3 font-semibold">På egen hand</th>
                      <th className="p-3 font-semibold text-forest-800">Via Avtryck</th>
                    </tr>
                  </thead>
                  <tbody>
                    {compare.map(([k, a, b]) => (
                      <tr key={k} className="border-t border-line align-top">
                        <td className="p-3 font-medium">{k}</td>
                        <td className="p-3 text-ink-muted">{a}</td>
                        <td className="p-3">{b}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="flex min-w-0 flex-col gap-4">
              <span className="eyebrow text-forest-700">Bakom rapporten</span>
              <h2 className="text-2xl tracking-tight">Ingen sätter ihop den för hand</h2>
              <p className="text-ink-muted">
                Rapporten byggs av uppgifter som redan finns i Avtryck när projektet drivs. Föreningen rapporterar en gång, och samma uppgifter hamnar i varje sponsors
                rapport. Att ta fram hundra rapporter är inte mer arbete än att ta fram en.
              </p>
              <ul className="flex flex-col divide-y divide-line rounded-lg border border-line bg-surface text-sm">
                {automationSources.map((s) => (
                  <li key={s.source} className="grid gap-1 p-3 sm:grid-cols-[150px_1fr]">
                    <span className="font-medium">{s.source}</span>
                    <span className="text-ink-muted">
                      {s.from} <ArrowRight className="inline size-3.5" aria-hidden /> {s.gives}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-ink-muted">I demon är rapporten ett exempel. Prislistan, leveransloggen och nedladdning per bokslutsdatum byggs i den riktiga plattformen.</p>
            </div>
          </Container>
        </section>
      </div>
      <AttachmentDialog id={open} onClose={() => setOpen(null)} r={r} />
    </AttachmentContext.Provider>
  );
}
