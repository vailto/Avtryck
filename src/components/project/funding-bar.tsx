"use client";

import { Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { fundingTargets, type FundingSnapshot } from "@/domain/funding";
import { formatPercent, formatSek } from "@/domain/money";
import type { Project } from "@/domain/types";
import { cn } from "@/lib/cn";

/**
 * Finansieringsindikator. Skalan går till den högsta nivån (finansieringsmålet) och procenten
 * fortsätter över 100 % när fler företag ansluter. Markeringar visar nivåerna längs stapeln.
 */
export function FundingBar({
  project,
  funding,
  variant = "full",
}: {
  project: Project;
  funding: FundingSnapshot;
  variant?: "full" | "compact";
}) {
  const targets = fundingTargets(project);
  const scale = targets.top.grossOre;
  const pct = (ore: number) => `${Math.min(100, (ore / scale) * 100)}%`;
  const markers = targets.all.slice(0, -1);
  const baseReached = funding.committedOre >= targets.goal.grossOre;

  return (
    <div className="flex flex-col gap-3">
      {variant === "full" && (
        <div className="flex flex-col gap-0.5">
          <div className="flex items-baseline justify-between gap-4">
            <span className={cn("tabular text-3xl font-semibold tracking-tight", baseReached && "text-forest-700")}>{formatSek(funding.committedOre)}</span>
            <span className="tabular text-lg font-semibold whitespace-nowrap text-forest-700">{formatPercent(funding.ratioToTop)}</span>
          </div>
          <span className="text-sm text-ink-muted">av finansieringsmålet {formatSek(scale)}</span>
        </div>
      )}
      <div className="relative">
        <div
          className={cn("relative w-full overflow-hidden rounded-full bg-sand-200", variant === "full" ? "h-2.5" : "h-1.5")}
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={scale}
          aria-valuenow={Math.min(funding.committedOre, scale)}
          aria-label="Andel av finansieringsmålet"
        >
          <div className="h-full rounded-full bg-forest-700 transition-[width] duration-700 ease-out" style={{ width: pct(funding.committedOre) }} />
        </div>
        {markers.map((m) => (
          <span
            key={m.level.id}
            aria-hidden
            className={cn(
              "absolute top-1/2 w-px -translate-y-1/2",
              variant === "full" ? "h-4" : "h-2.5",
              funding.committedOre >= m.grossOre ? "bg-white/80" : "bg-ink-subtle",
            )}
            style={{ left: pct(m.grossOre) }}
          />
        ))}
      </div>
      {variant === "full" && targets.all.length > 1 && (
        <p className="flex items-center gap-1.5 text-xs text-ink-muted">
          {baseReached ? <Check className="size-3.5 text-forest-700" aria-hidden /> : null}
          Grundnivå {formatSek(targets.goal.grossOre)}
          {baseReached ? " nådd" : ", allt eller inget"}
        </p>
      )}
    </div>
  );
}

/** Projektets nivåer som lista: vad varje nivå räcker till och hur långt insamlingen kommit. */
export function FundingLevels({ project, funding }: { project: Project; funding: FundingSnapshot }) {
  const targets = fundingTargets(project);
  const scale = targets.top.grossOre;
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-ink-muted">
        Finansieringsmål: <span className="tabular font-medium text-ink">{formatSek(scale)}</span>
        {funding.committedOre > 0 && <> · {formatPercent(funding.ratioToTop)} uppnått</>}
      </p>
      <ol className="flex flex-col gap-4">
        {targets.all.map((t) => {
          const reached = funding.committedOre >= t.grossOre;
          const fill = Math.min(1, funding.committedOre / t.grossOre);
          return (
            <li key={t.level.id} className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-4">
                <span className="flex items-center gap-2 font-medium">
                  {reached && <Check className="size-4 text-forest-700" aria-label="Nådd" />}
                  {t.level.name}
                  {t.level.kind === "goal" && <span className="text-xs font-normal text-ink-subtle">allt eller inget</span>}
                </span>
                <span className="tabular font-semibold whitespace-nowrap">{formatSek(t.grossOre)}</span>
              </div>
              <div className="h-1 rounded-full bg-sand-100" style={{ width: `${(t.grossOre / scale) * 100}%` }}>
                <div className={cn("h-full rounded-full", reached ? "bg-forest-700" : "bg-forest-300")} style={{ width: `${fill * 100}%` }} />
              </div>
              <p className="text-sm text-ink-muted">{t.level.description}</p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/**
 * Följer ett belopp och glider från föregående värde till det nya när det ändras, t.ex. när ett företag backar.
 * Första visningen och omladdning visar slutläget direkt, liksom när besökaren valt minskad rörelse.
 */
function useAnimatedOre(target: number, { delayMs = 450, durationMs = 1600 } = {}) {
  const [shown, setShown] = useState(target);
  const prev = useRef(target);
  useEffect(() => {
    const from = prev.current;
    prev.current = target;
    if (from === target) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const timer = window.setTimeout(
      () => {
        if (reduce) return setShown(target);
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / durationMs);
          const eased = 1 - Math.pow(1 - t, 3);
          setShown(Math.round(from + (target - from) * eased));
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      reduce ? 0 : delayMs,
    );
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      setShown(target);
    };
  }, [target, delayMs, durationMs]);
  return shown;
}

/**
 * Projektsidans finansieringsstapel med utmärkt grundnivå och finansieringsmål. Fylls från föregående belopp
 * till det nya när insamlingen ändras, och säger till när grundnivån är nådd.
 */
export function GoalFundingBar({
  project,
  funding,
  goalLabel = "Grundnivå",
  topLabel = "Finansieringsmål",
  reachedText = "Grundnivån är nådd",
  showFee = false,
}: {
  project: Project;
  funding: FundingSnapshot;
  goalLabel?: string;
  topLabel?: string;
  reachedText?: string;
  /** Visa vad Avtrycks avgift blir om insamlingen stänger på nuvarande belopp. */
  showFee?: boolean;
}) {
  const targets = fundingTargets(project);
  const scale = targets.top.grossOre;
  const shown = useAnimatedOre(funding.committedOre);
  const pct = (ore: number) => Math.min(100, (ore / scale) * 100);
  const reached = shown >= targets.goal.grossOre;
  const goalPos = pct(targets.goal.grossOre);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="tabular rounded-full bg-forest-50 px-2.5 py-1 font-semibold text-forest-800">{formatPercent(shown / scale)} finansierat</span>
        <span className="tabular text-ink-muted">
          <span className="font-semibold text-ink">{formatSek(shown)}</span> av {formatSek(scale)}
        </span>
      </div>
      <div className="relative pt-6 pb-6">
        <span
          className={cn(
            "absolute top-0 flex -translate-x-full items-center gap-1 pr-1.5 text-[11px] font-semibold whitespace-nowrap",
            reached ? "text-forest-800" : "text-ink",
          )}
          style={{ left: `${Math.max(goalPos, 30)}%` }}
        >
          {goalLabel}
        </span>
        <div
          className="relative h-3 w-full overflow-hidden rounded-full bg-sand-200"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={scale}
          aria-valuenow={Math.min(funding.committedOre, scale)}
          aria-label="Andel av finansieringsmålet"
        >
          <div className={cn("h-full rounded-full", reached ? "bg-forest-800" : "bg-forest-500")} style={{ width: `${pct(shown)}%` }} />
        </div>
        <span aria-hidden className="absolute top-1 h-[26px] w-0.5 -translate-x-1/2 rounded bg-ink" style={{ left: `${goalPos}%` }} />
        <span aria-hidden className="absolute top-5 right-0 h-[26px] w-0.5 rounded bg-ink-subtle" />
        <span className="absolute right-0 bottom-0 pr-1.5 text-[11px] font-medium whitespace-nowrap text-ink-muted">{topLabel}</span>
      </div>
      {funding.committedOre >= targets.goal.grossOre && !reached ? (
        // Stapeln fylls fortfarande: håll platsen så att sidan inte hoppar.
        <div className="h-[52px]" aria-hidden />
      ) : reached ? (
        <div className="flex flex-col gap-1 rounded-md bg-forest-50 px-3 py-2 text-sm" role="status">
          <span className="flex items-center gap-1.5 font-semibold text-forest-800">
            <Check className="size-4" aria-hidden /> {reachedText}
          </span>
          {showFee && funding.isOpenForSponsoring && (
            <span className="text-xs text-ink-muted">Om insamlingen stänger här blir Avtrycks projektavgift {formatSek(funding.feeOre)}.</span>
          )}
        </div>
      ) : (
        <p className="text-xs text-ink-muted">
          {formatSek(funding.remainingToGoalOre)} kvar till grundnivån på {formatSek(targets.goal.grossOre)}. Allt eller inget.
        </p>
      )}
    </div>
  );
}
