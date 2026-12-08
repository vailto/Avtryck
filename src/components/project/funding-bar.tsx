import { fundingTargets, type FundingSnapshot } from "@/domain/funding";
import { formatPercent, formatSek, formatSekCompact } from "@/domain/money";
import type { Project } from "@/domain/types";
import { cn } from "@/lib/cn";

/**
 * Finansieringsindikator. Skalan går till projektets tak så att miniminivå,
 * ordinarie mål och extramål syns som markeringar längs stapeln.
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
  const scale = targets.cap.grossOre;
  const pct = (ore: number) => `${Math.min(100, (ore / scale) * 100)}%`;
  const markers = targets.all.filter((t) => t.level.kind !== "max");

  return (
    <div className="flex flex-col gap-3">
      {variant === "full" && (
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <span className="tabular text-3xl font-semibold tracking-tight">{formatSek(funding.committedOre)}</span>
            <span className="ml-2 text-sm whitespace-nowrap text-ink-muted">av {formatSek(targets.goal.grossOre)}</span>
          </div>
          <span className="tabular text-lg font-semibold whitespace-nowrap text-forest-700">{formatPercent(funding.ratioToGoal)}</span>
        </div>
      )}
      <div className="relative">
        <div
          className={cn("relative w-full overflow-hidden rounded-full bg-sand-200", variant === "full" ? "h-2.5" : "h-1.5")}
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={targets.goal.grossOre}
          aria-valuenow={funding.committedOre}
          aria-label="Finansieringsgrad"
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
      {variant === "full" && (
        <div className="flex justify-between gap-4 text-xs text-ink-muted">
          {targets.minimum.level.id !== targets.goal.level.id && (
            <span className="whitespace-nowrap">
              <span className={cn("font-medium", funding.committedOre >= targets.minimum.grossOre ? "text-forest-700" : "text-ink")}>Miniminivå</span>{" "}
              <span className="tabular">{formatSekCompact(targets.minimum.grossOre)}</span>
            </span>
          )}
          <span className="whitespace-nowrap">
            <span className={cn("font-medium", funding.committedOre >= targets.goal.grossOre ? "text-forest-700" : "text-ink")}>Mål</span>{" "}
            <span className="tabular">{formatSekCompact(targets.goal.grossOre)}</span>
          </span>
        </div>
      )}
      {variant === "full" && targets.stretch.length > 0 && (
        <ul className="flex flex-col gap-1.5 border-t border-line pt-3 text-sm">
          {targets.stretch.map((m) => {
            const reached = funding.committedOre >= m.grossOre;
            return (
              <li key={m.level.id} className="flex items-center justify-between gap-4">
                <span className="flex items-center gap-2">
                  <span aria-hidden className={cn("size-1.5 rounded-full", reached ? "bg-forest-700" : "bg-line-strong")} />
                  <span className="text-ink-muted">Extramål:</span> {m.level.name}
                </span>
                <span className={cn("tabular whitespace-nowrap", reached ? "font-medium text-forest-700" : "text-ink-muted")}>
                  {reached ? "Finansierat" : formatSekCompact(m.grossOre)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
