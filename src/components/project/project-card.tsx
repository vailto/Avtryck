import { formatSek } from "@/domain/money";
import { fundingStatusLabel } from "@/domain/status";
import type { ProjectSummary } from "@/data/selectors";
import { Badge } from "@/components/ui/badge";
import { FundingBar } from "./funding-bar";
import { ProjectVisual } from "./project-visual";

export function ProjectCard({ summary, categoryLabel }: { summary: ProjectSummary; categoryLabel: string }) {
  const { project, organization, funding, sponsorCount } = summary;
  const closed = funding.status === "closed_funded" || funding.status === "closed_unfunded";
  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-line bg-surface transition-shadow hover:shadow-soft">
      <ProjectVisual image={project.image} categoryId={project.categoryId} className="aspect-[16/10] w-full" />
      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex items-center justify-between gap-3 text-xs text-ink-muted">
          <span>
            {project.location.area}, {project.location.municipality}
          </span>
          <Badge tone={funding.status === "goal_reached" || funding.status === "cap_reached" ? "positive" : "neutral"}>
            {fundingStatusLabel[funding.status]}
          </Badge>
        </div>
        <div className="flex flex-col gap-1.5">
          <h3 className="text-lg leading-snug font-semibold tracking-tight">{project.name}</h3>
          <p className="line-clamp-2 text-sm leading-relaxed text-ink-muted">{project.shortDescription}</p>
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
          <p className="text-xs text-ink-subtle">{organization?.name}</p>
        </div>
      </div>
    </article>
  );
}
