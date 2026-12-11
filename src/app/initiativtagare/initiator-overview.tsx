"use client";

import Link from "next/link";
import { RequirePersona } from "@/components/demo/require-persona";
import { Container } from "@/components/layout/container";
import { FundingBar } from "@/components/project/funding-bar";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useAction } from "@/components/ui/use-action";
import { exampleInitiative } from "@/data/journey";
import { MAIN_ORGANIZATION_ID } from "@/data/seed/catalog";
import { useDemo } from "@/data/store";
import { reviewChecks } from "@/domain/application";
import type { Project, Review } from "@/domain/types";
import { formatDate } from "@/lib/format";
import { organizationById, organizationPath, projectSummary } from "@/data/selectors";
import { useDemoData } from "@/data/use-demo-data";
import { executionStatusLabel, fundingStatusLabel, reviewStatusLabel } from "@/domain/status";

export function InitiatorOverview() {
  return (
    <RequirePersona role="initiator" fallback={{ role: "initiator", organizationId: "o-kvarnbacken" }} title="Projektportalen är till för föreningar">
      <Overview />
    </RequirePersona>
  );
}

function Overview() {
  const { dataset, today, persona } = useDemoData();
  if (persona.role !== "initiator") return null;
  const org = organizationById(dataset, persona.organizationId)!;
  const own = dataset.projects.filter((p) => p.organizationId === org.id);
  const projects = own.filter((p) => p.reviewStatus === "approved").map((p) => projectSummary(dataset, p, today));
  const applications = own.filter((p) => p.reviewStatus !== "approved");
  return (
    <Container className="flex flex-col gap-10 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex max-w-2xl flex-col gap-2">
          <span className="eyebrow">Projektportal</span>
          <h1 className="text-3xl tracking-tight">{org.name}</h1>
          <p className="text-sm text-ink-muted">{org.description}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <ButtonLink href={organizationPath(org.id)} variant="ghost">
            Offentlig profil
          </ButtonLink>
          <ButtonLink href="/initiativtagare/ansok" variant="secondary">
            Sök finansiering
          </ButtonLink>
          <ButtonLink href="/initiativtagare/ide">
            <Plus className="size-4" /> Ny idé
          </ButtonLink>
        </div>
      </div>

      {org.id === MAIN_ORGANIZATION_ID && (
        <section className="flex flex-col gap-4">
          <h2 className="text-lg tracking-tight">Idéer och offerter</h2>
          <Link
            href="/initiativtagare/offerter"
            className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-6 hover:shadow-soft md:max-w-[calc(50%-0.5rem)]"
          >
            <div className="flex flex-wrap gap-2">
              <Badge tone="positive">Budget klar</Badge>
              <Badge>{exampleInitiative.quotes.length} offerter</Badge>
            </div>
            <h3 className="text-xl font-semibold tracking-tight">{exampleInitiative.name}</h3>
            <p className="text-sm text-ink-muted">Från idé till budget: offerter på hela planen och på delar, och föreningens egna poster.</p>
            <span className="text-sm font-medium text-forest-700">Se offerterna och budgeten →</span>
          </Link>
        </section>
      )}

      {applications.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-lg tracking-tight">Ansökningar</h2>
          <ul className="grid gap-4 md:grid-cols-2">
            {applications.map((p) => (
              <ApplicationCard key={p.id} project={p} review={dataset.reviews.find((r) => r.projectId === p.id)} />
            ))}
          </ul>
        </section>
      )}

      <section className="flex flex-col gap-4">
        <h2 className="text-lg tracking-tight">Publicerade projekt</h2>
        {projects.length === 0 ? (
          <EmptyState title="Inga publicerade projekt ännu">När Avtryck har godkänt en ansökan visas projektet här.</EmptyState>
        ) : (
          <ul className="grid gap-6 md:grid-cols-2">
            {projects.map(({ project, funding }) => (
              <li key={project.id}>
                <Link href={`/initiativtagare/${project.slug}`} className="flex flex-col gap-5 rounded-lg border border-line bg-surface p-6 hover:shadow-soft">
                  <div className="flex flex-wrap gap-2">
                    <Badge>{fundingStatusLabel[funding.status]}</Badge>
                    {project.executionStatus !== "not_started" && <Badge tone="forest">{executionStatusLabel[project.executionStatus]}</Badge>}
                  </div>
                  <h3 className="text-xl font-semibold tracking-tight">{project.name}</h3>
                  <FundingBar project={project} funding={funding} variant="compact" />
                  <span className="text-sm font-medium text-forest-700">Hantera projektet →</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Container>
  );
}

const reviewTone = { draft: "neutral", submitted: "neutral", changes_requested: "warning", rejected: "critical", approved: "positive" } as const;

function ApplicationCard({ project, review }: { project: Project; review?: Review }) {
  const resubmit = useDemo((s) => s.resubmitApplication);
  const { handle, node } = useAction();
  const needsInfo = reviewChecks.filter((c) => review?.checks[c.id] === "needs_info");
  return (
    <li className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-6">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={reviewTone[project.reviewStatus]}>{reviewStatusLabel[project.reviewStatus]}</Badge>
        <span className="text-xs text-ink-subtle">Inskickad {formatDate(project.createdAt)}</span>
      </div>
      <h3 className="text-xl font-semibold tracking-tight">{project.name}</h3>
      <p className="text-sm text-ink-muted">{project.shortDescription}</p>
      {project.reviewStatus === "submitted" && <p className="text-sm text-ink-muted">Avtryck granskar ansökan. Ni får besked inom en till två veckor.</p>}
      {(project.reviewStatus === "changes_requested" || project.reviewStatus === "rejected") && review?.comment && (
        <div className="flex flex-col gap-2 rounded-md bg-sand-50 p-4 text-sm">
          <span className="font-medium">Kommentar från Avtryck</span>
          <p className="text-ink-muted">{review.comment}</p>
          {needsInfo.length > 0 && (
            <ul className="list-disc pl-5 text-ink-muted">
              {needsInfo.map((c) => (
                <li key={c.id}>{c.label}</li>
              ))}
            </ul>
          )}
        </div>
      )}
      {project.reviewStatus === "changes_requested" && (
        <Button variant="secondary" className="self-start" onClick={() => handle(resubmit(project.id), "Kompletteringen är inskickad.")}>
          Skicka in kompletteringen
        </Button>
      )}
      {node}
    </li>
  );
}
