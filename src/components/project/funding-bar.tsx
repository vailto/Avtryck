"use client";

import { Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { feeIfClosedNow, fundingTargets, type FundingSnapshot } from "@/domain/funding";
import { formatPercent, formatSek } from "@/domain/money";
import type { Project } from "@/domain/types";
import { cn } from "@/lib/cn";

/**
 * Finansieringsindikator. Före grundnivån visar stapeln vägen dit: det är den som avgör om projektet blir av.
 * När grundnivån är nådd är stapeln full och nästa nivå, till exempel belysning, visas som nästa mål.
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
  const goal = targets.goal.grossOre;
  const baseReached = funding.committedOre >= goal;
  const next = targets.all.find((t) => t.grossOre > funding.committedOre) ?? null;
  const fill = Math.min(100, (funding.committedOre / goal) * 100);

  return (
    <div className="flex flex-col gap-3">
      {variant === "full" && (
        <div className="flex flex-col gap-0.5">
          <div className="flex items-baseline justify-between gap-4">
            <span className={cn("tabular text-3xl font-semibold tracking-tight", baseReached && "text-forest-700")}>{formatSek(funding.committedOre)}</span>
            <span className="tabular text-lg font-semibold whitespace-nowrap text-forest-700">
              {baseReached ? "Blir av" : formatPercent(funding.ratioToGoal)}
            </span>
          </div>
          <span className="text-sm text-ink-muted">{baseReached ? `Grundnivån ${formatSek(goal)} är nådd` : `av grundnivån ${formatSek(goal)}`}</span>
        </div>
      )}
      <div
        className={cn("relative w-full overflow-hidden rounded-full bg-sand-200", variant === "full" ? "h-2.5" : "h-1.5")}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={goal}
        aria-valuenow={Math.min(funding.committedOre, goal)}
        aria-label="Andel av grundnivån"
      >
        <div className="h-full rounded-full bg-forest-700 transition-[width] duration-700 ease-out" style={{ width: `${fill}%` }} />
      </div>
      {variant === "full" && (
        <p className="flex items-center gap-1.5 text-xs text-ink-muted">
          {baseReached ? <Check className="size-3.5 text-forest-700" aria-hidden /> : null}
          {baseReached
            ? next
              ? `Nästa mål: ${next.level.name}, ${formatSek(next.grossOre - funding.committedOre)} kvar`
              : "Alla nivåer är nådda"
            : "Allt eller inget"}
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
        Grundnivå: <span className="tabular font-medium text-ink">{formatSek(targets.goal.grossOre)}</span>
        {funding.committedOre > 0 && <> · {funding.ratioToGoal >= 1 ? "nådd" : `${formatPercent(funding.ratioToGoal)} uppnått`}</>}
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
 * Projektsidans finansieringsstapel. Huvudstapeln visar vägen till grundnivån, alltså byggstart, och fylls från föregående
 * belopp till det nya när insamlingen ändras. När grundnivån är nådd visas nästa nivå som ett eget, mindre mål.
 */
export function GoalFundingBar({
  project,
  funding,
  goalLabel = "grundnivån",
  reachedText = "Grundnivån är nådd",
  showFee = false,
}: {
  project: Project;
  funding: FundingSnapshot;
  goalLabel?: string;
  reachedText?: string;
  /** Visa vad Avtrycks avgift blir om insamlingen stänger på nuvarande belopp. */
  showFee?: boolean;
}) {
  const targets = fundingTargets(project);
  const goal = targets.goal.grossOre;
  const shown = useAnimatedOre(funding.committedOre);
  const reached = shown >= goal;
  const next = targets.all.find((t) => t.grossOre > shown) ?? null;
  const prev = [...targets.all].reverse().find((t) => t.grossOre <= shown) ?? null;
  const nextFill = next && prev ? Math.min(100, ((shown - prev.grossOre) / (next.grossOre - prev.grossOre)) * 100) : 0;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="tabular rounded-full bg-forest-50 px-2.5 py-1 font-semibold text-forest-800">
          {reached ? `100 % av vägen till ${goalLabel}` : `${formatPercent(shown / goal)} av vägen till ${goalLabel}`}
        </span>
        <span className="tabular text-ink-muted">
          <span className="font-semibold text-ink">{formatSek(shown)}</span> av {formatSek(goal)}
        </span>
      </div>
      <div className="relative pb-5">
        <div
          className="relative h-3 w-full overflow-hidden rounded-full bg-sand-200"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={goal}
          aria-valuenow={Math.min(funding.committedOre, goal)}
          aria-label={`Andel av vägen till ${goalLabel}`}
        >
          <div className={cn("h-full rounded-full", reached ? "bg-forest-800" : "bg-forest-500")} style={{ width: `${Math.min(100, (shown / goal) * 100)}%` }} />
        </div>
        <span className="absolute right-0 bottom-0 text-[11px] font-semibold whitespace-nowrap text-ink">{goalLabel.charAt(0).toUpperCase() + goalLabel.slice(1)}</span>
      </div>
      {funding.committedOre >= goal && !reached ? (
        // Stapeln fylls fortfarande: håll platsen så att sidan inte hoppar.
        <div className="h-[52px]" aria-hidden />
      ) : reached ? (
        <div className="flex flex-col gap-2 rounded-md bg-forest-50 px-3 py-2 text-sm" role="status">
          <span className="flex items-center gap-1.5 font-semibold text-forest-800">
            <Check className="size-4" aria-hidden /> {reachedText}
          </span>
          {showFee && funding.isOpenForSponsoring && (
            <span className="text-xs text-ink-muted">
              Om insamlingen stänger här blir Avtrycks projektavgift {formatSek(feeIfClosedNow(project, funding.committedOre))}.
            </span>
          )}
          {next && funding.isOpenForSponsoring && (
            <div className="flex flex-col gap-1 border-t border-forest-100 pt-2">
              <span className="flex justify-between gap-3 text-xs">
                <span>
                  Nästa mål: <span className="font-semibold">{next.level.name}</span>
                </span>
                <span className="tabular text-ink-muted">{formatSek(next.grossOre - shown)} kvar</span>
              </span>
              <div className="h-1.5 overflow-hidden rounded-full bg-surface" aria-hidden>
                <div className="h-full rounded-full bg-forest-300" style={{ width: `${nextFill}%` }} />
              </div>
            </div>
          )}
        </div>
      ) : (
        <p className="text-xs text-ink-muted">
          {formatSek(funding.remainingToGoalOre)} kvar till {goalLabel} på {formatSek(goal)}. Allt eller inget.
          {targets.stretch.length > 0 && <> Därefter: {targets.stretch[0].level.name.toLowerCase()}.</>}
        </p>
      )}
    </div>
  );
}
