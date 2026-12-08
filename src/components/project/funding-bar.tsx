import { Check } from "lucide-react";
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
