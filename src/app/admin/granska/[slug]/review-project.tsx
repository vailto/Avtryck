"use client";

import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { RequirePersona } from "@/components/demo/require-persona";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Panel } from "@/components/ui/panel";
import { TierMark } from "@/components/ui/tier-mark";
import { exampleInitiative } from "@/data/journey";
import { MAIN_PROJECT_ID } from "@/data/seed/catalog";
import { categoryName, organizationById, projectBySlug } from "@/data/selectors";
import { useDemo } from "@/data/store";
import { useDemoData } from "@/data/use-demo-data";
import { reviewChecks, type ReviewDecision } from "@/domain/application";
import { fundingTargets } from "@/domain/funding";
import { formatSek } from "@/domain/money";
import { reviewStatusLabel } from "@/domain/status";
import type { Review } from "@/domain/types";
import { cn } from "@/lib/cn";
import { formatDate, formatNumber } from "@/lib/format";

type CheckValue = Review["checks"][keyof Review["checks"]];

export function ReviewProject({ slug }: { slug: string }) {
  return (
    <RequirePersona role="admin" fallback={{ role: "admin" }} title="Granskning görs av Avtrycks personal">
      <ReviewView slug={slug} />
    </RequirePersona>
  );
}

const choices: { value: NonNullable<CheckValue>; label: string }[] = [
  { value: "ok", label: "Ok" },
  { value: "needs_info", label: "Komplettera" },
  { value: "not_applicable", label: "Ej aktuellt" },
];

const outcomeText: Record<ReviewDecision, string> = {
  approved: "Projektet är godkänt och publicerat. Insamlingen startar i dag.",
  changes_requested: "Föreningen har fått besked om vad som behöver kompletteras.",
  rejected: "Ansökan är avslagen och föreningen har fått besked.",
};

function ReviewView({ slug }: { slug: string }) {
  const { dataset } = useDemoData();
  const decide = useDemo((s) => s.decideReview);
  const project = projectBySlug(dataset, slug);
  const existing = project && dataset.reviews.find((r) => r.projectId === project.id);
  const [checks, setChecks] = useState<Review["checks"]>(existing?.checks ?? {});
  const [comment, setComment] = useState(existing?.comment ?? "");
  const [error, setError] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<ReviewDecision | null>(null);

  if (!project)
    return (
      <Container className="py-20">
        <EmptyState title="Ansökan finns inte" action={<ButtonLink href="/admin">Till översikten</ButtonLink>} />
      </Container>
    );

  const org = organizationById(dataset, project.organizationId);
  const targets = fundingTargets(project);
  const canDecide = project.reviewStatus === "submitted";
  const done = reviewChecks.filter((c) => checks[c.id] === "ok" || checks[c.id] === "not_applicable").length;
  const highlights = project.id === MAIN_PROJECT_ID ? exampleInitiative.reviewHighlights : [];
  const needsInfo = reviewChecks.filter((c) => checks[c.id] === "needs_info").length;

  const submit = (decision: ReviewDecision) => {
    const res = decide(project.id, decision, checks, comment);
    if (res.ok) {
      setOutcome(decision);
      setError(null);
    } else setError(res.message);
  };

  return (
    <div>
      <section className="border-b border-line bg-surface">
        <Container className="flex flex-col gap-4 py-10">
          <Link href="/admin" className="flex items-center gap-1.5 self-start text-sm text-ink-muted hover:text-ink">
            <ArrowLeft className="size-4" /> Administration
          </Link>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-3">
              <Badge
                tone={project.reviewStatus === "approved" ? "positive" : project.reviewStatus === "changes_requested" ? "warning" : "neutral"}
                className="self-start"
              >
                {reviewStatusLabel[project.reviewStatus]}
              </Badge>
              <h1 className="text-3xl tracking-tight">{project.name}</h1>
              <p className="text-sm text-ink-muted">
                {org?.name} · {project.location.area}, {project.location.municipality} · {categoryName(dataset, project.categoryId)} · inskickad{" "}
                {formatDate(project.createdAt)}
              </p>
            </div>
            <Link href={`/projekt/${project.slug}`} className="flex items-center gap-1 text-sm font-medium text-forest-700 hover:underline">
              Förhandsvisa projektsidan <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </Container>
      </section>

      <Container className="grid grid-cols-[minmax(0,1fr)] gap-6 py-10 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div className="flex min-w-0 flex-col gap-6">
          {project.reviewStatus === "approved" && (
            <Panel title="Granskat av Avtryck" tour="granskning" className="border-forest-100">
              <p className="text-sm text-ink-muted">
                Alla {reviewChecks.length} kontroller var godkända innan insamlingen öppnade
                {project.campaignOpensAt ? ` ${formatDate(project.campaignOpensAt)}` : ""}.
                {highlights.length > 0 && " Tre av dem:"}
              </p>
              {highlights.length > 0 && (
                <ul className="grid gap-3 md:grid-cols-3">
                  {highlights.map((h) => (
                    <li key={h.check} className="flex flex-col gap-1.5 rounded-md bg-forest-50 p-4 text-sm">
                      <span className="flex items-start gap-1.5 font-semibold text-forest-800">
                        <Check className="mt-0.5 size-4 shrink-0" aria-hidden /> {h.title}
                      </span>
                      <span className="leading-relaxed text-ink-muted">{h.detail}</span>
                    </li>
                  ))}
                </ul>
              )}
              <details className="text-sm">
                <summary className="cursor-pointer font-medium text-forest-700">Visa alla {reviewChecks.length} kontroller</summary>
                <ul className="mt-3 flex flex-col gap-1.5">
                  {reviewChecks.map((c) => (
                    <li key={c.id} className="flex items-start gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-forest-700" aria-hidden />
                      <span>
                        {c.label}
                        {checks[c.id] === "not_applicable" && <span className="text-ink-subtle"> (ej aktuellt)</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              </details>
            </Panel>
          )}
          <Panel title="Ansökan">
            <dl className="flex flex-col gap-4 text-sm">
              {(
                [
                  ["Kort beskrivning", project.shortDescription],
                  ["Vad ska göras", project.description],
                  ["Behov", project.problem],
                  ["Vem får nytta", project.beneficiaries],
                  ["Projektledare", project.projectLead],
                ] as const
              ).map(([label, text]) => (
                <div key={label} className="flex flex-col gap-1">
                  <dt className="text-xs font-medium text-ink-subtle uppercase">{label}</dt>
                  <dd className="whitespace-pre-line">{text}</dd>
                </div>
              ))}
            </dl>
          </Panel>

          <Panel title="Finansiering och budget">
            <dl className="grid grid-cols-[1fr_auto_auto] gap-x-6 gap-y-2 text-sm">
              <dt className="text-xs text-ink-subtle">Nivå</dt>
              <dd className="text-right text-xs text-ink-subtle">Netto</dd>
              <dd className="text-right text-xs text-ink-subtle">Med avgift</dd>
              {targets.all.map((t) => (
                <div key={t.level.id} className="contents">
                  <dt>{t.level.name}</dt>
                  <dd className="tabular text-right">{formatSek(t.level.netAmountOre)}</dd>
                  <dd className="tabular text-right">{formatSek(t.grossOre)}</dd>
                </div>
              ))}
            </dl>
            <div className="grid gap-6 border-t border-line pt-4 sm:grid-cols-2">
              <ul className="flex flex-col gap-1.5 text-sm">
                <li className="text-xs font-medium text-ink-subtle uppercase">Budget</li>
                {project.budget.map((b) => (
                  <li key={b.id} className="flex justify-between gap-3">
                    <span className="text-ink-muted">{b.label}</span>
                    <span className="tabular">{formatSek(b.amountOre)}</span>
                  </li>
                ))}
              </ul>
              <ul className="flex flex-col gap-1.5 text-sm">
                <li className="text-xs font-medium text-ink-subtle uppercase">Sponsornivåer</li>
                {project.tiers.map((t) => (
                  <li key={t.id} className="flex justify-between gap-3">
                    <TierMark tone={t.tone} name={`${t.name}${t.maxSlots ? ` × ${t.maxSlots}` : ""}`} className="font-normal" />
                    <span className="tabular">{formatSek(t.amountOre)}</span>
                  </li>
                ))}
              </ul>
            </div>
            <p className="text-xs text-ink-subtle">
              Allt eller inget. Om grundnivån inte nås:{" "}
              {project.underfundingPolicy === "refund" ? "ingen faktureras" : "pengarna går tillbaka till företagens samhällsbudget"}.
            </p>
          </Panel>

          <Panel title="Förväntad samhällsnytta">
            <ul className="flex flex-col divide-y divide-line text-sm">
              {project.impactMetrics.map((m) => (
                <li key={m.id} className="flex justify-between gap-3 py-2">
                  <span>{m.label}</span>
                  <span className="tabular">
                    {formatNumber(m.expectedValue)} <span className="text-ink-subtle">{m.unit}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <aside className="flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
          <Panel
            title="Granskning"
            action={
              <span className="tabular text-sm text-ink-muted">
                {done} av {reviewChecks.length} klara
              </span>
            }
          >
            <ul className="flex flex-col divide-y divide-line">
              {reviewChecks.map((c) => (
                <li key={c.id} className="flex flex-col gap-2 py-2.5">
                  <span className="text-sm">{c.label}</span>
                  <div role="radiogroup" aria-label={c.label} className="flex gap-1">
                    {choices.map((ch) => (
                      <button
                        key={ch.value}
                        type="button"
                        role="radio"
                        aria-checked={checks[c.id] === ch.value}
                        disabled={!canDecide}
                        onClick={() => setChecks({ ...checks, [c.id]: ch.value })}
                        className={cn(
                          "rounded-sm border px-2 py-1 text-xs",
                          checks[c.id] === ch.value
                            ? ch.value === "needs_info"
                              ? "border-warning bg-[#f6ecdc] text-warning"
                              : "border-forest-700 bg-forest-50 text-forest-700"
                            : "border-line text-ink-muted hover:bg-sand-50",
                        )}
                      >
                        {ch.label}
                      </button>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
            {canDecide && (
              <button
                type="button"
                className="self-start text-xs text-forest-700 hover:underline"
                onClick={() => setChecks(Object.fromEntries(reviewChecks.map((c) => [c.id, checks[c.id] ?? "ok"])))}
              >
                Markera resterande som ok
              </button>
            )}
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-medium">Kommentar till föreningen</span>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                disabled={!canDecide}
                rows={3}
                className="rounded-md border border-line-strong px-3 py-2"
                placeholder="Krävs vid komplettering och avslag."
              />
            </label>
            {outcome ? (
              <p role="status" className="text-sm text-forest-700">
                {outcomeText[outcome]}
              </p>
            ) : canDecide ? (
              <div className="flex flex-col gap-2">
                <Button onClick={() => submit("approved")} disabled={needsInfo > 0}>
                  Godkänn och publicera
                </Button>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="secondary" onClick={() => submit("changes_requested")}>
                    Begär komplettering
                  </Button>
                  <Button variant="ghost" onClick={() => submit("rejected")}>
                    Avslå
                  </Button>
                </div>
                {error && <p className="text-sm text-critical">{error}</p>}
              </div>
            ) : (
              <p className="text-sm text-ink-muted">
                {project.reviewStatus === "changes_requested" ? "Väntar på komplettering från föreningen." : "Granskningen är avslutad."}
              </p>
            )}
          </Panel>
        </aside>
      </Container>
    </div>
  );
}
