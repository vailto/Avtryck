"use client";

import { ArrowRight, Check, FileText, Heart, Mail, MessageCircle, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Container } from "@/components/layout/container";
import { AvoidedWork, Givebacks, ReuseFlow } from "./benefits";
import { BeforeAfter } from "@/components/project/before-after";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MobileMore } from "@/components/ui/mobile-more";
import { SectionHeading } from "@/components/ui/section-heading";
import { backaFollowUp as fu, exampleBudget, exampleInitiative as ex, journeyStages } from "@/data/journey";
import { FollowUpAnswer, ResearchNote, UsageEstimate } from "@/components/project/follow-up";
import { MAIN_PROJECT_ID } from "@/data/seed/catalog";
import { projectById } from "@/data/selectors";
import { useDemo, useDemoHydration } from "@/data/store";
import { formatSek } from "@/domain/money";
import { coversAll, needApproachLabel } from "@/domain/quotes";
import { cn } from "@/lib/cn";

const CURRENT = 3; // Exemplet står i steget Budget.

export function ForOrganizations() {
  const hydrated = useDemoHydration();
  const router = useRouter();
  const { dataset, setPersona, setTourId } = useDemo();
  const main = projectById(dataset, MAIN_PROJECT_ID)!;
  const budget = exampleBudget();

  const go = (href: string) => {
    setPersona({ role: "initiator", organizationId: "o-kvarnbacken" });
    setTourId(null);
    router.push(href);
  };
  const startIdea = () => go("/initiativtagare/ide");

  return (
    <div className={hydrated ? "" : "opacity-0"}>
      <section className="border-b border-line">
        <Container className="flex flex-col gap-6 py-16 md:py-20">
          <span className="eyebrow">För föreningar</span>
          <h1 className="max-w-3xl text-4xl leading-tight tracking-tight text-balance md:text-5xl">Från idé till invigning, ett steg i taget.</h1>
          <p className="max-w-2xl text-lg leading-relaxed text-ink-muted">
            Börja med en idé, utan budget. Avtryck hjälper er att reda ut vad som behövs, företag lämnar offerter på allt eller delar, och när ni valt
            offerter har ni er budget. Sedan söker ni sponsorer och backare.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button size="lg" onClick={startIdea}>
              Börja med en idé <ArrowRight />
            </Button>
            <a href="#ide" className="inline-flex h-12 items-center rounded-md border border-line-strong px-5 font-medium hover:bg-sand-100">
              Se ett exempel
            </a>
          </div>
        </Container>
      </section>

      <Container className="flex flex-col gap-20 py-16">
        <AvoidedWork />

        <section className="flex flex-col gap-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading eyebrow="Resan" title="Från idé till genomfört" />
            <Badge tone="outline">Idé till budget visas som demo</Badge>
          </div>
          <ol className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {journeyStages.map((s, i) => (
              <li key={s.id} className={cn("flex flex-col gap-2 border-t-2 pt-4", i <= CURRENT ? "border-forest-700" : "border-line-strong")}>
                <span className="flex items-center gap-2 text-xs text-ink-subtle">
                  Steg {i + 1}
                </span>
                <h3 className="font-semibold">{s.title}</h3>
                <p className="hidden text-sm leading-relaxed text-ink-muted sm:block">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="flex flex-col gap-8">
          <SectionHeading eyebrow="Exempel" title={ex.name}>
            Så här såg projektet med grusplanen ut innan insamlingen startade: först idén utan budget, sedan offerterna som blev budgeten.
          </SectionHeading>

          <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">
            <article id="ide" data-tour="ide" className="flex scroll-mt-24 flex-col gap-5 rounded-lg border border-line bg-surface p-6">
              <div className="flex items-center justify-between">
                <span className="eyebrow">Steg 1 · Idé, utan budget</span>
                <Badge tone="positive">
                  <Check className="size-3" aria-hidden /> Stöd visat
                </Badge>
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="text-lg font-semibold">{ex.name}</h3>
                <span className="text-sm text-ink-muted">{fu.together}</span>
              </div>
              {main.beforeAfter && <BeforeAfter pair={main.beforeAfter} initial="before" only="before" />}
              <p className="text-sm leading-relaxed">{ex.pitch}</p>
              <ul className="grid grid-cols-3 gap-3 border-t border-line pt-4 text-sm">
                <li className="flex flex-col gap-1">
                  <Heart className="size-4 text-forest-700" aria-hidden />
                  <span className="tabular font-semibold">{ex.likes}</span>
                  <span className="text-xs text-ink-muted">gillar</span>
                </li>
                <li className="flex flex-col gap-1">
                  <MessageCircle className="size-4 text-forest-700" aria-hidden />
                  <span className="tabular font-semibold">{ex.comments}</span>
                  <span className="text-xs text-ink-muted">kommentarer</span>
                </li>
                <li className="flex flex-col gap-1">
                  <Users className="size-4 text-forest-700" aria-hidden />
                  <span className="tabular font-semibold">{ex.volunteers}</span>
                  <span className="text-xs text-ink-muted">vill hjälpa till</span>
                </li>
              </ul>
              <blockquote className="rounded-md bg-sand-100 p-4 text-sm leading-relaxed text-ink-muted">
                ”{ex.quote}” <span className="text-ink-subtle">· Förälder i området</span>
              </blockquote>
            </article>

            <article id="plan" data-tour="plan" className="flex scroll-mt-24 flex-col gap-5 rounded-lg border border-line bg-surface p-6">
              <div className="flex items-center justify-between">
                <span className="eyebrow">Steg 2–4 · Behov, offerter och budget</span>
                <Badge tone="positive">
                  <Check className="size-3" aria-hidden /> Klar
                </Badge>
              </div>
              <h3 className="font-semibold">Behovet</h3>
              <ul className="flex flex-col divide-y divide-line text-sm">
                {ex.parts.map((p) => (
                  <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                    <span>{p.label}</span>
                    <Badge tone="outline">{needApproachLabel[p.approach]}</Badge>
                  </li>
                ))}
              </ul>
              <h3 className="font-semibold">Offerter, på hela planen och på delar</h3>
              <ul className="flex flex-col divide-y divide-line text-sm">
                {ex.quotes.map((q) => (
                  <li key={q.id} className="flex items-start justify-between gap-4 py-3">
                    <div className="flex flex-col gap-0.5">
                      <span className="flex items-center gap-2 font-medium">
                        {q.supplier}
                        {coversAll(q, ex.parts) && <Badge tone="outline">Hela planen</Badge>}
                        {q.chosen ? <Badge tone="forest">Vald</Badge> : <Badge tone="neutral">Ej vald</Badge>}
                      </span>
                      <span className="text-xs text-ink-muted">{q.scope}</span>
                    </div>
                    <span className={cn("tabular", !q.chosen && "text-ink-subtle line-through")}>{formatSek(q.amountOre)}</span>
                  </li>
                ))}
                {ex.otherCosts.map((o) => (
                  <li key={o.id} className="flex justify-between gap-4 py-3">
                    <span>{o.label}</span>
                    <span className="tabular">{formatSek(o.amountOre)}</span>
                  </li>
                ))}
              </ul>
              <dl className="flex flex-col gap-1.5 rounded-md bg-forest-50 p-4 text-sm">
                <div className="flex justify-between">
                  <dt>Budget</dt>
                  <dd className="tabular font-semibold">{formatSek(budget.netOre)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Grundnivå att samla in</dt>
                  <dd className="tabular font-semibold">{formatSek(budget.grossOre)}</dd>
                </div>
                <p className="text-xs text-ink-subtle">Grundnivån inkluderar även granskning, spridning och rapporter.</p>
              </dl>
              <Link href="/initiativtagare/offerter" className="text-sm font-medium text-forest-700">
                Välj offerter och se budgeten ändras →
              </Link>
              <div data-tour="nulage" className="flex scroll-mt-24 flex-col gap-3 rounded-md border border-line p-4 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium">Utgångsläge och mål</span>
                  <Badge tone="outline">Förhandsvisning</Badge>
                </div>
                <p className="text-ink-muted">{fu.goal}</p>
                <FollowUpAnswer question={fu.before.question} answer={fu.before.answer} by={ex.organization} className="bg-sand-50 p-3" />
                <UsageEstimate followUp={fu} stage="before" />
                <MobileMore label="Visa mål och forskning">
                  {ex.goals.map((g) => (
                    <p key={g.label} className="border-t border-line pt-3 text-ink-muted">
                      <span className="font-medium text-ink">{g.label}.</span> {g.why}{" "}
                      <a href={g.source.href} target="_blank" rel="noreferrer" className="text-forest-700 underline">
                        {g.source.label}
                      </a>
                    </p>
                  ))}
                  <ResearchNote followUp={fu} />
                </MobileMore>
                <p className="hidden text-xs text-ink-subtle sm:block">
                  Efter invigningen frågar Avtryck: ”{fu.after.question}” Svaret och en bild före och efter följer med in i sponsorernas rapport.
                </p>
              </div>
              <MobileMore label="Visa beskrivningen till företagen">
                <ProjectBrief />
              </MobileMore>
            </article>
          </div>
        </section>

        <section id="offerter" className="grid scroll-mt-24 gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div className="flex flex-col gap-6">
            <SectionHeading eyebrow="Fler som kan bidra" title="Firmorna som lämnat offert bjuds in">
              När insamlingen startar får alla som lämnat offert ett mail med samma erbjudande: att vara med och finansiera, mot synlighet och samhällsnytta.
              Det påverkar inte vem som får uppdraget.
            </SectionHeading>
            <div className="flex flex-col gap-1.5 rounded-lg border-l-4 border-forest-800 bg-forest-50 p-5 text-sm leading-relaxed">
              <span className="font-semibold text-forest-900">Vad föreningen vinner</span>
              <span className="text-ink-muted">
                Offerterna behöver föreningen ta in ändå. Varje firma som svarar blir en möjlig sponsor som redan känner till projektet, utan att någon i
                föreningen behöver ringa runt.
              </span>
            </div>
          </div>
          <figure data-tour="inbjudan" className="overflow-hidden rounded-lg border border-line bg-surface shadow-soft">
            <div className="flex flex-col gap-1 border-b border-line bg-sand-50 px-5 py-3 text-xs text-ink-muted">
              <span className="flex items-center gap-2 font-medium text-ink">
                <Mail className="size-3.5" aria-hidden /> Förhandsvisning
              </span>
              <span>Från: Avtryck för {ex.organization}</span>
              <span>Till: {ex.mailTo}</span>
              <span className="text-ink">Ämne: Ni har lämnat offert på {ex.name}. Vill ni också vara med och finansiera?</span>
            </div>
            <div className="flex flex-col gap-3 p-5 text-sm leading-relaxed">
              <p>Hej!</p>
              <p>
                Tack för er offert till {ex.organization}. Nu startar insamlingen för {ex.name}, och som en av dem som lämnat offert vill vi ge er chansen att
                vara med som partner.
              </p>
              <p>
                Som partner syns ert namn på projektsidan och på plaketten vid planen, och ni får färdiga inlägg för sociala medier när planen invigs. Ni kan
                bidra med pengar eller med en del av arbetet.
              </p>
              <p className="text-xs text-ink-muted">Erbjudandet går till alla som lämnat offert och påverkar inte valet av leverantör.</p>
              <span className="inline-flex items-center gap-2 self-start rounded-md bg-forest-800 px-4 py-2 text-white" aria-hidden>
                Se projektet och partnernivåerna <ArrowRight className="size-4" />
              </span>
            </div>
          </figure>
        </section>

        <ReuseFlow />
        <Givebacks />

        <section className="flex flex-col items-start gap-4 rounded-lg bg-forest-800 p-8 text-white md:p-10">
          <h2 className="text-2xl tracking-tight">Prova själv</h2>
          <p className="max-w-2xl leading-relaxed text-white/80">
            Skriv en idé och se hur den blir en offertförfrågan, eller se hur det går för {main.name} nu när budgeten är klar.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href={`/projekt/${main.slug}`}
              className="inline-flex items-center gap-2 rounded-md bg-white px-4 py-2 text-sm font-medium text-forest-900 hover:bg-sand-50"
            >
              Se projektet i finansiering <ArrowRight className="size-4" />
            </Link>
            <Button variant="inverted" onClick={startIdea} className="border border-white/40 bg-transparent text-white hover:bg-white/10">
              Börja med en idé
            </Button>
          </div>
        </section>
      </Container>
    </div>
  );
}

/**
 * Den korta beskrivningen som Avtryck sätter ihop av idén, offerterna och budgeten. Det är den föreningen skickar till företag.
 * Partnernivåerna hämtas från projektet, så beloppen är desamma som på projektsidan.
 */
function ProjectBrief() {
  const { dataset } = useDemo();
  const main = projectById(dataset, MAIN_PROJECT_ID)!;
  const budget = exampleBudget();
  const amounts = main.tiers.map((t) => t.amountOre);
  const chosen = ex.quotes.filter((q) => q.chosen);
  return (
    <div className="flex flex-col gap-3 rounded-md border border-forest-100 p-4 text-sm">
      <div className="flex flex-col gap-1">
        <span className="flex items-center gap-2 font-semibold text-forest-900">
          <FileText className="size-4" aria-hidden /> Beskrivningen till företagen
        </span>
        <span className="text-xs leading-relaxed text-ink-muted">
          Avtryck sätter ihop idén, offerterna och budgeten till en kort text som föreningen kan skicka vidare.
        </span>
      </div>
      <dl className="flex flex-col divide-y divide-line">
        <div className="flex flex-col gap-0.5 py-2.5 first:pt-0">
          <dt className="text-xs text-ink-muted">Vad som behövs</dt>
          <dd className="leading-relaxed">{ex.need}</dd>
        </div>
        <div className="flex flex-col gap-0.5 py-2.5">
          <dt className="text-xs text-ink-muted">Vad det kostar</dt>
          <dd className="leading-relaxed">
            <span className="tabular font-medium">{formatSek(budget.netOre)}</span> enligt {chosen.length} offerter och föreningens egna poster. Grundnivån att
            samla in blir <span className="tabular">{formatSek(budget.grossOre)}</span>.
          </dd>
        </div>
        <div className="flex flex-col gap-0.5 py-2.5 last:pb-0">
          <dt className="text-xs text-ink-muted">Vad ett företag kan vara med och finansiera</dt>
          <dd className="leading-relaxed">
            Hela planen tillsammans med andra, eller en tydlig del som {ex.fundableParts}. Som partner från{" "}
            <span className="tabular">{formatSek(Math.min(...amounts))}</span> upp till <span className="tabular">{formatSek(Math.max(...amounts))}</span>.
          </dd>
        </div>
      </dl>
    </div>
  );
}
