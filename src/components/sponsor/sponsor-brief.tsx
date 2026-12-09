"use client";

import { Check, Copy } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useOrigin } from "@/components/material/use-origin";
import { Button } from "@/components/ui/button";
import { sponsorBriefText, type SponsorBrief } from "@/data/reporting";
import { measurementKindLabel } from "@/domain/impact";
import { formatSek } from "@/domain/money";
import { formatDate, formatNumber } from "@/lib/format";
import { cn } from "@/lib/cn";

/**
 * Sammanställningen som en sponsor får: initiativtagarens uppdatering, företagets eget bidrag och projektets gemensamma
 * resultat. Samma kort visas i företagets översikt och som förhandsvisning hos initiativtagaren.
 */
export function SponsorBriefCard({ brief, heading, className }: { brief: SponsorBrief; heading?: string; className?: string }) {
  const origin = useOrigin();
  const [copied, setCopied] = useState(false);
  const { project, update } = brief;
  const pct = Math.round(brief.share * 100);

  return (
    <article className={cn("flex flex-col gap-4 rounded-lg border border-line bg-surface p-5", className)}>
      <header className="flex flex-col gap-0.5">
        <span className="text-xs text-ink-muted">{heading ?? `Sammanställning för ${brief.company.name}`}</span>
        <Link href={`/projekt/${project.slug}`} className="font-semibold hover:text-forest-700">
          {project.name}
        </Link>
      </header>

      <div className="flex flex-col gap-1 border-l-2 border-forest-700 pl-3 text-sm">
        <span className="text-xs text-ink-subtle">
          {formatDate(update.at)} · {project.projectLead}, {brief.organization?.name}
        </span>
        <span className="font-medium">{update.title}</span>
        {update.body && <p className="leading-relaxed text-ink-muted">{update.body}</p>}
      </div>

      <dl className="grid grid-cols-2 gap-3 rounded-md bg-sand-100 p-3 text-sm">
        <div className="flex flex-col gap-0.5">
          <dt className="text-xs text-ink-muted">Ert bidrag</dt>
          <dd className="tabular font-semibold">{formatSek(brief.amountOre)}</dd>
          <dd className="text-xs text-ink-muted">
            {brief.tierName}, {pct} % av insamlingen
          </dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-xs text-ink-muted">Projektet totalt</dt>
          <dd className="tabular font-semibold">{formatSek(brief.totalOre)}</dd>
          <dd className="text-xs text-ink-muted">från {brief.partners} företag</dd>
        </div>
      </dl>

      {brief.results.length > 0 ? (
        <div className="flex flex-col gap-2 text-sm">
          <span className="text-xs text-ink-muted">Projektets resultat</span>
          <ul className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
            {brief.results.map((r) => (
              <li key={r.label} className="flex flex-col">
                <span className="tabular font-semibold">
                  {formatNumber(r.value)} {r.unit}
                </span>
                <span className="text-xs text-ink-muted">
                  {r.label} · {measurementKindLabel[r.kind].toLowerCase()}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-xs text-ink-subtle">Resultaten kommer med här när föreningen har rapporterat dem.</p>
      )}

      <Button
        size="sm"
        variant="secondary"
        className="self-start"
        onClick={() => {
          void navigator.clipboard?.writeText(sponsorBriefText(brief, `${origin}/projekt/${project.slug}`));
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2000);
        }}
      >
        {copied ? <Check /> : <Copy />} {copied ? "Kopierad" : "Kopiera för att dela internt"}
      </Button>
    </article>
  );
}
