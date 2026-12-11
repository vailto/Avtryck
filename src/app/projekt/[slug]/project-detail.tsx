"use client";

import { ArrowLeft, Check, CheckCircle2, MapPin, Share2, ShieldCheck, Sprout, Tag, Users } from "lucide-react";
import Link from "next/link";
import { MobileMore } from "@/components/ui/mobile-more";
import { useState } from "react";
import { CaseStats, CaseTimeline, FundingCurve, PromiseTable, Voices } from "@/components/cases/case-parts";
import { Container } from "@/components/layout/container";
import { FundingBar, FundingLevels, GoalFundingBar } from "@/components/project/funding-bar";
import { ProjectVisual, VisionBadge } from "@/components/project/project-visual";
import { SponsorDialog } from "@/components/sponsor/sponsor-dialog";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Stat } from "@/components/ui/stat";
import { TierMark } from "@/components/ui/tier-mark";
import { FollowUpPanel } from "@/components/project/follow-up";
import { backaFollowUp } from "@/data/journey";
import { BeforeAfter } from "@/components/project/before-after";
import { NordvikDealCard } from "@/components/project/nordvik-deal";
import { ArticleSeries } from "@/components/project/article-series";
import { StageControl } from "@/components/flow/stage-control";
import { tourStageOf } from "@/data/store";
import { MAIN_COMPANY_ID, MAIN_PROJECT_ID } from "@/data/seed/catalog";
import { categoryName, companyPath, nordvikDeal, organizationPath, projectBySlug, projectEvents, projectSponsors, projectSummary } from "@/data/selectors";
import { useDemoData } from "@/data/use-demo-data";
import { caseStory } from "@/data/cases";
import { basePackageLine, deliverablesFor, deliverableTitle, valueAreas } from "@/data/offer";
import { budgetBreakdown, tierUsage } from "@/domain/funding";
import { currentMetricValues, measurementKindLabel } from "@/domain/impact";
import { formatSek, formatSekCompact } from "@/domain/money";
import { executionStatusLabel, fundingStatusLabel } from "@/domain/status";
import type { Project, SponsorshipTier } from "@/domain/types";
import { formatDate, formatNumber } from "@/lib/format";
import { cn } from "@/lib/cn";

function Block({ id, title, children, className }: { id?: string; title: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={cn("flex scroll-mt-32 flex-col gap-5 border-t border-line pt-8", className)}>
      <h2 className="text-xl tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

export function ProjectDetail({ slug }: { slug: string }) {
  const { hydrated, dataset, today, persona } = useDemoData();
  const [selectedTier, setSelectedTier] = useState<SponsorshipTier | null>(null);
  const [showAllSponsors, setShowAllSponsors] = useState(false);

  const project = projectBySlug(dataset, slug);
  const isOwner = project && persona.role === "initiator" && persona.organizationId === project.organizationId;
  const preview = project && project.reviewStatus !== "approved";
  if (!project || (preview && persona.role !== "admin" && !isOwner)) {
    if (!hydrated) return <div className="min-h-screen" />;
    return (
      <Container className="py-20">
        <EmptyState title="Projektet finns inte" action={<ButtonLink href="/projekt">Se alla projekt</ButtonLink>}>
          Projektet kan vara under granskning, eller så har demon återställts.
        </EmptyState>
      </Container>
    );
  }

  const { organization, funding, sponsorCount } = projectSummary(dataset, project, today);
  const sponsors = projectSponsors(dataset, project.id);
  const usage = tierUsage(project, dataset.sponsorships, dataset.transactions);
  const budget = budgetBreakdown(project);
  const metrics = currentMetricValues(project, dataset.measurements);
  const events = projectEvents(dataset, project.id).slice().reverse();
  const completed = Boolean(project.completedAt);
  const story = completed ? caseStory(dataset, project.id) : null;
  const isMain = project.id === MAIN_PROJECT_ID;
  const followUp = isMain ? backaFollowUp : null;
  const stage = tourStageOf(dataset);
  const tierOf = (id: string) => project.tiers.find((t) => t.id === id)!;
  const ownSponsorship = persona.role === "company" ? sponsors.find((s) => s.companyId === persona.companyId) : undefined;
  // Affären visas för Nordvik så länge insamlingen pågår, eftersom det är där bidraget gör att planen blir av.
  const deal = project.id === MAIN_PROJECT_ID && ownSponsorship?.companyId === MAIN_COMPANY_ID && funding.isOpenForSponsoring ? nordvikDeal(dataset, today) : null;

  return (
    <div className={hydrated ? "" : "opacity-0"}>
      <Container className="flex flex-col gap-8 pt-8">
        <Link href="/projekt" className="flex items-center gap-1.5 self-start text-sm text-ink-muted hover:text-ink">
          <ArrowLeft className="size-4" /> Alla projekt
        </Link>
        {isMain && <StageControl />}
        {preview && (
          <p className="rounded-md border border-dashed border-line-strong bg-sand-50 px-4 py-3 text-sm text-ink-muted">
            Förhandsvisning. Projektet är inte publicerat och syns inte för företagen förrän Avtryck har godkänt det.
          </p>
        )}
        <header className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start">
          {project.beforeAfter ? (
            <BeforeAfter pair={project.beforeAfter} initial={project.completedAt ? "after" : "before"} />
          ) : (
            <Gallery project={project} />
          )}
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center gap-2">
              {!preview && (
                <Badge tone="forest">
                  <ShieldCheck className="size-3.5" aria-hidden /> Granskat av Avtryck
                </Badge>
              )}
              <Badge tone={completed || funding.status === "goal_reached" ? "positive" : funding.status === "closed_unfunded" ? "critical" : "neutral"}>
                {completed ? "Genomfört" : fundingStatusLabel[funding.status]}
              </Badge>
              {project.executionStatus !== "not_started" && !completed && <Badge tone="outline">{executionStatusLabel[project.executionStatus]}</Badge>}
            </div>
            <h1 className="text-4xl leading-tight text-balance md:text-[2.75rem]">{project.name}</h1>
            <p className="text-lg leading-relaxed text-ink-muted">{project.shortDescription}</p>
            <ul className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
              <Fact icon={<MapPin aria-hidden />}>
                {project.location.area}, {project.location.municipality}
              </Fact>
              {organization && (
                <Fact icon={<Users aria-hidden />}>
                  <Link href={organizationPath(organization.id)} className="underline-offset-4 hover:underline">
                    {organization.name}
                  </Link>
                </Fact>
              )}
              <Fact icon={<Tag aria-hidden />}>{categoryName(dataset, project.categoryId)}</Fact>
              {metrics[0] && (
                <Fact icon={<Sprout aria-hidden />}>
                  {formatNumber(metrics[0].value)} {metrics[0].metric.unit} {metrics[0].kind === "expected" ? "väntas" : ""}
                </Fact>
              )}
            </ul>
            <div data-tour="finansiering" className="rounded-lg border border-line bg-surface p-5">
              {project.beforeAfter ? (
                <GoalFundingBar
                  project={project}
                  funding={funding}
                  goalLabel="byggstart"
                  reachedText={completed ? "Planen är byggd" : "Nu kan planen byggas"}
                />
              ) : (
                <GoalFundingBar project={project} funding={funding} />
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {funding.isOpenForSponsoring && !ownSponsorship && (
                <ButtonLink href="#nivaer" size="lg">
                  Stöd projektet
                </ButtonLink>
              )}
              <ShareButton />
            </div>
          </div>
        </header>
        {deal && <NordvikDealCard deal={deal} />}
        <nav aria-label="Avsnitt" className="sticky top-16 z-20 -mx-4 overflow-x-auto border-b border-line bg-canvas/95 px-4 backdrop-blur">
          <ul className="flex gap-6 text-sm whitespace-nowrap">
            {[
              ["#om", "Om projektet"],
              [story ? "#resultat" : "#samhallsnytta", "Samhällsnytta"],
              ["#finansieringsnivaer", "Finansiering"],
              ["#sponsorer", "Sponsorer"],
              [story ? "#berattelsen" : "#uppdateringar", "Uppdateringar"],
            ].map(([href, label]) => (
              <li key={href}>
                <a href={href} className="block border-b-2 border-transparent py-3 font-medium text-ink-muted hover:border-forest-800 hover:text-ink">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Container>

      <Container className="grid grid-cols-[minmax(0,1fr)] gap-12 py-10 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-10">
          {story && (
            <>
              <section className="flex flex-col gap-6 rounded-lg bg-forest-900 p-6 text-white sm:p-8 md:p-10">
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-medium tracking-[0.18em] text-forest-300 uppercase">
                    Referenscase · Genomfört {formatDate(project.completedAt!)}
                  </span>
                  <h2 className="max-w-2xl text-3xl leading-tight text-balance">{story.headline}</h2>
                </div>
                <CaseStats story={story} compact className="border-t border-white/15 pt-6 [&_dt]:text-white/70" />
              </section>
              {followUp && (
                <Block id="uppfoljning" title="Vad det blev">
                  <FollowUpPanel followUp={followUp} stage="after" organization={organization?.name ?? ""} />
                </Block>
              )}
              <Block id="resultat" title="Resultat mot löfte">
                <p className="hidden text-sm text-ink-muted sm:block">
                  Det {story.organization.name} lovade i ansökan, jämfört med det som rapporterats och mätts efter invigningen.
                </p>
                <PromiseTable story={story} />
              </Block>
              <Block id="insamlingen" title="Insamlingen">
                <FundingCurve story={story} />
              </Block>
              <Block id="berattelsen" title="Från idé till invigning">
                <MobileMore label="Visa hela tidslinjen">
                  <CaseTimeline story={story} />
                </MobileMore>
              </Block>
              {story.voices.length > 0 && (
                <Block id="roster" title="Röster om projektet">
                  <MobileMore label="Läs vad de säger">
                    <Voices story={story} />
                  </MobileMore>
                </Block>
              )}
            </>
          )}
          {isMain && stage !== "start" && (
            <Block id="artiklar" title="Artikelserien">
              <ArticleSeries stage={stage} sponsor={persona.role === "company" && persona.companyId === MAIN_COMPANY_ID ? "Nordvik" : undefined} />
            </Block>
          )}
          <section id="om" className={cn("flex scroll-mt-32 flex-col gap-4", story && "border-t border-line pt-8")}>
            {story && <h2 className="text-xl tracking-tight">Om projektet</h2>}
                        <p className="leading-relaxed text-ink-muted">{project.description}</p>
            <MobileMore label="Behovet och vilka som gynnas">
            <div className="grid gap-6 pt-2 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <h3 className="eyebrow">Behovet</h3>
                <p className="text-sm leading-relaxed">{project.problem}</p>
              </div>
              <div className="flex flex-col gap-2">
                <h3 className="eyebrow">Vilka som gynnas</h3>
                <p className="text-sm leading-relaxed">{project.beneficiaries}</p>
              </div>
            </div>
            </MobileMore>
          </section>

          <Block id="finansieringsnivaer" title="Vad pengarna räcker till">
            <FundingLevels project={project} funding={funding} />
            {project.surplusPlan && (
              <p className="text-sm text-ink-muted">
                <span className="font-medium text-ink">Över högsta nivån.</span> {project.surplusPlan}
              </p>
            )}
          </Block>

          {!story && (
            <Block id="samhallsnytta" title="Förväntad samhällsnytta">
              {followUp && <FollowUpPanel followUp={followUp} stage="before" organization={organization?.name ?? ""} />}
              <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2">
                {metrics.map((m) => (
                  <div key={m.metric.id} className="flex flex-col gap-1 bg-surface p-5 sm:[&:last-child:nth-child(odd)]:col-span-2">
                    <span className="tabular text-2xl font-semibold tracking-tight">
                      {formatNumber(m.value)} <span className="text-base font-normal text-ink-muted">{m.metric.unit}</span>
                    </span>
                    <span className="text-sm text-ink-muted">{m.metric.label}</span>
                    <span className="text-xs text-ink-subtle">{measurementKindLabel[m.kind]}</span>
                  </div>
                ))}
              </div>
              <p className="hidden text-xs leading-relaxed text-ink-subtle sm:block">
                Förväntade värden kommer från projektansökan. Rapporterade värden lämnas av föreningen, uppmätta värden bygger på räkning eller mätning.
                Resultaten gäller projektet som helhet, som alla partners finansierar tillsammans.
              </p>
            </Block>
          )}

          {!completed && (
            <Block id="nivaer" title="Sponsringsnivåer">
              <ul className="flex flex-col divide-y divide-line rounded-lg border border-line bg-surface">
                {usage.map(({ tier, remaining, isFull }) => {
                  const disabled = !funding.isOpenForSponsoring || isFull || Boolean(ownSponsorship);
                  return (
                    <li key={tier.id} data-tour={tier.tone === "main" ? "main-partner" : undefined} className="grid gap-4 p-5 sm:grid-cols-[1fr_auto] sm:items-center">
                      <div className="flex flex-col gap-2">
                        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                          <TierMark tone={tier.tone} name={tier.name} className="text-base" />
                          <span className="tabular font-semibold">{formatSek(tier.amountOre)}</span>
                          <span className="text-xs text-ink-subtle">
                            {remaining === null ? "Obegränsat antal platser" : isFull ? "Alla platser tagna" : `${remaining} av ${tier.maxSlots} platser kvar`}
                          </span>
                        </div>
                        <p className="text-sm text-ink-muted">{tier.benefits.join(" · ")}</p>
                        <TierContents tone={tier.tone} terms={project.placeTerms} />
                      </div>
                      <Button variant={tier.tone === "main" ? "primary" : "secondary"} disabled={disabled} onClick={() => setSelectedTier(tier)}>
                        {isFull ? "Fullt" : "Välj nivå"}
                      </Button>
                    </li>
                  );
                })}
              </ul>
              <p className="text-sm text-ink-muted">
                {basePackageLine}{" "}
                <Link href="/for-foretag#nivaer" className="text-forest-700 underline-offset-4 hover:underline">
                  Jämför nivåerna
                </Link>
              </p>
              {ownSponsorship && <p className="text-sm text-forest-700">Ni backar redan projektet som {tierOf(ownSponsorship.tierId).name}.</p>}
            </Block>
          )}

          <Block title="Budget för grundnivån">
            <MobileMore label="Visa budgeten">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-line">
                {project.budget.map((b) => (
                  <tr key={b.id}>
                    <td className="py-2.5">{b.label}</td>
                    <td className="tabular py-2.5 text-right">{formatSek(b.amountOre)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t-2 border-line-strong">
                <tr>
                  <td className="pt-3 font-semibold">Summa</td>
                  <td className="tabular pt-3 text-right font-semibold">{formatSek(budget.netBudgetOre)}</td>
                </tr>
              </tfoot>
            </table>
            <p className="mt-3 text-xs leading-relaxed text-ink-subtle">
              Grundnivån, {formatSek(budget.goalGrossOre)}, inkluderar även granskning, spridning och rapporter.
            </p>
            </MobileMore>
          </Block>

          {!story && (
            <Block title="Tidsplan">
              {project.milestones.length > 0 ? (
                <ol className="flex flex-col gap-3 text-sm">
                  {project.milestones.map((m) => (
                    <li key={m.id} className="flex items-center justify-between gap-4">
                      <span className="flex items-center gap-2.5">
                        <CheckCircle2 className={cn("size-4", m.completedDate ? "text-forest-500" : "text-line-strong")} aria-hidden />
                        {m.title}
                      </span>
                      <span className="tabular text-ink-muted">{formatDate(m.completedDate ?? m.plannedDate)}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-sm text-ink-muted">
                  Insamlingen pågår {formatDate(project.campaignOpensAt)} till {formatDate(project.campaignClosesAt)}. Byggstart planeras när målet är nått och
                  insamlingen avslutad.
                </p>
              )}
            </Block>
          )}

          {!story && (
            <Block id="uppdateringar" title="Uppdateringar och tidslinje">
              <ol className="relative flex flex-col gap-6 border-l border-line pl-6">
                {events.slice(0, 10).map((e, i) => (
                  <li key={e.id} className={cn("relative flex-col gap-1", i < 4 ? "flex" : "hidden sm:flex")}>
                    <span
                      aria-hidden
                      className={cn(
                        "absolute top-1.5 -left-[29px] size-2.5 rounded-full border-2 border-canvas",
                        e.type === "update" ? "bg-forest-700" : "bg-line-strong",
                      )}
                    />
                    <span className="text-xs text-ink-subtle">{formatDate(e.at)}</span>
                    <span className={cn("text-sm", e.type === "update" && "font-medium")}>{e.title}</span>
                    {e.body && <p className="hidden text-sm leading-relaxed text-ink-muted sm:block">{e.body}</p>}
                  </li>
                ))}
              </ol>
            </Block>
          )}

          <Block title="Vad Avtryck har granskat">
            <MobileMore label="Visa granskningen">
            <div className="grid gap-6 text-sm sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <h3 className="font-medium">Granskat av Avtryck</h3>
                <p className="leading-relaxed text-ink-muted">
                  Föreningens identitet, projektansvarig, budgetens rimlighet, finansieringsnivåer, plan för underhåll och uppföljning samt att
                  motprestationerna går att leverera.
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <h3 className="font-medium">Föreningens ansvar</h3>
                <p className="leading-relaxed text-ink-muted">
                  Genomförandet, nödvändiga tillstånd, markägarens godkännande, försäkringar och att rapporterade uppgifter är korrekta.
                </p>
              </div>
            </div>
            </MobileMore>
          </Block>
        </div>

        <aside className="flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
          {/* På mobil står finansieringen redan överst på sidan, så kortet visas bara på dator. */}
          <div className="hidden flex-col gap-6 rounded-lg border border-line bg-surface p-6 lg:flex">
            <FundingBar project={project} funding={funding} />
            <div className="grid grid-cols-2 gap-4 border-t border-line pt-5">
              <Stat value={sponsorCount} label="Företag" />
              {funding.isOpenForSponsoring ? (
                <Stat value={funding.daysLeft} label="Dagar kvar" />
              ) : (
                <Stat value={formatSekCompact(funding.netOre)} label="Netto till projektet" />
              )}
            </div>
            {funding.isOpenForSponsoring && !ownSponsorship && (
              <a href="#nivaer" className="inline-flex h-12 items-center justify-center rounded-md bg-forest-800 font-medium text-white hover:bg-forest-900">
                Backa projektet
              </a>
            )}
            {funding.isOpenForSponsoring && (
              <p className="text-xs leading-relaxed text-ink-muted">
                {funding.status === "goal_reached" ? (
                  <>
                    <span className="font-medium text-ink">Grundnivån är nådd.</span> Projektet blir av. Allt som kommer in till och med{" "}
                    {formatDate(project.campaignClosesAt)} tar projektet till nästa nivå.
                  </>
                ) : (
                  <>
                    <span className="font-medium text-ink">Allt eller inget.</span> Projektet genomförs bara om grundnivån nås senast{" "}
                    {formatDate(project.campaignClosesAt)}. Annars
                    {project.underfundingPolicy === "refund"
                      ? " betalas inget ut och ingen faktureras."
                      : " går pengarna tillbaka till företagens samhällsbudget."}
                  </>
                )}
              </p>
            )}
            {ownSponsorship && (
              <p className="rounded-md bg-forest-50 p-3 text-sm text-forest-800">
                Ni är {tierOf(ownSponsorship.tierId).name} med {formatSek(ownSponsorship.amountOre)}.
              </p>
            )}
            {completed && <p className="text-sm text-ink-muted">Projektet färdigställdes {formatDate(project.completedAt!)}.</p>}
          </div>

          {sponsors.length > 0 && (
            <div id="sponsorer" className="flex scroll-mt-32 flex-col gap-3">
              <h2 className="eyebrow">Samhällspartners</h2>
              <ul className="flex flex-col divide-y divide-line">
                {(showAllSponsors ? sponsors : sponsors.slice(0, 6)).map((s) => (
                  <li key={s.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    {s.company.publicProfile ? (
                      <Link href={companyPath(s.company.id)} className="hover:underline">
                        <TierMark tone={tierOf(s.tierId).tone} name={s.company.name} className="font-normal" />
                      </Link>
                    ) : (
                      <TierMark tone={tierOf(s.tierId).tone} name={s.company.name} className="font-normal" />
                    )}
                    <span className="tabular text-ink-subtle">{formatSekCompact(s.amountOre)}</span>
                  </li>
                ))}
              </ul>
              {sponsors.length > 6 && (
                <Button variant="link" size="sm" className="self-start" onClick={() => setShowAllSponsors((v) => !v)}>
                  {showAllSponsors ? "Visa färre" : `Visa alla ${sponsors.length}`}
                </Button>
              )}
            </div>
          )}
        </aside>
      </Container>

      <SponsorDialog project={project} tier={selectedTier} onClose={() => setSelectedTier(null)} />
    </div>
  );
}

function Fact({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-2.5">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-forest-50 text-forest-800 [&_svg]:size-4">{icon}</span>
      <span>{children}</span>
    </li>
  );
}

/** Huvudbild med miniatyrer. Utan extra bilder visas bara huvudbilden. */
function Gallery({ project }: { project: Project }) {
  const images = project.image.src ? [{ src: project.image.src, alt: project.image.alt }, ...(project.gallery ?? [])] : [];
  const [index, setIndex] = useState(0);
  if (images.length === 0) {
    return <ProjectVisual image={project.image} categoryId={project.categoryId} className="aspect-[3/2] w-full rounded-xl" />;
  }
  const current = images[Math.min(index, images.length - 1)];
  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={current.src} alt={current.alt} className="aspect-[3/2] w-full rounded-xl object-cover" />
        {project.image.vision && current.src === project.image.src && <VisionBadge />}
      </div>
      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-3">
          {images.slice(0, 4).map((img, i) => (
            <button
              key={img.src + i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Visa bild ${i + 1}`}
              className={cn("overflow-hidden rounded-lg ring-2 ring-offset-2 ring-offset-canvas", i === index ? "ring-forest-800" : "ring-transparent")}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.src} alt="" className="aspect-[4/3] w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ShareButton() {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="secondary"
      size="lg"
      onClick={() => {
        void navigator.clipboard?.writeText(window.location.href);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2500);
      }}
    >
      {copied ? <Check aria-hidden /> : <Share2 aria-hidden />} {copied ? "Länken kopierad" : "Dela projektet"}
    </Button>
  );
}

/** Allt som ingår på nivån, grupperat efter de fyra kundvärdena. Samma katalog som jämförelsen på För företag. */
function TierContents({ tone, terms }: { tone: Project["tiers"][number]["tone"]; terms: Project["placeTerms"] }) {
  const items = deliverablesFor(tone);
  return (
    <details className="text-sm">
      <summary className="cursor-pointer text-forest-700">Visa allt som ingår ({items.length})</summary>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        {valueAreas.map((a) => (
          <div key={a.id} className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-ink">{a.title}</span>
            <ul className="flex flex-col gap-0.5 text-ink-muted">
              {items
                .filter((d) => d.area === a.id)
                .map((d) => (
                  <li key={d.id} className="flex gap-1.5">
                    <Check className="mt-1 size-3 shrink-0 text-forest-700" aria-hidden />
                    {deliverableTitle(d, terms)}
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </details>
  );
}
