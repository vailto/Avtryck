import Link from "next/link";
import type { ProjectResult } from "@/data/selectors";
import { formatPercent, formatSek } from "@/domain/money";
import { cn } from "@/lib/cn";

/**
 * Ett genomfört projekt i företagets översikt: vad projektet som helhet har åstadkommit, och företagets bidrag
 * i kronor och andel av finansieringen. Resultaten fördelas aldrig per sponsor.
 */
export function ProjectResultCard({ result: r, showAmount = true, className }: { result: ProjectResult; showAmount?: boolean; className?: string }) {
  return (
    <div className={cn("flex h-full flex-col gap-3 rounded-lg border border-line bg-surface p-5", className)}>
      <div className="flex flex-col gap-0.5">
        <Link href={`/projekt/${r.project.slug}`} className="font-semibold leading-snug underline-offset-4 hover:underline">
          {r.project.name}
        </Link>
        <span className="text-xs text-ink-muted">
          {r.organizationName} · {r.project.location.municipality}
        </span>
      </div>
      {r.results.length > 0 ? (
        <ul className="flex flex-col gap-1.5">
          {r.results.map((x) => (
            <li key={x.label} className="flex items-baseline gap-2">
              <span className="tabular shrink-0 text-lg font-semibold">{x.value}</span>
              <span className="text-sm text-ink-muted">{x.label.charAt(0).toLowerCase() + x.label.slice(1)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-ink-muted">Resultaten rapporteras efter invigningen.</p>
      )}
      <div className="mt-auto flex flex-col gap-0.5 border-t border-line pt-3 text-xs text-ink-muted">
        {showAmount ? (
          <span>
            <span className="tabular font-medium text-ink">{formatSek(r.amountOre)}</span> från er, {formatPercent(r.share)} av{" "}
            <span className="tabular">{formatSek(r.totalOre)}</span> från {r.partners} företag
          </span>
        ) : (
          <span>
            {r.tierName} · ett av {r.partners} företag
          </span>
        )}
        <span className="text-ink-subtle">Hela projektets resultat · {r.basis.toLowerCase()}</span>
      </div>
    </div>
  );
}
