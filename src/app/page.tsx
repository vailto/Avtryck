"use client";

import { ArrowRight, ChartColumnIncreasing, HeartHandshake, Leaf, Lightbulb, Users } from "lucide-react";
import Link from "next/link";
import { useFlow } from "@/components/flow/flow-bar";
import { Container } from "@/components/layout/container";
import { BigStat, CtaBand, Quote, Section, ValueColumn } from "@/components/marketing/blocks";
import { FundingBar } from "@/components/project/funding-bar";
import { ProjectCard } from "@/components/project/project-card";
import { ProjectVisual } from "@/components/project/project-visual";
import { ButtonLink } from "@/components/ui/button";
import { TierMark } from "@/components/ui/tier-mark";
import { brand } from "@/brand/brand";
import { offerHeadline, valueAreas } from "@/data/offer";
import { problems } from "@/data/pitch";
import { MAIN_PROJECT_ID } from "@/data/seed/catalog";
import { categoryName, platformStats, projectById, projectSponsors, projectSummary, publishedProjects } from "@/data/selectors";
import { useDemo, useDemoHydration } from "@/data/store";
import { currentMetricValues, measurementKindLabel } from "@/domain/impact";
import { formatSekCompact } from "@/domain/money";
import { cn } from "@/lib/cn";
import { formatMonth, formatNumber } from "@/lib/format";

/** Genomfört projekt som visas som bevis på startsidan. */
const SHOWCASE_ID = "p-utegym-delsjon";

const steps = [
  { title: "Föreningen beskriver projektet", body: "Behov, budget, nivåer och hur nyttan ska mätas. En ansökan räcker." },
  { title: "Avtryck granskar", body: "Elva kontrollpunkter innan projektet får samla in pengar." },
  { title: "Företag väljer projekt och nivå", body: "Pengarna dras först när projektets grundnivå är nådd." },
  { title: "Projektet blir av och nyttan dokumenteras", body: "Företagen syns under bygget och får ekonomirapport, Impact Report och certifikat. Effekten följs upp i tre år." },
];

export default function HomePage() {
  const hydrated = useDemoHydration();
  const dataset = useDemo((s) => s.dataset);
  const today = useDemo((s) => s.today);
  const stats = platformStats(dataset, today);
  const { start: startFlow } = useFlow();

  const main = projectById(dataset, MAIN_PROJECT_ID)!;
  const mainSummary = projectSummary(dataset, main, today);

  const showcase = projectById(dataset, SHOWCASE_ID)!;
  const showcaseSummary = projectSummary(dataset, showcase, today);
  const showcaseResults = currentMetricValues(showcase, dataset.measurements)
    .filter((m) => m.kind !== "expected")
    .slice(0, 3);
  const showcaseSponsors = projectSponsors(dataset, showcase.id).slice(0, 5);

  const open = publishedProjects(dataset)
    .filter((p) => p.id !== MAIN_PROJECT_ID)
    .map((p) => projectSummary(dataset, p, today))
    .filter((s) => s.funding.isOpenForSponsoring)
    .sort((a, b) => b.funding.ratioToGoal - a.funding.ratioToGoal)
    .slice(0, 3);

  return (
    <div className={hydrated ? "" : "opacity-0"}>
      {/* 1. Löftet */}
      <section data-tour="lofte" className="relative isolate overflow-hidden bg-forest-900 text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/foto/startsida.webp"
          alt=""
          className="absolute inset-0 -z-10 size-full object-cover object-[70%_30%] opacity-90"
        />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(14_61_41/0.96)_0%,rgb(14_61_41/0.82)_38%,rgb(14_61_41/0.25)_75%,rgb(14_61_41/0.1)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-forest-900/90 to-transparent" />
        <Container className="flex flex-col gap-14 pt-12 pb-10 md:pt-24">
          <div className="grid items-end gap-10 md:grid-cols-[1.15fr_0.85fr]">
            <div className="flex flex-col gap-7">
              <span className="text-xs font-semibold tracking-[0.08em] text-forest-300 uppercase">Marknadsplatsen för lokala samhällsprojekt</span>
              <h1 className="text-[2.75rem] leading-[1.02] text-balance sm:text-5xl md:text-[4.25rem]">{brand.tagline}</h1>
              <p className="max-w-xl leading-relaxed text-white/85 sm:text-lg md:text-xl">
                Runt om i Sverige finns människor med idéer för sitt område. Avtryck hjälper dem att planera projekten, hitta företag som vill bidra och visa
                vad som förändras när idéerna blir verklighet.
              </p>
              <p className="hidden max-w-xl text-sm leading-relaxed text-white/70 sm:block">
                En privatperson, en förening eller ett företag kan ta initiativet. Backa är exemplet vi följer i demon.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <ButtonLink href="/projekt" size="lg" variant="accent">
                  <HeartHandshake /> Jag vill stötta ett projekt
                </ButtonLink>
                <ButtonLink href="/for-foreningar" size="lg" variant="inverted">
                  <Lightbulb /> Jag vill starta ett projekt
                </ButtonLink>
              </div>
              <button
                type="button"
                onClick={() => startFlow()}
                className="group flex items-center gap-2 self-start text-sm font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white sm:text-base"
              >
                Följ grusplanen i Backa, från idé till rapporter
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </button>
            </div>
            <Link
              href={`/projekt/${main.slug}`}
              className="flex flex-col overflow-hidden rounded-xl bg-surface text-ink shadow-[0_20px_50px_rgb(0_0_0/0.3)] transition-transform hover:-translate-y-0.5 md:ml-auto md:w-[22rem]"
            >
              <div className="relative h-36">
                <ProjectVisual image={main.image} categoryId={main.categoryId} className="size-full" />
                <span className="absolute top-3 left-3 rounded-full bg-leaf px-2.5 py-1 text-xs font-semibold text-white">Insamling pågår</span>
              </div>
              <div className="flex flex-col gap-3 p-5">
                <span className="text-lg leading-snug font-bold">{main.name}</span>
                <FundingBar project={main} funding={mainSummary.funding} variant="compact" />
                <span className="flex items-center justify-between text-xs text-ink-muted">
                  <span>{mainSummary.sponsorCount} företag har backat</span>
                  <ArrowRight className="size-4 text-forest-800" aria-hidden />
                </span>
              </div>
            </Link>
          </div>
          <ul className="hidden gap-6 border-t border-white/15 pt-8 sm:grid sm:grid-cols-3">
            {[
              { icon: <Leaf aria-hidden />, title: "Stärker lokalsamhällen", text: "Konkreta projekt med mätbar nytta" },
              { icon: <Users aria-hidden />, title: "Enkelt för föreningar", text: "Finansiering, stöd och synlighet" },
              { icon: <ChartColumnIncreasing aria-hidden />, title: "Stort värde för företag", text: "Samhällsnytta, varumärke och engagemang" },
            ].map((f) => (
              <li key={f.title} className="flex items-center gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-forest-300 [&_svg]:size-5">{f.icon}</span>
                <span className="flex flex-col">
                  <span className="font-semibold">{f.title}</span>
                  <span className="text-sm text-white/70">{f.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* 2. Problemet */}
      <Section
        tour="varfor"
        eyebrow="Varför Avtryck finns"
        title="Goda idéer finns. Finansieringen är den svåra delen."
        intro="Båda sidor vill samma sak, men varje sponsringssamarbete byggs från grunden. Det kostar tid för föreningen och ger för lite tillbaka till företaget."
      >
        <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-2">
          {[problems.initiator, problems.company].map((side) => (
            <div key={side.title} className="flex flex-col gap-4 bg-surface p-6 sm:gap-5 sm:p-8 md:p-10">
              <h3 className="font-display font-bold text-2xl">{side.title}</h3>
              <ul className="flex flex-col gap-4">
                {side.points.map((p, i) => (
                  <li key={p} className={cn("gap-3 leading-relaxed text-ink-muted", i < 2 ? "flex" : "hidden sm:flex")}>
                    <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-ink-subtle" aria-hidden />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      {/* 3. Så fungerar det */}
      <Section id="sa-fungerar-det" tone="sand" eyebrow="Så fungerar det" title="En ansökan blir finansiering, genomförande och ett avtryck som syns.">
        <ol className="grid gap-6 sm:gap-10 md:grid-cols-4 md:gap-8">
          {steps.map((s, i) => (
            <li key={s.title} className="flex items-baseline gap-4 sm:flex-col sm:items-start sm:gap-3">
              <span className="display-number w-6 shrink-0 text-3xl font-medium text-forest-700 sm:w-auto sm:text-5xl">{i + 1}</span>
              <span className="flex flex-col gap-3">
                <h3 className="text-lg font-semibold">{s.title}</h3>
                <p className="hidden leading-relaxed text-ink-muted sm:block">{s.body}</p>
              </span>
            </li>
          ))}
        </ol>
      </Section>

      {/* 4. Värdet för båda sidor */}
      <Section eyebrow="Värdet" title="Två kunder. Samma mål: fler projekt som blir av.">
        <div className="grid gap-6 lg:grid-cols-2">
          <ValueColumn
            eyebrow="För föreningar"
            title="Er externa sponsringsavdelning"
            lead="Ni beskriver projektet en gång. Avtryck sköter resten av vägen till finansiering och återrapportering."
            points={[
              "Ett professionellt erbjudande med tydliga sponsringsnivåer",
              "Tillgång till fler företag än ert eget nätverk",
              "Uppdateringar, diplom och slutrapport skapas åt er",
              "Inga startkostnader",
            ]}
            action={
              <ButtonLink href="/for-foreningar" variant="secondary">
                Så fungerar det för föreningar <ArrowRight />
              </ButtonLink>
            }
          />
          <ValueColumn
            dark
            eyebrow="För företag"
            title={offerHeadline}
            lead="Ett konkret projekt nära er, och ett färdigt paket i fyra delar:"
            points={valueAreas.map((v) => `${v.title}: ${v.short.charAt(0).toLowerCase()}${v.short.slice(1)}`)}
            action={
              <ButtonLink href="/for-foretag" variant="inverted">
                Se vad företagen får <ArrowRight />
              </ButtonLink>
            }
          />
        </div>
      </Section>

      {/* 5. Bevis: ett genomfört projekt */}
      <Section tone="surface" eyebrow="Genomfört" title={`${showcase.name}: från idé till en plats som används varje dag.`}>
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr]">
          <div className="flex flex-col gap-6">
            <ProjectVisual image={showcase.image} categoryId={showcase.categoryId} className="aspect-[16/10] w-full rounded-xl" />
            <p className="text-sm text-ink-muted">
              {showcaseSummary.organization?.name} · {showcase.location.area}, {showcase.location.municipality}
              {showcase.completedAt && <> · Invigd {formatMonth(showcase.completedAt)}</>}
            </p>
          </div>
          <div className="flex flex-col gap-10">
            <Quote className="hidden sm:flex" name={showcaseSummary.organization?.contactName ?? "Föreningen"} role={showcaseSummary.organization?.name ?? ""}>
              Vi hade drivit frågan i flera år. Genom Avtryck fick vi med oss företagen på några månader, och kunde lägga tiden på bygget i stället för på att
              jaga sponsorer.
            </Quote>
            <div className="grid grid-cols-3 gap-6">
              {showcaseResults.map((r) => (
                <div key={r.metric.id} className="flex flex-col gap-1">
                  <span className="display-number text-3xl font-medium">
                    {formatNumber(r.value)} <span className="text-lg text-ink-muted">{r.metric.unit}</span>
                  </span>
                  <span className="text-sm text-ink-muted">{r.metric.label}</span>
                  <span className="text-xs text-ink-subtle">{measurementKindLabel[r.kind]}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-3 border-t border-line pt-6">
              <span className="text-xs text-ink-muted">Möjliggjort av bland andra</span>
              <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
                {showcaseSponsors.map((s) => (
                  <li key={s.id}>
                    <TierMark tone={showcase.tiers.find((t) => t.id === s.tierId)!.tone} name={s.company.name} />
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href={`/projekt/${showcase.slug}#resultat`} variant="secondary">
                Läs hela berättelsen <ArrowRight />
              </ButtonLink>
              <ButtonLink href="/referenscase" variant="ghost">
                Fler referenscase <ArrowRight />
              </ButtonLink>
            </div>
          </div>
        </div>
        {/* På mobil en rad att svepa i, i stället för tre stora bilder under varandra. */}
        <div className="-mx-5 flex snap-x scroll-px-5 gap-4 overflow-x-auto px-5 sm:mx-0 sm:grid sm:overflow-visible sm:px-0 md:grid-cols-3">
          {[
            { src: "/images/material/plakett.webp", alt: "Plakett vid en färdig fotbollsplan med partnernas namn", label: "Plakett på plats", href: "/for-foretag" },
            { src: "/images/material/some.webp", alt: "LinkedIn-inlägg, affisch och tackkort för ett projekt", label: "Inlägg där företagen taggas", href: "/for-foretag" },
            {
              src: "/images/rapporter/impactrapport-preview.webp",
              alt: "Sidor ur Avtryck Impact Report med hållbarhetsmål och certifikat",
              label: "Impact Report och ekonomirapport",
              href: "/for-foretag#rapporter",
            },
          ].map((m) => (
            <Link key={m.src} href={m.href} className="group flex w-[72%] shrink-0 snap-start flex-col gap-3 sm:w-auto">
              <span className="overflow-hidden rounded-lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={m.src}
                  alt={m.alt}
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
              </span>
              <span className="text-sm font-medium">{m.label}</span>
            </Link>
          ))}
        </div>
        <p className="text-xs text-ink-subtle">Exempelbilder på material. Citatet och alla namn är fiktiva.</p>
      </Section>

      {/* 6. Avtryck i siffror */}
      <Section tone="dark" eyebrow="Avtryck i siffror" title="Så ser det ut i demon.">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <BigStat dark value={formatSekCompact(stats.committedOre)} label="Utlovat via Avtryck" />
          <BigStat dark value={stats.completedProjects} label="Genomförda projekt" />
          <BigStat dark value={stats.backingCompanies} label="Backande företag" />
          <BigStat dark value={stats.municipalities} label="Kommuner" />
        </div>
        <p className="text-sm text-white/60">Räknat ur demons påhittade projekt, inte verklig försäljning.</p>
      </Section>

      {/* 7. Pågående projekt */}
      <Section
        eyebrow="Söker partners just nu"
        title="Projekt som väntar på att bli av."
        intro="Alla projekt är granskade av Avtryck och har en tydlig budget, en ansvarig förening och mätbar nytta."
      >
        <div className="grid gap-6 md:grid-cols-3">
          {open.map((s, i) => (
            <ProjectCard key={s.project.id} className={i > 1 ? "hidden md:flex" : undefined} summary={s} categoryLabel={categoryName(dataset, s.project.categoryId)} />
          ))}
        </div>
        <ButtonLink href="/projekt" variant="secondary" className="self-start">
          Alla projekt <ArrowRight />
        </ButtonLink>
      </Section>

      {/* 8. Uppmaning */}
      <CtaBand title="Vilket avtryck vill ni lämna?" body="Hitta ett projekt att backa, eller berätta om ert eget. Vi hjälper er hela vägen.">
        <ButtonLink href="/projekt" variant="inverted" size="lg">
          Hitta projekt att backa
        </ButtonLink>
        <ButtonLink href="/for-foreningar" size="lg" className="border border-white/30 bg-transparent hover:bg-white/10">
          Sök finansiering
        </ButtonLink>
      </CtaBand>
    </div>
  );
}
