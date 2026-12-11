"use client";

import { Check, Clock, FileText } from "lucide-react";
import { createContext, useContext, type ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import {
  attachments,
  company,
  deliveryStatusLabel,
  evidenceLabel,
  REPORT_DATE,
  REPORT_ID,
  type AttachmentId,
  type DeliveryStatus,
  type EvidenceLevel,
} from "@/data/sponsor-report";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";

export const REPORT_PAGES = 13;

/** Öppnar en bilaga i rapporten. Sätts av sidan som äger dialogen. */
export const AttachmentContext = createContext<(id: AttachmentId) => void>(() => {});

/** En sida i rapporten: A4 i utskrift, ett kort på skärmen. Sidhuvud och sidfot med rapport-ID och sidnummer. */
export function ReportPage({ n, section, children, className }: { n: number; section?: string; children: ReactNode; className?: string }) {
  return (
    <section
      id={`rapport-sida-${n}`}
      aria-label={section ? `Sida ${n}: ${section}` : `Sida ${n}`}
      className="report-page mx-auto scroll-mt-20 flex w-full max-w-[210mm] flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-soft sm:min-h-[297mm]"
    >
      <header className="flex items-center justify-between gap-4 border-b border-line px-5 py-3 text-[11px] text-ink-muted sm:px-[14mm]">
        <span className="flex items-center gap-2">
          <Logo className="h-5" />
          <span className="hidden sm:inline">Ekonomisk rapport · {company.name}</span>
        </span>
        {section && <span className="font-medium text-ink">{section}</span>}
      </header>
      <div className={cn("flex flex-1 flex-col gap-5 px-5 py-6 text-[13px] leading-relaxed sm:px-[14mm] sm:py-[10mm]", className)}>{children}</div>
      <PageFooter n={n} />
    </section>
  );
}

export function PageFooter({ n, inverted }: { n: number; inverted?: boolean }) {
  return (
    <footer
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 border-t px-5 py-3 text-[10.5px] sm:px-[14mm]",
        inverted ? "border-white/15 text-white/60" : "border-line text-ink-subtle",
      )}
    >
      <span>
        {REPORT_ID} · {formatDate(REPORT_DATE)} · Exempelrapport, illustrativa värden
      </span>
      <span className="tabular">
        Sida {n} av {REPORT_PAGES}
      </span>
    </footer>
  );
}

export function PageTitle({ eyebrow, title, lead }: { eyebrow: string; title: string; lead?: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="eyebrow text-forest-700">{eyebrow}</span>
      <h2 className="text-[22px] leading-tight tracking-tight">{title}</h2>
      {lead && <p className="max-w-[150mm] text-ink-muted">{lead}</p>}
    </div>
  );
}

export function StatusBadge({ status }: { status: DeliveryStatus }) {
  const label = deliveryStatusLabel[status];
  if (status === "delivered")
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-forest-50 px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-forest-800">
        <Check className="size-3" aria-hidden /> {label}
      </span>
    );
  if (status === "contracted")
    return <span className="inline-flex items-center gap-1 rounded-full border border-line-strong px-2 py-0.5 text-[11px] whitespace-nowrap text-ink-muted">{label}</span>;
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-sand-100 px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-ink">
      <Clock className="size-3" aria-hidden /> {label}
    </span>
  );
}

export function EvidenceBadge({ level }: { level: EvidenceLevel }) {
  const tone: Record<EvidenceLevel, string> = {
    expected: "border border-line-strong text-ink-muted",
    estimated: "bg-sand-100 text-ink",
    measured: "bg-forest-50 text-forest-800",
    verified: "bg-forest-800 text-white",
    planned: "border border-dashed border-line-strong text-ink-muted",
  };
  return <span className={cn("inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium whitespace-nowrap", tone[level])}>{evidenceLabel[level]}</span>;
}

/** Klickbar bilaga. I utskriften syns referensen i stället. */
export function AttachmentLink({ id, children }: { id: AttachmentId; children?: ReactNode }) {
  const open = useContext(AttachmentContext);
  const a = attachments.find((x) => x.id === id);
  if (!a) return null;
  return (
    <button
      type="button"
      onClick={() => open(id)}
      className="inline-flex items-center gap-1 text-left text-forest-700 underline decoration-forest-300 underline-offset-2 hover:decoration-forest-700"
    >
      <FileText className="size-3 shrink-0" aria-hidden />
      {children ?? a.title}
    </button>
  );
}

export function Kpi({ value, label, sub, strong }: { value: string; label: string; sub?: string; strong?: boolean }) {
  return (
    <div className={cn("flex flex-col gap-1 rounded-md p-4", strong ? "bg-forest-900 text-white" : "bg-sand-50")}>
      <span className={cn("text-[11px] font-medium", strong ? "text-white/70" : "text-ink-muted")}>{label}</span>
      <span className="display-number text-[22px] leading-none">{value}</span>
      {sub && <span className={cn("text-[11px]", strong ? "text-white/70" : "text-ink-muted")}>{sub}</span>}
    </div>
  );
}

/** Tunn tabell för rapportens ekonomiska uppställningar. */
export function Table({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className="-mx-1 overflow-x-auto px-1">
      <table className={cn("w-full border-collapse text-left text-[12px] [&_td]:border-b [&_td]:border-line [&_td]:py-1.5 [&_td]:pr-3 [&_th]:border-b [&_th]:border-ink/20 [&_th]:py-1.5 [&_th]:pr-3 [&_th]:text-[11px] [&_th]:font-semibold [&_th]:text-ink-muted", className)}>
        {children}
      </table>
    </div>
  );
}

export function Note({ children, tone = "sand" }: { children: ReactNode; tone?: "sand" | "forest" }) {
  return (
    <div className={cn("rounded-md border-l-4 p-3 text-[12px] leading-relaxed", tone === "forest" ? "border-forest-800 bg-forest-50" : "border-sand-300 bg-sand-50")}>
      {children}
    </div>
  );
}
