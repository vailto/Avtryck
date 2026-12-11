"use client";

import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { company, IMPACT_REPORT_DATE, IMPACT_REPORT_ID, type Goal } from "@/data/impact-report";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";

export const IMPACT_PAGES = 11;

/** En sida i effektrapporten: A4 i utskrift, ett kort på skärmen. Samma form som den ekonomiska rapporten. */
export function ImpactPage({ n, section, children, className }: { n: number; section?: string; children: ReactNode; className?: string }) {
  return (
    <section
      id={`effekt-sida-${n}`}
      aria-label={section ? `Sida ${n}: ${section}` : `Sida ${n}`}
      className="report-page mx-auto flex w-full max-w-[210mm] scroll-mt-20 flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-soft sm:min-h-[297mm]"
    >
      <header className="flex items-center justify-between gap-4 border-b border-line px-5 py-3 text-[11px] text-ink-muted sm:px-[14mm]">
        <span className="flex items-center gap-2">
          <Logo className="h-5" />
          <span className="hidden sm:inline">Impact Report · {company.name}</span>
        </span>
        {section && <span className="font-medium text-ink">{section}</span>}
      </header>
      <div className={cn("flex flex-1 flex-col gap-5 px-5 py-6 text-[13px] leading-relaxed sm:px-[14mm] sm:py-[10mm]", className)}>{children}</div>
      <ImpactFooter n={n} />
    </section>
  );
}

export function ImpactFooter({ n, inverted }: { n: number; inverted?: boolean }) {
  return (
    <footer
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 border-t px-5 py-3 text-[10.5px] sm:px-[14mm]",
        inverted ? "border-white/15 text-white/60" : "border-line text-ink-subtle",
      )}
    >
      <span>
        {IMPACT_REPORT_ID} · {formatDate(IMPACT_REPORT_DATE)} · Exempelrapport, illustrativa värden
      </span>
      <span className="tabular">
        Sida {n} av {IMPACT_PAGES}
      </span>
    </footer>
  );
}

/** Målets nummer som en egen ruta i Avtrycks färger. FN:s officiella ikoner används inte. */
export function GoalTile({ n, label, size = "md", className }: { n: number | string; label?: string; size?: "sm" | "md" | "lg"; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "display-number grid shrink-0 place-items-center rounded-md bg-forest-800 text-white",
          size === "sm" && "size-7 text-[12px]",
          size === "md" && "size-10 text-[16px]",
          size === "lg" && "size-14 text-[22px]",
        )}
      >
        {n}
      </span>
      {label && <span className="text-[12px] leading-tight font-medium">{label}</span>}
    </span>
  );
}

const strengthTone: Record<Goal["strength"], string> = {
  direkt: "bg-forest-800 text-white",
  indirekt: "bg-forest-50 text-forest-800",
  svag: "border border-line-strong text-ink-muted",
};

export function StrengthBadge({ strength }: { strength: Goal["strength"] }) {
  return (
    <span className={cn("inline-flex rounded-full px-2 py-0.5 text-[10.5px] font-medium whitespace-nowrap", strengthTone[strength])}>
      {strength === "direkt" ? "Direkt koppling" : strength === "indirekt" ? "Indirekt koppling" : "Svag koppling"}
    </span>
  );
}

export function SourceLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="text-forest-700 underline decoration-forest-300 underline-offset-2 hover:decoration-forest-700">
      {children}
    </a>
  );
}
