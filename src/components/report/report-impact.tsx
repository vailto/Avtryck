"use client";

import { Check, Copy, ExternalLink } from "lucide-react";
import { useState } from "react";
import { backaFollowUp } from "@/data/journey";
import { agreement, evidenceHelp, impact, type SponsorReport } from "@/data/sponsor-report";
import { formatSek } from "@/domain/money";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";
import { EvidenceBadge, PageTitle, ReportPage } from "./report-ui";

/* 12. Dokumenterad samhällsnytta */
export function ImpactPage({ r }: { r: SponsorReport }) {
  const pair = r.beforeAfter;
  return (
    <ReportPage n={12} section="Samhällsnytta">
      <PageTitle
        eyebrow="6 · Dokumenterad samhällsnytta"
        title={backaFollowUp.question}
        lead={`Vad projektet som helhet har åstadkommit, inte en andel som tillskrivs er. Ert bidrag på ${formatSek(agreement.sponsorshipOre)} var en del av ${formatSek(r.projectFinancingOre)} från flera företag. Nyttan värderas inte i kronor.`}
      />
      {pair && (
        <div className="grid grid-cols-2 gap-2">
          {(["before", "after"] as const).map((k) => (
            <figure key={k} className="flex flex-col gap-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={pair[k].src} alt={pair[k].alt} className="aspect-[16/10] w-full rounded-md object-cover" />
              <figcaption className="text-[11px] text-ink-muted">
                {k === "before" ? `Före: ${backaFollowUp.then.toLowerCase()}` : `Efter: ${backaFollowUp.now.toLowerCase()}`}
              </figcaption>
            </figure>
          ))}
        </div>
      )}
      <div className="grid gap-x-5 gap-y-2.5 sm:grid-cols-2">
        {impact.facts.map((f) => (
          <div key={f.label} className="flex flex-col gap-0.5 border-t border-line pt-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-ink-muted">{f.label}</span>
              <EvidenceBadge level={f.level} />
            </div>
            <span className="text-[16px] font-semibold">{f.value}</span>
            <span className="text-[10.5px] leading-snug text-ink-subtle">{f.note}</span>
          </div>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-[1.2fr_1fr]">
        <div className="flex flex-col gap-1.5">
          <h3 className="font-semibold">Tillgänglighet och inkludering</h3>
          <ul className="flex list-disc flex-col gap-0.5 pl-4 text-[11.5px] text-ink-muted">
            {impact.access.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-1.5 rounded-md bg-sand-50 p-3">
          <h3 className="text-[12px] font-semibold">Så märks uppgifterna</h3>
          <dl className="flex flex-col gap-1 text-[10.5px]">
            {(Object.keys(evidenceHelp) as (keyof typeof evidenceHelp)[]).map((k) => (
              <div key={k} className="flex items-start gap-2">
                <dt className="w-20 shrink-0">
                  <EvidenceBadge level={k} />
                </dt>
                <dd className="text-ink-muted">{evidenceHelp[k]}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </ReportPage>
  );
}

/* 13. Mål, uppföljning och texter */
export function GoalsPage() {
  const [copied, setCopied] = useState<string | null>(null);
  return (
    <ReportPage n={13} section="Samhällsnytta">
      <PageTitle eyebrow="6 · Mål, uppföljning och texter" title="Klart att använda i redovisning och kommunikation" />
      <div className="flex flex-col gap-2">
        <h3 className="font-semibold">Koppling till mål</h3>
        <ul className="flex flex-col">
          {impact.goals.map((g) => (
            <li key={g.label} className="grid grid-cols-[80px_1fr] gap-3 border-t border-line py-2 text-[11.5px]">
              <span className="text-ink-muted">{g.scope}</span>
              <span className="flex flex-col gap-0.5">
                <span className={cn("font-medium", !g.source && "text-ink-muted")}>{g.label}</span>
                <span className="text-ink-muted">{g.text}</span>
                {g.source ? (
                  <a href={g.source.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] text-forest-700 hover:underline">
                    Källa: {g.source.label} <ExternalLink className="size-3" aria-hidden />
                  </a>
                ) : (
                  <span className="text-[11px] text-ink-subtle">Kommande</span>
                )}
              </span>
            </li>
          ))}
        </ul>
        <p className="text-[10.5px] text-ink-subtle">Kopplingen till målen är vägledande och förklarar varför projektet är relevant. Den är inte en certifiering.</p>
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="font-semibold">Uppföljning över tid</h3>
        <ol className="grid gap-2 sm:grid-cols-4">
          {impact.followUp.map((f) => (
            <li key={f.at} className={cn("flex flex-col gap-1 rounded-md p-3 text-[11px]", f.done ? "bg-forest-50" : "border border-dashed border-line-strong")}>
              <span className="font-semibold">{formatDate(f.at)}</span>
              <span className="text-ink-muted">{f.label}</span>
              <span className={cn("mt-auto text-[10.5px]", f.done ? "text-forest-800" : "text-ink-subtle")}>{f.done ? "Genomförd" : "Planerad"}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="font-semibold">Texter ni kan använda</h3>
        {impact.texts.map((t) => (
          <div key={t.use} className="flex flex-col gap-1.5 rounded-md border-l-4 border-forest-800 bg-sand-50 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold">{t.use}</span>
              <button
                type="button"
                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-forest-700 hover:bg-forest-50 print:hidden"
                onClick={() => {
                  void navigator.clipboard?.writeText(t.text);
                  setCopied(t.use);
                  window.setTimeout(() => setCopied(null), 2000);
                }}
              >
                {copied === t.use ? <Check className="size-3" /> : <Copy className="size-3" />} {copied === t.use ? "Kopierat" : "Kopiera"}
              </button>
            </div>
            <p className="text-[11.5px] leading-relaxed">{t.text}</p>
          </div>
        ))}
      </div>
    </ReportPage>
  );
}
