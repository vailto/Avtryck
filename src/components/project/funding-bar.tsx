import { fundingTargets, type FundingSnapshot } from "@/domain/funding";
import { formatPercent, formatSek, formatSekCompact } from "@/domain/money";
import type { Project } from "@/domain/types";
import { cn } from "@/lib/cn";

/**
 * Finansieringsindikator i Kickstarter-stil: stapeln fylls upp till målet och procenten
 * fortsätter över 100 % när fler företag ansluter. Extramål listas under stapeln.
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
  const reached = funding.committedOre >= targets.goal.grossOre;
  const width = `${Math.min(100, funding.ratioToGoal * 100)}%`;

  return (
    <div className="flex flex-col gap-3">
      <div
        className={cn("relative w-full overflow-hidden rounded-full bg-sand-200", variant === "full" ? "h-2.5" : "h-1.5")}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={targets.goal.grossOre}
        aria-valuenow={Math.min(funding.committedOre, targets.goal.grossOre)}
        aria-label="Andel av målet"
      >
        <div className="h-full rounded-full bg-forest-700 transition-[width] duration-700 ease-out" style={{ width }} />
      </div>
      {variant === "full" && (
        <div className="flex flex-col gap-0.5">
          <div className="flex items-baseline justify-between gap-4">
            <span className={cn("tabular text-3xl font-semibold tracking-tight", reached && "text-forest-700")}>{formatSek(funding.committedOre)}</span>
            <span className="tabular text-lg font-semibold whitespace-nowrap text-forest-700">{formatPercent(funding.ratioToGoal)}</span>
          </div>
          <span className="text-sm text-ink-muted">utfäst av målet {formatSek(targets.goal.grossOre)}</span>
        </div>
      )}
      {variant === "full" && targets.stretch.length > 0 && (
        <ul className="flex flex-col gap-1.5 border-t border-line pt-3 text-sm">
          {targets.stretch.map((m) => {
            const done = funding.committedOre >= m.grossOre;
            return (
              <li key={m.level.id} className="flex items-center justify-between gap-4">
                <span className="flex items-center gap-2">
                  <span aria-hidden className={cn("size-1.5 rounded-full", done ? "bg-forest-700" : "bg-line-strong")} />
                  <span className="text-ink-muted">Extramål:</span> {m.level.name}
                </span>
                <span className={cn("tabular whitespace-nowrap", done ? "font-medium text-forest-700" : "text-ink-muted")}>
                  {done ? "Nått" : formatSekCompact(m.grossOre)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
