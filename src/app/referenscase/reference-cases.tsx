"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { CaseStats } from "@/components/cases/case-parts";
import { BigStat, CtaBand, Quote, Section } from "@/components/marketing/blocks";
import { ProjectVisual } from "@/components/project/project-visual";
import { ButtonLink } from "@/components/ui/button";
import { featuredCases, FEATURED_CASE_IDS } from "@/data/cases";
import { organizationById, platformStats, publishedProjects } from "@/data/selectors";
import { useDemoData } from "@/data/use-demo-data";
import { formatSekCompact } from "@/domain/money";
import { cn } from "@/lib/cn";
import { formatDate, formatNumber } from "@/lib/format";

export function ReferenceCases() {
  const { hydrated, dataset, today } = useDemoData();
  const cases = featuredCases(dataset);
  const stats = platformStats(dataset, today);
  const others = publishedProjects(dataset)
    .filter((p) => p.completedAt && !FEATURED_CASE_IDS.includes(p.id))
    .sort((a, b) => b.completedAt!.localeCompare(a.completedAt!));

  return (
    <div className={hydrated ? "" : "opacity-0"}>
      <Section
        eyebrow="Referenscase"
        title="Det har redan blivit av."
        intro="Tre projekt från idé till uppföljda resultat. Varje siffra kommer från insamlingen, föreningens rapporter och mätningarna efter invigningen."
        className="pb-12 md:pb-16"
      >
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <BigStat value={stats.completedProjects} label="genomförda projekt" />
          <BigStat value={formatSekCompact(stats.committedOre)} label="till samhällsprojekt" />
          <BigStat value={stats.backingCompanies} label="företag har bidragit" />
          <BigStat value={stats.municipalities} label="kommuner" />
        </div>
      </Section>

      {cases.map((c, i) => {
        const voice = c.voices[0];
        const top = c.promise.filter((r) => r.result !== null).slice(0, 2);
        return (
          <Section key={c.project.id} tone={i % 2 === 0 ? "surface" : "canvas"} className="py-16 md:py-20">
            <div className={cn("grid items-start gap-12 lg:grid-cols-2", i % 2 === 1 && "lg:[&>*:first-child]:order-2")}>
              <div className="flex flex-col gap-6">
                <ProjectVisual image={c.project.image} categoryId={c.project.categoryId} className="aspect-[4/3] w-full rounded-xl" />
                {voice && (
                  <Quote name={voice.name} role={voice.role}>
                    {voice.text}
                  </Quote>
                )}
              </div>
              <div className="flex flex-col gap-8">
                <div className="flex flex-col gap-3">
                  <span className="eyebrow">
                    {c.organization.name} · {c.project.location.municipality} · Invigt {formatDate(c.project.completedAt!)}
                  </span>
                  <h2 className="text-3xl leading-tight text-balance md:text-4xl">{c.headline}</h2>
                  <p className="text-lg leading-relaxed text-ink-muted">{c.project.shortDescription}</p>
                </div>
                <CaseStats story={c} className="border-y border-line py-6 md:grid-cols-2" />
                {top.length > 0 && (
                  <ul className="flex flex-col gap-3">
                    {top.map((r) => (
                      <li key={r.label} className="flex items-baseline justify-between gap-4 text-sm">
                        <span>{r.label}</span>
                        <span className="tabular text-ink-muted">
                          lovat {formatNumber(r.promised)} · <span className="font-semibold text-ink">blev {formatNumber(r.result!)}</span> {r.unit}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="flex flex-col gap-2 text-sm text-ink-muted">
                  <span>
                    {c.mainPartner?.tier}: <span className="font-medium text-ink">{c.mainPartner?.company.name}</span>, tillsammans med {c.sponsors.length - 1}{" "}
                    andra företag
                  </span>
                </div>
                <ButtonLink href={`/projekt/${c.project.slug}#resultat`} className="self-start">
                  Läs hela caset <ArrowRight />
                </ButtonLink>
              </div>
            </div>
          </Section>
        );
      })}

      {others.length > 0 && (
        <Section eyebrow="Fler genomförda projekt" title="Alla har samma uppföljning.">
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {others.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/projekt/${p.slug}#resultat`}
                  className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface hover:shadow-soft"
                >
                  <ProjectVisual image={p.image} categoryId={p.categoryId} className="aspect-[16/9] w-full" />
                  <span className="flex flex-col gap-1 p-5">
                    <span className="text-xs text-ink-muted">
                      {organizationById(dataset, p.organizationId)?.name} · Invigt {formatDate(p.completedAt!)}
                    </span>
                    <span className="font-semibold group-hover:text-forest-700">{p.name}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <CtaBand title="Nästa case kan vara ert." body="Hitta ett projekt i er region och följ det från insamling till invigning. Ni får ekonomirapport, Impact Report och uppföljning i tre år, med resultat ni kan visa upp.">
        <ButtonLink href="/projekt" variant="inverted" size="lg">
          Se projekt som söker partners
        </ButtonLink>
        <ButtonLink href="/for-foreningar" size="lg" className="border border-white/30 bg-transparent hover:bg-white/10">
          Starta ett projekt
        </ButtonLink>
        <ButtonLink href="/for-foretag" size="lg" className="border border-white/30 bg-transparent hover:bg-white/10">
          Vad företagen får
        </ButtonLink>
      </CtaBand>
    </div>
  );
}
