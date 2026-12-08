"use client";

import Link from "next/link";
import { RequirePersona } from "@/components/demo/require-persona";
import { Container } from "@/components/layout/container";
import { FundingBar } from "@/components/project/funding-bar";
import { Badge } from "@/components/ui/badge";
import { organizationById, projectSummary } from "@/data/selectors";
import { useDemoData } from "@/data/use-demo-data";
import { executionStatusLabel, fundingStatusLabel } from "@/domain/status";

export function InitiatorOverview() {
  return (
    <RequirePersona role="initiator" fallback={{ role: "initiator", organizationId: "o-kvarnbacken" }} title="Projektportalen är till för initiativtagare">
      <Overview />
    </RequirePersona>
  );
}

function Overview() {
  const { dataset, today, persona } = useDemoData();
  if (persona.role !== "initiator") return null;
  const org = organizationById(dataset, persona.organizationId)!;
  const projects = dataset.projects.filter((p) => p.organizationId === org.id).map((p) => projectSummary(dataset, p, today));
  return (
    <Container className="flex flex-col gap-10 py-12">
      <div className="flex flex-col gap-2">
        <span className="eyebrow">Projektportal</span>
        <h1 className="text-3xl font-semibold tracking-tight">{org.name}</h1>
        <p className="text-sm text-ink-muted">{org.description}</p>
      </div>
      <ul className="grid gap-6 md:grid-cols-2">
        {projects.map(({ project, funding }) => (
          <li key={project.id}>
            <Link href={`/initiativtagare/${project.slug}`} className="flex flex-col gap-5 rounded-lg border border-line bg-surface p-6 hover:shadow-soft">
              <div className="flex flex-wrap gap-2">
                <Badge>{fundingStatusLabel[funding.status]}</Badge>
                {project.executionStatus !== "not_started" && <Badge tone="forest">{executionStatusLabel[project.executionStatus]}</Badge>}
              </div>
              <h2 className="text-xl font-semibold tracking-tight">{project.name}</h2>
              <FundingBar project={project} funding={funding} variant="compact" />
              <span className="text-sm font-medium text-forest-700">Hantera projektet →</span>
            </Link>
          </li>
        ))}
      </ul>
    </Container>
  );
}
