"use client";

import { BookOpen, ChevronDown, MessageCircle } from "lucide-react";
import { MobileMore } from "@/components/ui/mobile-more";
import type { FollowUp } from "@/data/journey";
import { cn } from "@/lib/cn";

/**
 * Uppföljning utan att någon räknar alla besökare: en fråga före och en efter, vad som byggts och, när det finns underlag,
 * en avrundad uppskattning med uträkningen öppen. Forskningen visas för sig, skild från det som följts upp på platsen.
 */

type Stage = "before" | "after";

/** Initiativtagarens svar på Avtrycks fråga. */
export function FollowUpAnswer({
  question,
  answer,
  short,
  by,
  className,
}: {
  question: string;
  answer: string;
  /** Kortare svar för mobilen. */
  short?: string;
  by: string;
  className?: string;
}) {
  return (
    <figure className={cn("flex flex-col gap-2 rounded-md bg-surface p-4 text-sm", className)}>
      <span className="flex items-start gap-2 text-ink-muted">
        <MessageCircle className="mt-0.5 size-4 shrink-0 text-forest-700" aria-hidden />
        <span>Avtryck frågar: ”{question}”</span>
      </span>
      {short ? (
        <>
          <blockquote className="leading-relaxed sm:hidden">{short}</blockquote>
          <blockquote className="hidden leading-relaxed sm:block">{answer}</blockquote>
        </>
      ) : (
        <blockquote className="leading-relaxed">{answer}</blockquote>
      )}
      <figcaption className="text-xs text-ink-subtle">Svar från {by}</figcaption>
    </figure>
  );
}

/** Användningen som ett avrundat intervall eller ett golv. "Så har vi räknat" visar underlaget. */
export function UsageEstimate({ followUp, stage, className }: { followUp: FollowUp; stage: Stage; className?: string }) {
  const u = stage === "after" ? followUp.usage.estimated : followUp.usage.expected;
  return (
    <div className={cn("flex flex-col gap-1 text-sm", className)}>
      <span className="text-xs text-ink-muted">{u.label}</span>
      <span className="flex flex-wrap items-baseline gap-x-1.5">
        <span className="tabular text-2xl font-semibold tracking-tight">{u.figure}</span>
        <span className="text-ink-muted">{u.unit}</span>
      </span>
      <details className="group">
        <summary className="flex cursor-pointer list-none items-center gap-1 text-xs font-medium text-forest-700">
          Så har vi räknat <ChevronDown className="size-3.5 transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{u.method}</p>
      </details>
    </div>
  );
}

/** Kort, källbelagd text om varför satsningen är relevant. Allmän kunskap, inte ett resultat från platsen. */
export function ResearchNote({ followUp, className }: { followUp: FollowUp; className?: string }) {
  const r = followUp.research;
  return (
    <div className={cn("flex flex-col gap-1.5 border-t border-line pt-3 text-sm", className)}>
      <span className="flex items-center gap-1.5 text-xs font-medium text-ink-subtle">
        <BookOpen className="size-3.5" aria-hidden /> Vad forskningen säger, allmänt
      </span>
      <p className="leading-relaxed text-ink-muted">
        {r.text}{" "}
        <a href={r.source.href} target="_blank" rel="noreferrer" className="text-forest-700 underline">
          {r.source.label}
        </a>
      </p>
      <p className="text-xs text-ink-subtle">Det här är allmän kunskap. Vad som hänt i Backa visas av svaren och bilderna ovan.</p>
    </div>
  );
}

/**
 * Hela uppföljningen för en sida. Före bygget: frågan, målet, initiativtagarens svar och förväntad användning.
 * Efter invigningen: vad som byggts, svaret efteråt och den uppskattade användningen.
 */
export function FollowUpPanel({ followUp, stage, organization }: { followUp: FollowUp; stage: Stage; organization: string }) {
  return (
    <div data-tour="uppfoljning" className="flex flex-col gap-4 rounded-lg border border-forest-100 bg-forest-50 p-5 md:p-6">
      <div className="flex flex-col gap-1">
        <span className="text-xs font-medium text-forest-800">{stage === "after" ? "Uppföljning efter invigningen" : "Frågan som följs upp"}</span>
        <h3 className="text-lg font-semibold text-balance">{followUp.question}</h3>
        <p className="text-sm text-ink-muted">{followUp.goal}</p>
      </div>
      {stage === "after" ? (
        <>
          <div className="grid gap-4 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <FollowUpAnswer question={followUp.after.question} answer={followUp.after.answer} short={followUp.after.short} by={`${organization} och de boende`} />
            <div className="flex flex-col gap-4 rounded-md bg-surface p-4">
              <div className="flex flex-col gap-1.5 text-sm">
                <span className="text-xs text-ink-muted">Det här byggdes</span>
                <ul className="flex list-disc flex-col gap-1 pl-4">
                  {followUp.built.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
              <UsageEstimate followUp={followUp} stage="after" className="border-t border-line pt-3" />
            </div>
          </div>
          <MobileMore label="Visa svaret före bygget">
            <span className="-mb-2 text-xs font-medium text-ink-subtle">Före bygget</span>
            <FollowUpAnswer question={followUp.before.question} answer={followUp.before.answer} short={followUp.before.short} by={organization} className="bg-surface/60" />
          </MobileMore>
        </>
      ) : (
        <div className="grid gap-4 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <FollowUpAnswer question={followUp.before.question} answer={followUp.before.answer} short={followUp.before.short} by={organization} />
          <div className="flex flex-col gap-3 rounded-md bg-surface p-4">
            <UsageEstimate followUp={followUp} stage="before" />
            <p className="text-xs leading-relaxed text-ink-muted">
              Efter invigningen frågar Avtryck: ”{followUp.after.question}” Svaret visas med en bild före och efter från samma plats.
            </p>
          </div>
        </div>
      )}
      <MobileMore label="Vad säger forskningen?">
        <ResearchNote followUp={followUp} />
      </MobileMore>
    </div>
  );
}
