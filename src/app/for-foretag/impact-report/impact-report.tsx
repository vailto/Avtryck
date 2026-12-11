"use client";

import { ArrowRight, Download } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import {
  ImpactCertification,
  ImpactContribution,
  ImpactCover,
  ImpactFollowUp,
  ImpactGlobalGoals,
  ImpactLocalGoals,
  ImpactMaterial,
  ImpactMeasured,
  ImpactMethod,
  ImpactStory,
  ImpactSummary,
} from "@/components/impact/impact-pages";
import { Container } from "@/components/layout/container";
import { usePrintOnLoad } from "@/components/report/use-print-on-load";
import { useOrigin } from "@/components/material/use-origin";
import { Button, ButtonLink } from "@/components/ui/button";
import { company, impactReport, VERIFY_PATH } from "@/data/impact-report";
import { generateDataset } from "@/data/seed/generate";

/** De tre produkterna och ekonomirapporten, som en familj. */
export const family = [
  { href: "/for-foretag/exempelrapport", name: "Ekonomirapport", text: "Vad företaget har betalat och fått: marknadsvärderade motprestationer, bokförings- och revisionsunderlag och underlag för avdragsrätt." },
  { href: "/for-foretag/impact-report", name: "Avtryck Impact Report", text: "Vilket avtryck företaget har gjort i samhället, med mål, källor och uppföljning." },
  { href: "/for-foretag/avtryck-certified", name: "Avtryck Certified", text: "Certifikat och märke som bevis på verifierad medverkan i ett projekt." },
  { href: "/for-foretag/impact-profil", name: "Avtryck Impact Profile", text: "Företagets samlade avtryck över tid, med alla projekt och certifikat." },
];

export function ProductFamily({ current }: { current: string }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {family.map((f) => (
        <Link
          key={f.href}
          href={f.href}
          aria-current={f.href === current ? "page" : undefined}
          className="group flex flex-col gap-1.5 rounded-lg border border-line bg-surface p-4 transition hover:border-forest-300 aria-[current=page]:border-forest-800 aria-[current=page]:bg-forest-50"
        >
          <span className="flex items-center justify-between font-semibold">
            {f.name}
            <ArrowRight className="size-4 text-forest-700 opacity-0 transition group-hover:opacity-100" aria-hidden />
          </span>
          <span className="text-sm text-ink-muted">{f.text}</span>
        </Link>
      ))}
    </div>
  );
}

export function ImpactReportView() {
  usePrintOnLoad();
  // Rapporten räknas fram ur demons utgångsdata, precis som den ekonomiska rapporten.
  const x = useMemo(() => impactReport(generateDataset()), []);
  const origin = useOrigin();
  if (!x) return null;

  return (
    <div className="report-root">
      <section className="border-b border-line bg-sand-50 print:hidden">
        <Container className="flex flex-col gap-6 py-10 md:flex-row md:items-end md:justify-between md:py-14">
          <div className="flex max-w-2xl flex-col gap-3">
            <span className="eyebrow text-forest-700">Avtryck Impact Report · exempel</span>
            <h1 className="text-3xl leading-tight md:text-4xl">Vilket avtryck har företaget gjort i samhället?</h1>
            <p className="text-lg leading-relaxed text-ink-muted">
              Ekonomirapporten visar vad {company.name} fick för pengarna. Den här rapporten visar vad pengarna gjorde: behovet, förändringen, vad som är mätt och
              uppskattat, kopplingen till globala, svenska och kommunala mål, och hur Avtryck följer upp i tre år.
            </p>
            <p className="text-sm text-ink-muted">Företaget, beloppen och citaten är påhittade. Målen och källorna är kontrollerade mot officiella dokument.</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Button onClick={() => window.print()}>
              <Download /> Spara som PDF
            </Button>
            <ButtonLink href={VERIFY_PATH} variant="secondary">
              Verifieringssidan
            </ButtonLink>
          </div>
        </Container>
      </section>

      <div className="flex flex-col gap-8 bg-sand-100 px-3 py-8 sm:px-6 sm:py-12 print:gap-0 print:bg-white print:p-0">
        <ImpactCover x={x} />
        <ImpactSummary x={x} />
        <ImpactStory x={x} />
        <ImpactMeasured x={x} />
        <ImpactGlobalGoals />
        <ImpactLocalGoals />
        <ImpactContribution x={x} />
        <ImpactCertification x={x} origin={origin} />
        <ImpactFollowUp />
        <ImpactMaterial x={x} />
        <ImpactMethod />
      </div>

      <section className="print:hidden">
        <Container className="flex flex-col gap-6 py-16">
          <div className="flex max-w-2xl flex-col gap-2">
            <span className="eyebrow text-forest-700">Samma underlag, fyra produkter</span>
            <h2 className="text-2xl tracking-tight">Föreningen rapporterar en gång. Varje finansiär får sitt underlag.</h2>
          </div>
          <ProductFamily current="/for-foretag/impact-report" />
        </Container>
      </section>
    </div>
  );
}
