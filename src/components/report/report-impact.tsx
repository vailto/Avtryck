"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { backaFollowUp } from "@/data/journey";
import { agreement, impact, type SponsorReport } from "@/data/sponsor-report";
import { formatSek } from "@/domain/money";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";
import { EvidenceBadge, PageTitle, ReportPage } from "./report-ui";

/* 6. Samhällsnytta, separat från värderingen */
export function ImpactPage({ r }: { r: SponsorReport }) {
  const pair = r.beforeAfter;
  const [copied, setCopied] = useState(false);
  const text = impact.texts[0];
  return (
    <ReportPage n={6} section="Samhällsnytta">
      <PageTitle
        eyebrow="5 · Dokumenterad samhällsnytta"
        title={backaFollowUp.question}
        lead={`Vad projektet som helhet har åstadkommit, inte en andel som tillskrivs er. Ert bidrag på ${formatSek(agreement.sponsorshipOre)} var en del av ${formatSek(r.projectFinancingOre)} från flera företag. Nyttan värderas inte i kronor.`}
      />
      {pair && (
        <div className="grid grid-cols-2 gap-2">
          {(["before", "after"] as const).map((k) => (
            <figure key={k} className="flex flex-col gap-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={pair[k].src} alt={pair[k].alt} className="aspect-[16/9] w-full rounded-md object-cover" />
              <figcaption className="text-[10.5px] text-ink-muted">{k === "before" ? `Före: ${backaFollowUp.then.toLowerCase()}` : `Efter: ${backaFollowUp.now.toLowerCase()}`}</figcaption>
            </figure>
          ))}
        </div>
      )}
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
        {impact.facts.map((f) => (
          <div key={f.label} className="flex flex-col items-start gap-0.5 border-t border-line pt-1.5" title={f.note}>
            <span className="text-[10.5px] text-ink-muted">{f.label}</span>
            <span className="text-[14px] font-semibold">{f.value}</span>
            <EvidenceBadge level={f.level} />
          </div>
        ))}
      </div>
      <p className="text-[10.5px] text-ink-subtle">Så har vi räknat: {backaFollowUp.usage.estimated.method}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <h3 className="text-[12px] font-semibold">Koppling till mål</h3>
          <ul className="flex flex-col gap-1 text-[11px]">
            {impact.goals.map((g) => (
              <li key={g.label} className="flex flex-col">
                {g.source ? (
                  <a href={g.source.href} target="_blank" rel="noreferrer" className="font-medium hover:text-forest-700">
                    {g.label}
                  </a>
                ) : (
                  <span className="font-medium text-ink-muted">{g.label}</span>
                )}
                <span className="text-ink-muted">{g.source ? g.text.replace(/\. .*$/, ".") : g.text}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-1">
          <h3 className="text-[12px] font-semibold">Uppföljning över tid</h3>
          <ol className="flex flex-col gap-1 text-[11px]">
            {impact.followUp.map((f) => (
              <li key={f.at} className="flex items-baseline gap-2">
                <span className={cn("size-2 shrink-0 rounded-full border-2 border-forest-800", f.done ? "bg-forest-800" : "bg-surface")} aria-hidden />
                <span className="tabular w-20 shrink-0">{formatDate(f.at)}</span>
                <span className="text-ink-muted">{f.label}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div className="flex flex-col gap-1 rounded-md border-l-4 border-forest-800 bg-sand-50 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold">Text för {text.use.toLowerCase()}en</span>
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-forest-700 hover:bg-forest-50 print:hidden"
            onClick={() => {
              void navigator.clipboard?.writeText(text.text);
              setCopied(true);
              window.setTimeout(() => setCopied(false), 2000);
            }}
          >
            {copied ? <Check className="size-3" /> : <Copy className="size-3" />} {copied ? "Kopierat" : "Kopiera"}
          </button>
        </div>
        <p className="text-[11px] leading-relaxed">{text.text}</p>
      </div>
    </ReportPage>
  );
}
