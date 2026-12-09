"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { RequirePersona } from "@/components/demo/require-persona";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { Stat } from "@/components/ui/stat";
import { useAction } from "@/components/ui/use-action";
import { adminOverview, organizationById } from "@/data/selectors";
import { useDemo } from "@/data/store";
import { useDemoData } from "@/data/use-demo-data";
import { formatSek, formatSekCompact } from "@/domain/money";
import { reviewStatusLabel } from "@/domain/status";
import type { Dataset, Project } from "@/domain/types";
import { formatDate } from "@/lib/format";

export function AdminOverview() {
  return (
    <RequirePersona role="admin" fallback={{ role: "admin" }} title="Administrationen är till för Avtrycks personal">
      <Overview />
    </RequirePersona>
  );
}

function Overview() {
  const { dataset, today } = useDemoData();
  const o = adminOverview(dataset, today);
  return (
    <Container className="flex flex-col gap-10 py-12">
      <div className="flex flex-col gap-2">
        <span className="eyebrow">Administration</span>
        <h1 className="text-3xl tracking-tight">Översikt</h1>
        <p className="text-sm text-ink-muted">Granska ansökningar, följ insamlingar och godkänn slutrapporter. Demodatum {formatDate(today)}.</p>
      </div>

      <div className="grid grid-cols-2 gap-6 rounded-lg border border-line bg-surface p-6 md:grid-cols-5">
        <Stat value={o.toReview.length} label="Att granska" />
        <Stat value={o.openCount} label="Pågående insamlingar" />
        <Stat value={o.inProgressCount} label="Under genomförande" />
        <Stat value={formatSekCompact(o.stats.committedOre)} label="Utfäst totalt" />
        <Stat value={formatSekCompact(o.feeOre)} label="Avgiftsintäkter" hint="5 % av fakturerade belopp" />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2">
        <Panel title="Ansökningar att granska" tour="granskning">
          {o.toReview.length === 0 ? (
            <p className="text-sm text-ink-muted">Inga ansökningar väntar. Bra jobbat.</p>
          ) : (
            <QueueList dataset={dataset} projects={o.toReview.map((s) => s.project)} action="Granska" />
          )}
          {o.awaitingChanges.length > 0 && (
            <div className="flex flex-col gap-3 border-t border-line pt-4">
              <span className="text-xs font-medium text-ink-subtle uppercase">Väntar på komplettering från föreningen</span>
              <QueueList dataset={dataset} projects={o.awaitingChanges.map((s) => s.project)} action="Visa" />
            </div>
          )}
        </Panel>

        <Panel title="Insamlingar i riskzonen">
          <p className="-mt-2 text-sm text-ink-muted">Under målet och mindre än 120 dagar kvar.</p>
          {o.atRisk.length === 0 ? (
            <p className="text-sm text-ink-muted">Inga insamlingar är i riskzonen just nu.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-line">
              {o.atRisk.map(({ project, funding }) => (
                <li key={project.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                  <Link href={`/projekt/${project.slug}`} className="flex min-w-0 flex-col hover:underline">
                    <span className="truncate font-medium">{project.name}</span>
                    <span className="text-xs text-ink-subtle">{organizationById(dataset, project.organizationId)?.name}</span>
                  </Link>
                  <div className="flex shrink-0 flex-col items-end">
                    <span className="tabular">{formatSek(funding.committedOre)}</span>
                    <Badge tone={funding.daysLeft <= 45 ? "critical" : "warning"}>{funding.daysLeft} dagar kvar</Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Slutrapporter att godkänna" className="lg:col-span-2">
          {o.finalReports.length === 0 ? (
            <p className="text-sm text-ink-muted">
              Inga slutrapporter väntar. När en förening skickar in sin slutrapport hamnar den här och publiceras för sponsorerna när den godkänts.
            </p>
          ) : (
            <ul className="flex flex-col divide-y divide-line">
              {o.finalReports.map(({ project }) => (
                <FinalReportRow key={project.id} project={project} dataset={dataset} />
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </Container>
  );
}

function QueueList({ dataset, projects, action }: { dataset: Dataset; projects: Project[]; action: string }) {
  return (
    <ul className="flex flex-col divide-y divide-line">
      {projects.map((p) => (
        <li key={p.id}>
          <Link href={`/admin/granska/${p.slug}`} className="flex items-center justify-between gap-4 py-3 text-sm hover:bg-sand-50">
            <span className="flex min-w-0 flex-col">
              <span className="truncate font-medium">{p.name}</span>
              <span className="text-xs text-ink-subtle">
                {organizationById(dataset, p.organizationId)?.name} · {reviewStatusLabel[p.reviewStatus]} · {formatDate(p.createdAt)}
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-1 font-medium text-forest-700">
              {action} <ArrowRight className="size-4" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function FinalReportRow({ project, dataset }: { project: Project; dataset: Dataset }) {
  const changeStatus = useDemo((s) => s.changeStatus);
  const { handle, node } = useAction();
  return (
    <li className="flex flex-wrap items-center justify-between gap-4 py-3 text-sm">
      <span className="flex min-w-0 flex-col">
        <Link href={`/projekt/${project.slug}`} className="font-medium hover:underline">
          {project.name}
        </Link>
        <span className="text-xs text-ink-subtle">
          {organizationById(dataset, project.organizationId)?.name} · färdigställt {project.completedAt && formatDate(project.completedAt)}
        </span>
      </span>
      <div className="flex flex-col items-end gap-1">
        <Button
          size="sm"
          onClick={() => handle(changeStatus(project.id, "final_report_approved", "admin"), "Slutrapporten är godkänd och publicerad för sponsorerna.")}
        >
          Godkänn och publicera
        </Button>
        {node}
      </div>
    </li>
  );
}
