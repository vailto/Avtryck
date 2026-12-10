"use client";

import { Download } from "lucide-react";
import { useRef, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { ProjectVisual } from "@/components/project/project-visual";
import { Button } from "@/components/ui/button";
import type { CertificateData, ReportData } from "@/data/materials";
import { resultsKindLabel } from "@/domain/impact";
import { formatPercent } from "@/domain/money";
import { formatNumber, metricPhrase } from "@/lib/format";

type Format = { id: string; label: string; channel: string; w: number; h: number };

export const someFormats: Format[] = [
  { id: "linkedin", label: "Inlägg", channel: "LinkedIn och Instagram", w: 1080, h: 1080 },
  { id: "resultat", label: "Resultatgrafik", channel: "LinkedIn och hemsida", w: 1080, h: 1080 },
  { id: "story", label: "Story", channel: "Instagram och LinkedIn", w: 1080, h: 1920 },
];

function Post({ cert }: { cert: CertificateData }) {
  return (
    <div className="flex h-full w-full flex-col bg-canvas">
      <ProjectVisual image={cert.project.image} categoryId={cert.project.categoryId} className="h-[600px] w-full" />
      <div className="flex flex-1 flex-col justify-between p-[64px]">
        <div className="flex flex-col gap-4">
          <span className="text-[26px] text-ink-muted">Vi är stolta över att ha varit med och möjliggjort</span>
          <span className="text-[58px] leading-[1.05] font-semibold tracking-tight">{cert.project.name}</span>
        </div>
        <div className="flex items-center justify-between text-[24px]">
          <span className="font-semibold">{cert.company.name}</span>
          <Logo className="scale-[1.6] origin-right" />
        </div>
      </div>
    </div>
  );
}

function Results({ cert, report }: { cert: CertificateData; report: ReportData }) {
  const top = report.metrics.filter((m) => m.metric.aggregatable).slice(0, 3);
  return (
    <div className="flex h-full w-full flex-col justify-between bg-forest-900 p-[80px] text-white">
      <div className="flex items-center justify-between">
        <Logo inverted className="origin-left scale-[1.6]" />
        <span className="text-[22px] tracking-[0.2em] text-white/60 uppercase">Resultat</span>
      </div>
      <div className="flex flex-col gap-12">
        <span className="text-[46px] leading-tight font-semibold">{cert.project.name}</span>
        <div className="grid grid-cols-1 gap-8">
          {top.map((m) => (
            <div key={m.metric.id} className="flex items-baseline gap-6 border-t border-white/20 pt-6">
              <span className="tabular text-[84px] leading-none font-semibold">{formatNumber(m.value)}</span>
              <span className="text-[28px] text-white/70">
                {metricPhrase(m.metric.unit, m.metric.label)}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex justify-between text-[22px] text-white/60">
        <span>
          {cert.company.name} · {formatPercent(report.share)} av finansieringen
        </span>
        <span>{top[0] ? resultsKindLabel[top[0].kind] : ""}</span>
      </div>
    </div>
  );
}

function Story({ cert }: { cert: CertificateData }) {
  return (
    <div className="flex h-full w-full flex-col bg-canvas">
      <ProjectVisual image={cert.project.image} categoryId={cert.project.categoryId} className="h-[1100px] w-full" />
      <div className="flex flex-1 flex-col justify-between p-[80px]">
        <div className="flex flex-col gap-6">
          <span className="text-[34px] text-forest-700">Nu står den klar</span>
          <span className="text-[76px] leading-[1.02] font-semibold tracking-tight">{cert.project.name}</span>
          <span className="text-[30px] text-ink-muted">{cert.location}</span>
        </div>
        <div className="flex items-center justify-between text-[28px]">
          <span className="font-semibold">Med stöd från {cert.company.name}</span>
          <Logo className="origin-right scale-[1.8]" />
        </div>
      </div>
    </div>
  );
}

export function Template({ id, cert, report }: { id: string; cert: CertificateData; report: ReportData }) {
  if (id === "resultat") return <Results cert={cert} report={report} />;
  if (id === "story") return <Story cert={cert} />;
  return <Post cert={cert} />;
}

export function SomeCard({ format, cert, report, previewWidth }: { format: Format; cert: CertificateData; report: ReportData; previewWidth: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const scale = previewWidth / format.w;

  const download = async () => {
    if (!ref.current) return;
    setBusy(true);
    try {
      const { toPng } = await import("html-to-image");
      const url = await toPng(ref.current, { width: format.w, height: format.h, pixelRatio: 1, style: { transform: "none" } });
      const a = document.createElement("a");
      a.href = url;
      a.download = `${cert.project.slug}-${format.id}.png`;
      a.click();
    } finally {
      setBusy(false);
    }
  };

  return (
    <figure className="flex flex-col gap-3">
      <div className="overflow-hidden rounded-md border border-line shadow-soft" style={{ width: previewWidth, height: format.h * scale }}>
        <div ref={ref} style={{ width: format.w, height: format.h, transform: `scale(${scale})`, transformOrigin: "top left" }}>
          <Template id={format.id} cert={cert} report={report} />
        </div>
      </div>
      <figcaption className="flex items-center justify-between gap-3">
        <span className="flex flex-col">
          <span className="text-sm font-medium">{format.label}</span>
          <span className="text-xs text-ink-subtle">
            {format.channel} · {format.w}×{format.h}
          </span>
        </span>
        <Button size="sm" variant="secondary" onClick={download} disabled={busy}>
          <Download /> PNG
        </Button>
      </figcaption>
    </figure>
  );
}

export function linkedInText(cert: CertificateData, report: ReportData): string {
  const top = report.metrics.filter((m) => m.metric.aggregatable).slice(0, 2);
  // Har föreningen satt mål i projektplanen berättar inlägget om dem: utgångsläge och utfall.
  const facts =
    report.goals.length > 0
      ? report.goals.map((g) => `${g.label.toLowerCase()} gick från ${g.now} till ${g.outcome}`).join(", och ")
      : top.map((m) => `${formatNumber(m.value)} ${metricPhrase(m.metric.unit, m.metric.label)}`).join(" och ");
  return `Nu står den klar: ${cert.project.name}.\n\nTillsammans med ${cert.organization.name} och ${report.sponsors.length - 1} andra företag har vi som ${cert.tier.name} varit med och finansierat projektet i ${cert.location}. ${report.goals.length > 0 ? "Resultatet" : "Resultatet hittills"}: ${facts}.\n\nTack till alla ideella krafter som gjort jobbet. Läs mer om projektet på Avtryck.\n\n#Avtryck #Samhällsengagemang #${cert.project.location.municipality.replace(/\s/g, "")}`;
}
