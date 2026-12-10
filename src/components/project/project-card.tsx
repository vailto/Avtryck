import Link from "next/link";
import { formatSek } from "@/domain/money";
import { fundingStatusLabel } from "@/domain/status";
import type { ProjectSummary } from "@/data/selectors";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";
import { FundingBar } from "./funding-bar";
import { ProjectVisual } from "./project-visual";

export function ProjectCard({
  summary,
  categoryLabel,
  highlight,
  className,
}: {
  summary: ProjectSummary;
  categoryLabel: string;
  highlight?: string;
  className?: string;
}) {
  const { project, organization, funding, sponsorCount } = summary;
  const small = project.smallInitiative;
  const label = highlight ?? (small ? "Mindre initiativ" : undefined);
  const closed = funding.status === "closed_funded" || funding.status === "closed_unfunded";
  return (
    <Link
      href={`/projekt/${project.slug}`}
      className={cn("group flex flex-col overflow-hidden rounded-lg border border-line bg-surface transition-shadow hover:shadow-soft", className)}
    >
      <div className="relative">
        <ProjectVisual image={project.image} categoryId={project.categoryId} className="aspect-[2/1] w-full sm:aspect-[16/10]" />
        {label && <span className="absolute top-3 left-3 rounded-sm bg-surface/95 px-2 py-1 text-xs font-medium text-forest-700">{label}</span>}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4 sm:gap-4 sm:p-5">
        <div className="flex items-center justify-between gap-3 text-xs text-ink-muted">
          <span>
            {project.location.area}, {project.location.municipality}
          </span>
          <Badge tone={project.completedAt || funding.status === "goal_reached" ? "positive" : funding.status === "closed_unfunded" ? "critical" : "neutral"}>
            {project.completedAt ? "Genomfört" : fundingStatusLabel[funding.status]}
          </Badge>
        </div>
        <div className="flex flex-col gap-1.5">
          <h3 className="text-lg leading-snug font-semibold tracking-tight group-hover:text-forest-700">{project.name}</h3>
          {small ? (
            <dl className="flex flex-col gap-1.5 text-sm leading-relaxed">
              <div className="hidden sm:block">
                <dt className="text-xs text-ink-muted">Behövs</dt>
                <dd>{small.need}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">Stödet gör möjligt</dt>
                <dd>{small.enables}</dd>
              </div>
            </dl>
          ) : (
            <p className="hidden text-sm leading-relaxed text-ink-muted sm:line-clamp-2">{project.shortDescription}</p>
          )}
        </div>
        <div className="mt-auto flex flex-col gap-3">
          <FundingBar project={project} funding={funding} variant="compact" />
          <dl className="grid grid-cols-3 gap-2 text-xs text-ink-muted">
            <div>
              <dt>Insamlat</dt>
              <dd className="tabular text-sm font-semibold text-ink">{formatSek(funding.committedOre)}</dd>
            </div>
            <div>
              <dt>Företag</dt>
              <dd className="tabular text-sm font-semibold text-ink">{sponsorCount}</dd>
            </div>
            <div>
              <dt>{closed ? "Kategori" : "Dagar kvar"}</dt>
              <dd className="tabular text-sm font-semibold text-ink">{closed ? categoryLabel : funding.daysLeft}</dd>
            </div>
          </dl>
          <p className="hidden text-xs text-ink-subtle sm:block">{organization?.name}</p>
        </div>
      </div>
    </Link>
  );
}
