"use client";

import { ArrowRight } from "lucide-react";
import { Container } from "@/components/layout/container";
import { FundingBar } from "@/components/project/funding-bar";
import { ProjectCard } from "@/components/project/project-card";
import { ButtonLink } from "@/components/ui/button";
import { Stat } from "@/components/ui/stat";
import { TierMark } from "@/components/ui/tier-mark";
import { MAIN_PROJECT_ID } from "@/data/seed/catalog";
import { categoryName, platformStats, projectById, projectSponsors, projectSummary, publishedProjects } from "@/data/selectors";
import { useDemo, useDemoHydration } from "@/data/store";
import { formatSek, formatSekCompact } from "@/domain/money";

const steps = [
  { title: "Ett projekt skapas", body: "En förening beskriver behovet, budgeten och den samhällsnytta projektet ska ge. Avtryck granskar underlaget." },
  { title: "Företag bidrar", body: "Företag väljer projekt i sina områden och en sponsringsnivå med tydliga motprestationer." },
  { title: "Projektet genomförs", body: "Föreningen bygger och rapporterar milstolpar. Sponsorerna följer arbetet i realtid." },
  { title: "Nyttan dokumenteras", body: "Resultaten mäts och skiljs åt: förväntat, rapporterat, uppmätt och verifierat." },
  { title: "Företagen får något att visa", body: "Diplom, plakett, film, SoMe-material och en slutrapport, framtagna ur samma projektdata." },
];

export default function HomePage() {
  const hydrated = useDemoHydration();
  const dataset = useDemo((s) => s.dataset);
  const today = useDemo((s) => s.today);
  const main = projectById(dataset, MAIN_PROJECT_ID)!;
  const mainSummary = projectSummary(dataset, main, today);
  const topSponsors = projectSponsors(dataset, main.id).slice(0, 4);
  const stats = platformStats(dataset, today);
  const open = publishedProjects(dataset)
    .filter((p) => p.id !== MAIN_PROJECT_ID)
    .map((p) => projectSummary(dataset, p, today))
    .filter((s) => s.funding.isOpenForSponsoring)
    .sort((a, b) => b.funding.ratioToGoal - a.funding.ratioToGoal)
    .slice(0, 3);

  return (
    <div className={hydrated ? "" : "opacity-0"}>
      <section className="border-b border-line">
        <Container className="grid gap-12 py-16 md:grid-cols-[1.1fr_1fr] md:py-24">
          <div className="flex flex-col justify-center gap-7">
            <span className="eyebrow">Samhällsinvesteringar för företag</span>
            <h1 className="text-5xl leading-[1.05] font-semibold tracking-tight text-balance md:text-6xl">Gör skillnad. Lämna avtryck.</h1>
            <p className="max-w-lg text-lg leading-relaxed text-ink-muted">
              Upptäck konkreta samhällsprojekt och var med och skapa något som gör skillnad på riktigt.
            </p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/projekt" size="lg">
                Hitta projekt att backa <ArrowRight />
              </ButtonLink>
              <ButtonLink href="#sa-fungerar-det" size="lg" variant="secondary">
                Så fungerar det
              </ButtonLink>
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/material/film.webp"
            alt="Glada barn i västar springer på en fotbollsplan i kvällssol medan ledare applåderar"
            className="aspect-[4/3] w-full rounded-lg object-cover"
          />
        </Container>
      </section>

      <section aria-label="Avtryck i siffror" className="border-b border-line bg-surface">
        <Container className="grid grid-cols-2 gap-8 py-10 md:grid-cols-5">
          <Stat value={formatSekCompact(stats.committedOre)} label="Finansierat via Avtryck" />
          <Stat value={stats.fundedProjects} label="Finansierade projekt" />
          <Stat value={stats.completedProjects} label="Genomförda projekt" />
          <Stat value={stats.backingCompanies} label="Backande företag" />
          <Stat value={stats.municipalities} label="Kommuner" />
        </Container>
      </section>

      <section id="projekt" className="scroll-mt-20">
        <Container className="flex flex-col gap-10 py-20">
          <div className="flex flex-col gap-2">
            <span className="eyebrow">Utvalt projekt</span>
            <h2 className="text-3xl font-semibold tracking-tight">{main.name}</h2>
          </div>
          <article className="grid gap-10 rounded-lg border border-line bg-surface p-6 md:grid-cols-[1fr_1.1fr] md:p-8">
            <div className="flex flex-col gap-5">
              <p className="text-lg leading-relaxed">{main.shortDescription}</p>
              <p className="text-sm leading-relaxed text-ink-muted">{main.problem}</p>
              <p className="text-sm text-ink-muted">
                {mainSummary.organization?.name} · {main.location.area}, {main.location.municipality} · {categoryName(dataset, main.categoryId)}
              </p>
            </div>
            <div className="flex flex-col gap-6">
              <FundingBar project={main} funding={mainSummary.funding} />
              <div className="grid grid-cols-3 gap-4 border-t border-line pt-5">
                <Stat value={mainSummary.sponsorCount} label="Företag" />
                <Stat value={mainSummary.funding.daysLeft} label="Dagar kvar" />
                {mainSummary.funding.remainingToGoalOre > 0 ? (
                  <Stat value={formatSekCompact(mainSummary.funding.remainingToGoalOre)} label="Kvar till grundnivån" />
                ) : (
                  <Stat value="Nådd" label="Grundnivån" />
                )}
              </div>
              <div className="flex flex-col gap-2">
                <span className="text-xs text-ink-muted">Största sponsorer</span>
                <ul className="flex flex-wrap gap-x-5 gap-y-2">
                  {topSponsors.map((s) => (
                    <li key={s.id} className="flex items-center gap-2 text-sm">
                      <TierMark tone={main.tiers.find((t) => t.id === s.tierId)!.tone} name={s.company.name} />
                      <span className="tabular text-ink-subtle">{formatSek(s.amountOre)}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <ButtonLink href={`/projekt/${main.slug}`} size="lg">
                Läs mer och backa projektet <ArrowRight />
              </ButtonLink>
            </div>
          </article>

          <div className="flex items-end justify-between gap-4 pt-6">
            <h2 className="text-2xl font-semibold tracking-tight">Fler projekt som söker partners</h2>
            <ButtonLink href="/projekt" variant="link">
              Alla projekt <ArrowRight />
            </ButtonLink>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {open.map((s) => (
              <ProjectCard key={s.project.id} summary={s} categoryLabel={categoryName(dataset, s.project.categoryId)} />
            ))}
          </div>
        </Container>
      </section>

      <section id="sa-fungerar-det" className="scroll-mt-20 border-y border-line bg-sand-50">
        <Container className="flex flex-col gap-12 py-20">
          <div className="flex max-w-2xl flex-col gap-3">
            <span className="eyebrow">Så fungerar Avtryck</span>
            <h2 className="text-3xl font-semibold tracking-tight">Från idé till ett avtryck som syns</h2>
          </div>
          <ol className="grid gap-8 md:grid-cols-5">
            {steps.map((s, i) => (
              <li key={s.title} className="flex flex-col gap-3 border-t border-line-strong pt-5">
                <span className="tabular text-sm font-semibold text-forest-700">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="font-semibold">{s.title}</h3>
                <p className="text-sm leading-relaxed text-ink-muted">{s.body}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>
    </div>
  );
}
