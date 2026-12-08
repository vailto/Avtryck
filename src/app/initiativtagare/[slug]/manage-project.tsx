"use client";

import { ArrowUpRight, CheckCircle2, Circle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { RequirePersona } from "@/components/demo/require-persona";
import { Container } from "@/components/layout/container";
import { FundingBar } from "@/components/project/funding-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TierMark } from "@/components/ui/tier-mark";
import { projectBySlug, projectEvents, projectSponsors, projectSummary } from "@/data/selectors";
import { useDemo, type Result } from "@/data/store";
import { useDemoData } from "@/data/use-demo-data";
import { fundingTargets, projectLedger } from "@/domain/funding";
import { currentMetricValues, measurementKindLabel } from "@/domain/impact";
import { formatSek } from "@/domain/money";
import { executionStatusLabel, fundingStatusLabel } from "@/domain/status";
import type { Project } from "@/domain/types";
import { cn } from "@/lib/cn";
import { formatDate, formatNumber } from "@/lib/format";

export function ManageProject({ slug }: { slug: string }) {
  return (
    <RequirePersona role="initiator" fallback={{ role: "initiator", organizationId: "o-kvarnbacken" }} title="Projektportalen är till för initiativtagare">
      <Manage slug={slug} />
    </RequirePersona>
  );
}

function Panel({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("flex flex-col gap-5 rounded-lg border border-line bg-surface p-6", className)}>
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

function Manage({ slug }: { slug: string }) {
  const { dataset, today } = useDemoData();
  const project = projectBySlug(dataset, slug);
  if (!project) return null;
  const { funding, organization } = projectSummary(dataset, project, today);
  const ledger = projectLedger(project.id, dataset.transactions);
  const sponsors = projectSponsors(dataset, project.id);
  const updates = projectEvents(dataset, project.id).filter((e) => e.type === "update").reverse();

  return (
    <div>
      <section className="border-b border-line bg-surface">
        <Container className="flex flex-col gap-4 py-10">
          <Link href="/initiativtagare" className="text-sm text-ink-muted hover:text-ink">
            {organization?.name} · Projektportal
          </Link>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap gap-2">
                <Badge>{fundingStatusLabel[funding.status]}</Badge>
                <Badge tone="forest">{executionStatusLabel[project.executionStatus]}</Badge>
              </div>
              <h1 className="text-3xl font-semibold tracking-tight">{project.name}</h1>
            </div>
            <Link href={`/projekt/${project.slug}`} className="flex items-center gap-1 text-sm font-medium text-forest-700 hover:underline">
              Visa offentlig projektsida <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </Container>
      </section>

      <Container className="grid grid-cols-[minmax(0,1fr)] gap-6 py-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-6">
          <NextStep project={project} />
          <UpdateForm project={project} />
          <Panel title="Publicerade uppdateringar">
            {updates.length === 0 ? (
              <p className="text-sm text-ink-muted">Inga uppdateringar ännu.</p>
            ) : (
              <ol className="flex flex-col divide-y divide-line">
                {updates.map((u) => (
                  <li key={u.id} className="flex flex-col gap-1 py-3 first:pt-0">
                    <span className="text-xs text-ink-subtle">{formatDate(u.at)}</span>
                    <span className="text-sm font-medium">{u.title}</span>
                    {u.body && <p className="text-sm text-ink-muted">{u.body}</p>}
                  </li>
                ))}
              </ol>
            )}
          </Panel>
          <ImpactPanel project={project} />
        </div>

        <aside className="flex flex-col gap-6">
          <Panel title="Finansiering">
            <FundingBar project={project} funding={funding} />
            <dl className="grid grid-cols-[1fr_auto] gap-y-2 border-t border-line pt-4 text-sm">
              <dt className="text-ink-muted">Utfäst av sponsorer</dt>
              <dd className="tabular text-right">{formatSek(ledger.committedOre)}</dd>
              <dt className="text-ink-muted">Avtrycks avgift, 5 %</dt>
              <dd className="tabular text-right">{formatSek(funding.feeOre)}</dd>
              <dt className="font-medium">Netto till projektet</dt>
              <dd className="tabular text-right font-medium">{formatSek(funding.netOre)}</dd>
              <dt className="text-ink-muted">Utbetalt hittills</dt>
              <dd className="tabular text-right">{formatSek(ledger.payoutOre)}</dd>
            </dl>
          </Panel>
          <Panel title={`Sponsorer (${sponsors.length})`}>
            <ul className="flex max-h-80 flex-col divide-y divide-line overflow-y-auto">
              {sponsors.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <TierMark tone={project.tiers.find((t) => t.id === s.tierId)!.tone} name={s.company.name} className="font-normal" />
                  <span className="tabular text-ink-subtle">{formatSek(s.amountOre)}</span>
                </li>
              ))}
            </ul>
          </Panel>
          <Milestones project={project} />
        </aside>
      </Container>
    </div>
  );
}

function useAction() {
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const handle = (res: Result, okText: string) => setMessage(res.ok ? { ok: true, text: okText } : { ok: false, text: res.message });
  const node = message && <p role="status" className={cn("text-sm", message.ok ? "text-forest-700" : "text-critical")}>{message.text}</p>;
  return { handle, node };
}

function NextStep({ project }: { project: Project }) {
  const { dataset, today } = useDemoData();
  const store = useDemo();
  const { handle, node } = useAction();
  const { funding } = projectSummary(dataset, project, today);
  const targets = fundingTargets(project);
  const reported = dataset.measurements.some((m) => m.projectId === project.id);

  let body: React.ReactNode;
  if (funding.isOpenForSponsoring) {
    const minReached = funding.committedOre >= targets.minimum.grossOre;
    body = minReached ? (
      <>
        <p className="text-sm text-ink-muted">
          Miniminivån är nådd. Ni kan avsluta insamlingen nu och börja planera, eller fortsätta samla in mot målet på {formatSek(targets.goal.grossOre)}.
        </p>
        <Button
          className="self-start"
          onClick={() => {
            const r = store.closeFunding(project.id);
            if (r.ok) handle(store.changeStatus(project.id, "planning"), "Insamlingen är avslutad och planeringen har startat. Sponsorerna har fått en uppdatering.");
            else handle(r, "");
          }}
        >
          Avsluta insamlingen och starta planeringen
        </Button>
      </>
    ) : (
      <p className="text-sm text-ink-muted">
        Insamlingen pågår. Det saknas {formatSek(targets.minimum.grossOre - funding.committedOre)} till miniminivån. Avtryck delar projektet med företag i er region.
      </p>
    );
  } else if (project.executionStatus === "planning") {
    body = (
      <>
        <p className="text-sm text-ink-muted">Finansieringen är klar. När tillstånd och entreprenör är på plats startar ni genomförandet.</p>
        <Button className="self-start" onClick={() => handle(store.changeStatus(project.id, "in_progress"), "Genomförandet har startat.")}>
          Starta genomförandet
        </Button>
      </>
    );
  } else if (project.executionStatus === "in_progress" || project.executionStatus === "delayed") {
    body = (
      <>
        <p className="text-sm text-ink-muted">Bocka av milstolparna efterhand. När anläggningen är klar och invigd markerar ni projektet som färdigställt.</p>
        <Button className="self-start" onClick={() => handle(store.changeStatus(project.id, "completed"), "Grattis! Projektet är färdigställt.")}>
          Markera som färdigställt
        </Button>
      </>
    );
  } else if (project.executionStatus === "completed" && reported) {
    body = (
      <>
        <p className="text-sm text-ink-muted">Resultaten är rapporterade. Skicka in slutrapporten så granskar Avtryck den innan den publiceras för sponsorerna.</p>
        <Button className="self-start" onClick={() => handle(store.changeStatus(project.id, "final_report_submitted"), "Slutrapporten är inskickad för granskning.")}>
          Skicka in slutrapporten
        </Button>
      </>
    );
  } else if (project.executionStatus === "completed") {
    body = <p className="text-sm text-ink-muted">Projektet är färdigställt. Rapportera resultaten i formuläret för samhällsnytta.</p>;
  } else if (project.executionStatus === "final_report_submitted") {
    body = <p className="text-sm text-ink-muted">Slutrapporten granskas av Avtryck. Sponsorerna kan redan ladda ner diplom och material.</p>;
  } else {
    body = <p className="text-sm text-ink-muted">{executionStatusLabel[project.executionStatus]}.</p>;
  }

  return (
    <Panel title="Nästa steg" className="border-forest-100 bg-forest-50/50">
      {body}
      {node}
    </Panel>
  );
}

function UpdateForm({ project }: { project: Project }) {
  const publish = useDemo((s) => s.publishUpdate);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const { handle, node } = useAction();
  return (
    <Panel title="Publicera en uppdatering">
      <p className="text-sm text-ink-muted">
        Skriv en gång. Uppdateringen visas på projektsidan, skickas till alla sponsorer och kommer med i slutrapporten.
      </p>
      <form
        className="flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          const res = publish(project.id, title, body);
          handle(res, "Uppdateringen är publicerad och skickad till sponsorerna.");
          if (res.ok) {
            setTitle("");
            setBody("");
          }
        }}
      >
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium">Rubrik</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Till exempel: Markarbetet är klart" className="h-10 rounded-md border border-line-strong px-3" />
        </label>
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium">Text</span>
          <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={3} className="rounded-md border border-line-strong px-3 py-2" placeholder="Berätta vad som hänt och vad som händer härnäst." />
        </label>
        <Button type="submit" variant="secondary" className="self-start">
          Publicera uppdatering
        </Button>
        {node}
      </form>
    </Panel>
  );
}

function Milestones({ project }: { project: Project }) {
  const mark = useDemo((s) => s.markMilestone);
  if (project.milestones.length === 0) return null;
  const canMark = project.executionStatus === "in_progress" || project.executionStatus === "delayed";
  return (
    <Panel title="Milstolpar">
      <ul className="flex flex-col gap-3 text-sm">
        {project.milestones.map((m) => (
          <li key={m.id} className="flex items-center justify-between gap-3">
            <button
              disabled={!canMark || Boolean(m.completedDate)}
              onClick={() => mark(project.id, m.id)}
              className="flex items-center gap-2.5 text-left disabled:cursor-default"
            >
              {m.completedDate ? <CheckCircle2 className="size-4 text-forest-500" /> : <Circle className="size-4 text-line-strong" />}
              <span className={cn(canMark && !m.completedDate && "underline decoration-line-strong underline-offset-4")}>{m.title}</span>
            </button>
            <span className="tabular text-xs text-ink-subtle">{formatDate(m.completedDate ?? m.plannedDate)}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function ImpactPanel({ project }: { project: Project }) {
  const { dataset } = useDemoData();
  const report = useDemo((s) => s.reportImpact);
  const metrics = currentMetricValues(project, dataset.measurements);
  const reportable = project.impactMetrics.filter((m) => m.key !== "lifetime");
  const [values, setValues] = useState<Record<string, string>>({});
  const { handle, node } = useAction();
  const canReport = Boolean(project.completedAt) && !metrics.some((m) => m.kind !== "expected");

  return (
    <Panel title="Samhällsnytta">
      <table className="w-full text-sm">
        <thead className="text-left text-xs text-ink-muted">
          <tr>
            <th className="pb-2 font-medium">Mätpunkt</th>
            <th className="pb-2 text-right font-medium">Förväntat</th>
            <th className="pb-2 text-right font-medium">{canReport ? "Ert resultat" : "Senaste värde"}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {metrics.map(({ metric, value, kind }) => (
            <tr key={metric.id}>
              <td className="py-2.5">
                {metric.label} <span className="text-ink-subtle">({metric.unit})</span>
              </td>
              <td className="tabular py-2.5 text-right text-ink-muted">{formatNumber(metric.expectedValue)}</td>
              <td className="py-2.5 text-right">
                {canReport && metric.key !== "lifetime" ? (
                  <input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    aria-label={`Resultat för ${metric.label}`}
                    value={values[metric.id] ?? String(metric.expectedValue)}
                    onChange={(e) => setValues((v) => ({ ...v, [metric.id]: e.target.value }))}
                    className="tabular h-9 w-28 rounded-md border border-line-strong px-2 text-right"
                  />
                ) : (
                  <span className="tabular">
                    {formatNumber(value)} <span className="text-xs text-ink-subtle">{measurementKindLabel[kind].toLowerCase()}</span>
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {canReport ? (
        <div className="flex flex-col gap-2">
          <Button
            className="self-start"
            onClick={() =>
              handle(
                report(project.id, Object.fromEntries(reportable.map((m) => [m.id, Number(values[m.id] ?? m.expectedValue)]))),
                "Resultaten är rapporterade. Sponsorernas översikter och slutrapporten är uppdaterade.",
              )
            }
          >
            Rapportera resultat
          </Button>
          {node}
        </div>
      ) : (
        <p className="text-xs text-ink-subtle">Resultaten rapporteras när projektet är färdigställt.</p>
      )}
    </Panel>
  );
}
