"use client";

import { Check, Copy, Download } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { RequirePersona } from "@/components/demo/require-persona";
import { Container } from "@/components/layout/container";
import { Certificate, FramedCertificate } from "@/components/material/certificate";
import { FilmPreview } from "@/components/material/film-preview";
import { downloadCertificatePdf, downloadReportPdf, downloadSvg } from "@/components/material/pdf/download";
import { Plaque } from "@/components/material/plaque";
import { linkedInText, SomeCard, someFormats } from "@/components/material/some";
import { useOrigin } from "@/components/material/use-origin";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { certificateFor, plaqueFor, reportFor } from "@/data/materials";
import { MAIN_COMPANY_ID } from "@/data/seed/catalog";
import { projectBySlug } from "@/data/selectors";
import { useDemoData } from "@/data/use-demo-data";
import { measurementKindLabel } from "@/domain/impact";
import { formatPercent, formatSek } from "@/domain/money";
import { cn } from "@/lib/cn";
import { formatDate, formatNumber } from "@/lib/format";

const sections = [
  { id: "diplom", label: "Diplom" },
  { id: "plakett", label: "Plakett" },
  { id: "film", label: "Projektfilm" },
  { id: "some", label: "SoMe-paket" },
  { id: "rapport", label: "Slutrapport" },
];

export function ProjectMaterial({ slug }: { slug: string }) {
  return (
    <RequirePersona role="company" fallback={{ role: "company", companyId: MAIN_COMPANY_ID }} title="Materialet är till för företagets sponsorer">
      <Content slug={slug} />
    </RequirePersona>
  );
}

function Section({ id, title, lead, children, actions }: { id: string; title: string; lead: string; children: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <section id={id} className="flex scroll-mt-32 flex-col gap-6 border-t border-line pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex max-w-2xl flex-col gap-1.5">
          <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
          <p className="text-sm text-ink-muted">{lead}</p>
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
      {children}
    </section>
  );
}

function useBusy() {
  const [busy, setBusy] = useState<string | null>(null);
  const run = async (key: string, fn: () => Promise<void>) => {
    setBusy(key);
    try {
      await fn();
    } finally {
      setBusy(null);
    }
  };
  return { busy, run };
}

function Content({ slug }: { slug: string }) {
  const { dataset, persona } = useDemoData();
  const origin = useOrigin();
  const plaqueRef = useRef<SVGSVGElement>(null);
  const { busy, run } = useBusy();
  const [copied, setCopied] = useState(false);

  const project = projectBySlug(dataset, slug);
  if (persona.role !== "company" || !project) return null;
  const cert = certificateFor(dataset, project.id, persona.companyId);
  const report = reportFor(dataset, project.id, persona.companyId);
  const plaque = plaqueFor(dataset, project.id);

  if (!cert || !report || !plaque) {
    return (
      <Container className="py-20">
        <EmptyState title="Materialet är inte klart ännu" action={<ButtonLink href={`/projekt/${slug}`} variant="secondary">Till projektet</ButtonLink>}>
          Diplom, plakett, film, SoMe-paket och slutrapport skapas när projektet är färdigställt.
        </EmptyState>
      </Container>
    );
  }

  const physical = cert.tier.exposure >= 3;
  const onPlaque = cert.tier.exposure >= 2;
  const text = linkedInText(cert, report);
  const reported = report.metrics.filter((m) => m.kind !== "expected" && m.metric.aggregatable);

  return (
    <div>
      <section className="border-b border-line bg-surface">
        <Container className="flex flex-col gap-6 pt-10">
          <Link href="/foretag/material" className="text-sm text-ink-muted hover:text-ink">
            Marknadsföringsbibliotek
          </Link>
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-semibold tracking-tight">{project.name}</h1>
            <p className="text-sm text-ink-muted">
              {cert.company.name} · {cert.tier.name} · {cert.amount} · Färdigställt {formatDate(cert.completedAt)}
            </p>
          </div>
          <nav className="-mb-px flex gap-6 overflow-x-auto text-sm" aria-label="Material">
            {sections.map((s) => (
              <a key={s.id} href={`#${s.id}`} className="border-b-2 border-transparent pb-3 whitespace-nowrap text-ink-muted hover:border-line-strong hover:text-ink">
                {s.label}
              </a>
            ))}
          </nav>
        </Container>
      </section>

      <Container className="flex flex-col gap-14 py-12">
        <Section
          id="diplom"
          title="Projektdiplom"
          lead={`Unikt för ${cert.company.name} och projektet, med certifikatsnummer och QR-kod till projektsidan.${physical ? " Er nivå ingår ett inramat, tryckt diplom." : ""}`}
          actions={
            <Button onClick={() => run("cert", () => downloadCertificatePdf(cert, origin))} disabled={busy === "cert"}>
              <Download /> {busy === "cert" ? "Skapar PDF…" : "Ladda ner PDF"}
            </Button>
          }
        >
          <div className={cn("grid items-center gap-10", physical && "lg:grid-cols-2")}>
            <div className="flex flex-col gap-2">
              <Certificate data={cert} origin={origin} className="border border-line shadow-soft" />
              <span className="text-xs text-ink-subtle">Digitalt diplom</span>
            </div>
            {physical && (
              <div className="flex flex-col gap-2 rounded-lg bg-sand-100 p-10">
                <FramedCertificate data={cert} origin={origin} />
                <span className="mt-4 text-xs text-ink-subtle">Tryckt diplom i ram, 40 × 30 cm. Skickas till er reception.</span>
              </div>
            )}
          </div>
        </Section>

        <Section
          id="plakett"
          title="Plakett vid anläggningen"
          lead={
            onPlaque
              ? `${cert.company.name} finns med på plaketten. Partners grupperas efter sponsringsnivå, och QR-koden leder till projektets sida.`
              : "Plaketten visar projektets partners från Silver och uppåt. Er nivå syns på projektsidan och i rapporten."
          }
          actions={
            <Button variant="secondary" onClick={() => plaqueRef.current && downloadSvg(plaqueRef.current, `plakett-${project.slug}.svg`)}>
              <Download /> Produktionsunderlag (SVG)
            </Button>
          }
        >
          <div className="rounded-lg bg-[#d9d3c7] p-6 sm:p-12">
            <div className="mx-auto max-w-3xl drop-shadow-[0_14px_24px_rgb(0_0_0/0.25)]">
              <Plaque ref={plaqueRef} data={plaque} origin={origin} />
            </div>
          </div>
          <p className="text-xs text-ink-subtle">Förhandsvisning, 600 × 400 mm. Tillverkning och montering sker efter godkännande från markägaren.</p>
        </Section>

        <Section id="film" title="Projektfilm" lead="Gemensam projektfilm från plats till invigning. Företagsanpassade versioner för LinkedIn, rekrytering och internkommunikation kan beställas som tillval.">
          <div className="max-w-4xl">
            <FilmPreview report={report} />
          </div>
        </Section>

        <Section id="some" title="SoMe-paket" lead="Färdiga bilder i rätt format och en text att utgå från. Siffrorna hämtas från projektets rapporterade resultat.">
          <div className="flex flex-wrap items-start gap-8">
            {someFormats.map((f) => (
              <SomeCard key={f.id} format={f} cert={cert} report={report} previewWidth={f.h > f.w ? 200 : 320} />
            ))}
          </div>
          <div className="flex max-w-3xl flex-col gap-3 rounded-lg border border-line bg-surface p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Förslag på LinkedIn-text</span>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  void navigator.clipboard?.writeText(text);
                  setCopied(true);
                  window.setTimeout(() => setCopied(false), 2000);
                }}
              >
                {copied ? <Check /> : <Copy />} {copied ? "Kopierad" : "Kopiera"}
              </Button>
            </div>
            <p className="text-sm leading-relaxed whitespace-pre-line text-ink-muted">{text}</p>
          </div>
        </Section>

        <Section
          id="rapport"
          title="Slutrapport"
          lead="Rapport för hållbarhetsarbete och intern kommunikation, med finansiering, genomförande och resultat. Den är inte en certifiering enligt lagstadgade rapporteringskrav."
          actions={
            <Button onClick={() => run("report", () => downloadReportPdf(report, origin))} disabled={busy === "report"}>
              <Download /> {busy === "report" ? "Skapar PDF…" : "Ladda ner slutrapport"}
            </Button>
          }
        >
          <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col gap-1 bg-surface p-5">
              <span className="tabular text-2xl font-semibold">{formatSek(report.committedOre)}</span>
              <span className="text-sm text-ink-muted">Total finansiering</span>
            </div>
            <div className="flex flex-col gap-1 bg-surface p-5">
              <span className="tabular text-2xl font-semibold">{formatPercent(report.share)}</span>
              <span className="text-sm text-ink-muted">Er andel</span>
            </div>
            {reported.slice(0, 2).map((m) => (
              <div key={m.metric.id} className="flex flex-col gap-1 bg-surface p-5">
                <span className="tabular text-2xl font-semibold">
                  {formatNumber(m.value * report.share)} <span className="text-base font-normal text-ink-muted">{m.metric.unit}</span>
                </span>
                <span className="text-sm text-ink-muted">
                  {m.metric.label}, er andel · {measurementKindLabel[m.kind].toLowerCase()}
                </span>
              </div>
            ))}
          </div>
        </Section>
      </Container>
    </div>
  );
}
