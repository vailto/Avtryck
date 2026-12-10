"use client";

import { ArrowRight, Mail, FileText, HeartHandshake, Megaphone, Repeat, Share2, ShieldCheck, MessageCircle } from "lucide-react";
import { brand } from "@/brand/brand";
import { useRouter } from "next/navigation";
import { Fragment } from "react";
import { exampleInitiative as ex } from "@/data/journey";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { MobileMore } from "@/components/ui/mobile-more";
import { SectionHeading } from "@/components/ui/section-heading";
import { Stat } from "@/components/ui/stat";
import { MAIN_PROJECT_ID } from "@/data/seed/catalog";
import { feeExample, investorMetrics, projectById } from "@/data/selectors";
import { useDemo, useDemoHydration } from "@/data/store";
import { formatSek, formatSekCompact } from "@/domain/money";

/** Spridningsloopen: varje projekt marknadsför Avtryck från två håll. */

const revenue = [
  {
    title: "Avgift på insamlade pengar",
    body: "5 % av allt som samlas in. Avgiften syns öppet i varje budget och tas bara ut när grundnivån nås.",
    status: "I demon",
  },
  {
    title: "Marknadsföring för föreningar",
    body: "Föreningen kan köpa till marknadsföring av sitt projekt för att nå fler sponsorer. Reklamen bär Avtrycks namn.",
    status: "Ej verifierad",
  },
  {
    title: "Sponsorpaket för företag",
    body: "Paket med extra synlighet, fler material och flera projekt per år. Företaget betalar för sin synlighet och sprider samtidigt Avtryck.",
    status: "Ej verifierad",
  },
];

/** Vad avgiften täcker, vad projektets budget betalar och vad som säljs separat. Ett utgångsläge, inte en prislista. */
const feeCoverage = [
  {
    title: "Ingår i avgiften, 5 %",
    items: [
      "Granskningen innan insamlingen öppnar",
      "Projektsida, avtal, fakturering och utbetalning",
      "Digitalt diplom, SoMe-paket och slutrapport, som skapas ur projektets data",
      "Treårsuppföljningen: korta frågor och ett artikelutkast",
    ],
  },
  {
    title: "Betalas av projektets budget",
    items: [
      "Fysisk plakett och skylt på plats",
      "Invigningen",
      "Föreningen tar upp dem som poster i budgeten, så de finansieras av insamlingen",
    ],
  },
  {
    title: "Säljs separat, ej verifierat",
    items: [
      "Film och artikelserie utöver det som ingår i de högsta nivåerna i större projekt",
      "Sponsorpaket med extra synlighet för företag",
      "Marknadsföring av projektet för föreningar",
    ],
  },
];

const roadmap = [
  {
    title: "Demo av plattformen",
    body: "Den här demon visar hela flödet från ansökan till slutrapport.",
  },
  {
    title: "De första föreningarna",
    body: "Vi tar in några föreningar och hjälper dem igång, med mer handpåläggning i början.",
  },
  {
    title: "Matcha sponsorer för hand",
    body: "Vi hjälper föreningarna att hitta företag. Varje lyckad matchning lär oss vad som fungerar.",
  },
  {
    title: "Referensprojekt",
    body: "Genomförda projekt med dokumenterade resultat blir vår starkaste marknadsföring.",
  },
  {
    title: "Automatisera och skala",
    body: "Matchning, granskning och material automatiseras steg för steg medan plattformen växer.",
  },
];

/** Varför plattformen är värd att bygga. */
/** Källor till texten Varför Avtryck finns. Kontrollerade mot utgivarnas egna sidor. */
const sources = [
  {
    label: "Folkhälsomyndigheten: Skolbarn som är fysiskt aktiva rapporterar bättre psykisk hälsa (2021)",
    href: "https://www.folkhalsomyndigheten.se/publikationer-och-material/publikationsarkiv/s/skolbarn-som-ar-fysiskt-aktiva-rapporterar-battre-psykisk-halsa-/",
  },
  {
    label: "Riksidrottsförbundet: Vår idrott – eller deras? Unga idrottares perspektiv på delaktighet (FoU-rapport 2022:2)",
    href: "https://www.rf.se/download/18.7e76e6bd183a68d7b71148a/1664975790750/FOU2022_2%20V%C3%A5r%20idrott%20%E2%80%93%20eller%20deras.pdf",
  },
];

const why = [
  {
    title: "Båda sidor behöver varandra",
    body: "Föreningar har projekten men saknar pengar. Företag har pengar men saknar konkreta, lokala projekt att visa upp. Varje ny förening gör plattformen mer värd för företagen, och tvärtom.",
  },
  {
    title: "Intäkten följer nyttan",
    body: "Avtryck tjänar pengar när ett projekt blir av. Det håller kvaliteten uppe och gör affären lätt att förklara för båda sidor.",
  },
  {
    title: "Kunderna kommer tillbaka",
    body: "Företag har samhällsbudgetar som återkommer varje år. Den som backat ett projekt och fått material att visa vill göra det igen.",
  },
  {
    title: "Marknadsföringen är inbyggd",
    body: "Plaketter, inlägg och rapporter sprider Avtryck till nya företag och föreningar utan att vi betalar för det.",
  },
  {
    title: "Det skalar med automatisering",
    body: "Granskning, matchning och material är regelstyrda och byggs in i plattformen. Varje nytt projekt kostar mindre att hantera än det förra.",
  },
  {
    title: "Företagen behöver underlag",
    body: "Hållbarhetsrapporter och kommunikation kräver konkreta, mätbara exempel. Avtryck levererar dem färdiga, med siffror som går att följa upp.",
  },
];

const trust = [
  {
    icon: ShieldCheck,
    title: "Granskning före publicering",
    body: "Elva kontrollpunkter innan ett projekt får samla in pengar.",
  },
  {
    icon: Repeat,
    title: "Allt eller inget",
    body: "Når projektet inte grundnivån dras inga pengar. Ingen sponsor betalar för ett halvt projekt.",
  },
  {
    icon: FileText,
    title: "Öppen budget och rapportering",
    body: "Budget, avgift, uppdateringar och resultat syns för alla partners.",
  },
];

export function BehindTheScenes() {
  const hydrated = useDemoHydration();
  const dataset = useDemo((s) => s.dataset);
  const today = useDemo((s) => s.today);
  const { setPersona, setTourId, setTourStep, setGuideOpen, reset } = useDemo();
  const router = useRouter();
  const stats = investorMetrics(dataset, today);
  const pct = (r: number) => `${Math.round(r * 100)} %`;
  const main = projectById(dataset, MAIN_PROJECT_ID)!;
  const fee = feeExample(dataset);

  return (
    <div className={hydrated ? "" : "opacity-0"}>
      <section className="border-b border-line">
        <Container className="flex flex-col gap-6 py-16 md:py-20">
          <span className="eyebrow">Bakom kulisserna</span>
          <h1 className="max-w-3xl text-4xl leading-tight tracking-tight text-balance md:text-5xl">
            Varje projekt finansierar plattformen och marknadsför den.
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-ink-muted">
            Avtryck tjänar pengar när föreningar får sina projekt finansierade. Samtidigt sprider varje projekt Avtryck vidare, både genom föreningen och genom
            företagen som backar det.
          </p>
        </Container>
      </section>

      <section id="varfor" aria-labelledby="varfor-rubrik" className="scroll-mt-24 border-b border-line">
        <Container className="grid gap-8 py-14 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:py-16">
          <h2 id="varfor-rubrik" className="text-2xl leading-tight tracking-tight md:text-3xl">
            Varför Avtryck finns
          </h2>
          <div className="flex max-w-2xl flex-col gap-5 text-lg leading-relaxed text-ink">
            <p>
              Vi tror att det är lättare att röra på sig när det också är ett sätt att umgås. För en del är veckans träning ett tillfälle att träffa kompisarna.
              För andra börjar det med att någon frågar om man ska gå ut en stund. Båda delarna behöver få plats där barn och unga bor.
            </p>
            <MobileMore label="Läs mer">
            <p>
              Svensk forskning visar att barn som rör sig mer också uppger att de mår bättre. När unga själva berättar vad de uppskattar med idrotten återkommer
              vänskapen och känslan av att höra till.
            </p>
            <p>
              Med Avtryck vill vi göra det lättare för den som ser en möjlighet i sitt närområde att hitta företag som vill bidra. En lokal idé kan då bli en
              plats att gå till, något att göra tillsammans och en anledning att komma tillbaka.
            </p>
            <ul aria-label="Källor" className="flex flex-col gap-1.5 border-t border-line pt-4 text-sm text-ink-muted">
              {sources.map((src) => (
                <li key={src.href}>
                  <a href={src.href} target="_blank" rel="noopener noreferrer" className="underline decoration-line-strong underline-offset-4 hover:text-ink">
                    {src.label}
                  </a>
                </li>
              ))}
            </ul>
            </MobileMore>
          </div>
        </Container>
      </section>

      <section aria-label="Plattformen i siffror" className="border-b border-line bg-surface">
        <Container className="flex flex-col gap-8 py-12">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="text-2xl">Plattformen i siffror</h2>
            <Badge tone="outline">Räkneexempel ur demon, inte verklig försäljning</Badge>
          </div>
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            <Stat size="lg" value={formatSekCompact(stats.committedOre)} label="Utlovat via Avtryck" />
            <Stat size="lg" value={formatSekCompact(stats.feeOnCommittedOre)} label="Avgifter på det, 5 %" />
            <Stat
              size="lg"
              value={pct(stats.successRate)}
              label="Insamlingar som nådde grundnivån"
              hint={`${stats.fundedCount} av ${stats.closedCount} avslutade`}
            />
            <Stat size="lg" value={stats.completedProjects} label="Genomförda projekt" />
          </div>
          <div className="grid grid-cols-2 gap-8 border-t border-line pt-8 md:grid-cols-3">
            <Stat value={stats.backingCompanies} label="Backande företag" />
            <Stat value={stats.sponsorsPerFunded.toLocaleString("sv-SE", { maximumFractionDigits: 1 })} label="Företag per finansierat projekt" />
            <Stat value={stats.updates} label="Uppdateringar till partners" />
          </div>
        </Container>
      </section>

      <Container className="flex flex-col gap-14 py-12 sm:gap-20 sm:py-16">
        <section className="flex flex-col gap-8">
          <SectionHeading eyebrow="Som affär" title="Därför är det här en bra plattform att bygga" />
          <div className="grid gap-4 md:grid-cols-3">
            {why.map((w, i) => (
              <article key={w.title} className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-4 sm:p-6">
                <span className="text-xs text-ink-subtle tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="font-semibold">{w.title}</h3>
                <p className="hidden text-sm leading-relaxed text-ink-muted sm:block">{w.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section data-tour="affarsmodell" className="flex flex-col gap-8">
          <SectionHeading eyebrow="Affärsmodellen" title="Tre intäkter, alla kopplade till verklig nytta">
            Grunden är avgiften på insamlade pengar. Ovanpå den kommer betald synlighet, och den synligheten marknadsför också Avtryck.
          </SectionHeading>
          <div className="grid gap-4 md:grid-cols-3">
            {revenue.map((r) => (
              <article key={r.title} className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-6">
                <Badge tone={r.status === "I demon" ? "forest" : "outline"} className="self-start">
                  {r.status}
                </Badge>
                <h3 className="font-semibold">{r.title}</h3>
                <p className="text-sm leading-relaxed text-ink-muted">{r.body}</p>
              </article>
            ))}
          </div>
          <div className="grid gap-6 rounded-lg border border-line bg-surface p-6 md:grid-cols-[1fr_1.3fr] md:p-8">
            <div className="flex flex-col gap-2">
              <span className="flex flex-wrap items-center gap-2">
                <span className="eyebrow">Enhetsekonomi</span>
                <Badge tone="outline">Räkneexempel ur demon</Badge>
              </span>
              <h3 className="text-2xl font-bold tracking-tight">Ett typiskt projekt</h3>
              <p className="text-sm leading-relaxed text-ink-muted">
                Medianen av de finansierade projekten i demon. Avgiften är den enda intäkten som räknas här, de andra intäkterna är ännu inte verifierade.
              </p>
            </div>
            <dl className="flex flex-col divide-y divide-line text-sm">
              <div className="flex justify-between gap-4 pb-3">
                <dt className="text-ink-muted">Insamlat från företagen</dt>
                <dd className="tabular">{formatSek(stats.unit.grossOre)}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3 font-semibold">
                <dt>Avtrycks avgift, 5 %</dt>
                <dd className="tabular">{formatSek(stats.unit.feeOre)}</dd>
              </div>
              <div className="flex justify-between gap-4 pt-3">
                <dt className="text-ink-muted">Till föreningens projekt</dt>
                <dd className="tabular">{formatSek(stats.unit.netOre)}</dd>
              </div>
            </dl>
          </div>
          <div className="flex flex-col gap-5 rounded-lg border border-line bg-surface p-6 md:p-8">
            <div className="flex flex-col gap-2">
              <span className="flex flex-wrap items-center gap-2">
                <span className="eyebrow">Vad avgiften täcker</span>
                <Badge tone="outline">Utgångsläge, att validera</Badge>
              </span>
              <p className="max-w-3xl text-sm leading-relaxed text-ink-muted">
                Ett typiskt projekt ger {formatSek(stats.unit.feeOre)} i avgift. Den räcker till det plattformen gör ur projektets egna data, inte till
                specialproducerat material för varje sponsor. Det som kostar på riktigt ligger i projektets budget eller säljs separat.
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {feeCoverage.map((c) => (
                <div key={c.title} className="flex flex-col gap-2 rounded-md bg-sand-50 p-4 text-sm">
                  <h3 className="font-semibold">{c.title}</h3>
                  <ul className="flex flex-col gap-1.5 leading-relaxed text-ink-muted">
                    {c.items.map((i) => (
                      <li key={i}>{i}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          {fee && (
            <div className="flex flex-col gap-4 rounded-lg bg-sand-100 p-5 text-sm leading-relaxed md:p-6">
              <p>
                <span className="font-medium">Räkneexempel ur demon: {fee.project.name}.</span> Avgiften tas bara ut om grundnivån nås. Därför är
                Nordviks bidrag det ögonblick då Avtryck tjänar pengar.
              </p>
              <dl className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1 rounded-md bg-surface p-4">
                  <dt className="text-xs text-ink-muted">Före Nordvik</dt>
                  <dd className="tabular text-lg font-semibold">{formatSek(fee.beforeOre)} utlovat</dd>
                  <dd className="text-ink-muted">
                    Under grundnivån på {formatSek(fee.goalOre)}. Stängde insamlingen här blev planen inte av: inga pengar dras och avgiften blir{" "}
                    {formatSek(fee.feeBeforeOre)}.
                  </dd>
                </div>
                <div className="flex flex-col gap-1 rounded-md bg-surface p-4">
                  <dt className="text-xs text-ink-muted">
                    Efter Nordvik, {fee.tierName} med {formatSek(fee.amountOre)}
                  </dt>
                  <dd className="tabular text-lg font-semibold text-forest-800">{formatSek(fee.afterOre)} utlovat</dd>
                  <dd className="text-ink-muted">
                    Avtryck får {formatSek(fee.feeAfterOre)} och projektet {formatSek(fee.netAfterOre)}.
                  </dd>
                </div>
              </dl>
              <p className="text-xs text-ink-muted">Det är demons påhittade siffror, ingen verklig försäljning.</p>
            </div>
          )}
        </section>

        <section data-tour="spridning" className="flex flex-col gap-8">
          <SectionHeading eyebrow="Spridningen" title="Varje projekt marknadsför Avtryck från två håll">
            Föreningen och företagen har båda skäl att berätta om projektet. Allt material de delar kommer från plattformen och leder tillbaka till den.
          </SectionHeading>
          <div className="grid gap-5 lg:grid-cols-2">
            <SpreadPath
              title="Offerten blir en sponsorkontakt"
              steps={[
                {
                  label: "Offert",
                  body: `${ex.mailTo} lämnar offert på planen i Backa.`,
                  visual: (
                    <div className="flex h-full flex-col justify-center gap-1 p-3 text-[10px] leading-snug">
                      <span className="font-semibold text-ink">Offert</span>
                      <span className="text-ink-muted">{ex.mailTo}</span>
                      <span className="mt-1 h-1.5 w-4/5 rounded bg-sand-200" />
                      <span className="h-1.5 w-3/5 rounded bg-sand-200" />
                    </div>
                  ),
                },
                {
                  label: "Inbjudan",
                  body: "Leverantören får samtidigt en inbjudan att stötta projektet.",
                  visual: (
                    <div className="flex h-full flex-col gap-1 p-3 text-[10px] leading-snug">
                      <span className="flex items-center gap-1 font-semibold text-ink">
                        <Mail className="size-3" aria-hidden /> Till: {ex.mailTo}
                      </span>
                      <span className="text-ink-muted">Tack för offerten! Vill ni också vara med och finansiera planen?</span>
                    </div>
                  ),
                },
                {
                  label: "Ny sponsor",
                  body: "Leverantören kan gå in som partner. Föreningen får en sponsor till.",
                  visual: (
                    <div className="grid h-full place-items-center">
                      <HeartHandshake className="size-8 text-forest-800" aria-hidden />
                    </div>
                  ),
                },
              ]}
            />
            <SpreadPath
              title="Invigningen når nästa förening"
              steps={[
                {
                  label: "Invigning",
                  body: "Planen i Backa är klar och invigd.",
                  visual: main.beforeAfter ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={main.beforeAfter.after.src} alt="" className="size-full object-cover" loading="lazy" />
                  ) : null,
                },
                {
                  label: "Nordvik delar",
                  body: "Nordvik delar bilder från invigningen med färdiga texter.",
                  visual: (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src="/images/material/some.webp" alt="" className="size-full object-cover" loading="lazy" />
                  ),
                },
                {
                  label: "Nästa projekt",
                  body: "En annan förening ser inlägget, hittar Avtryck och lägger upp sin idé.",
                  visual: (
                    <div className="grid h-full place-items-center">
                      <Repeat className="size-8 text-forest-800" aria-hidden />
                    </div>
                  ),
                },
              ]}
            />
          </div>
          <p className="text-xs text-ink-subtle">Två möjliga vägar till nya kontakter, illustrerade med demoprojektet i Backa.</p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/foretag/material" variant="secondary">
              <Share2 /> Se materialet företagen får
            </ButtonLink>
            <ButtonLink href={`/projekt/${main.slug}`} variant="secondary">
              <Megaphone /> Se en projektsida
            </ButtonLink>
          </div>
        </section>

        <section className="flex flex-col gap-8">
          <SectionHeading eyebrow="Förtroende" title="Därför vågar företag och föreningar använda Avtryck" />
          <div className="grid gap-4 md:grid-cols-3">
            {trust.map((t) => (
              <article key={t.title} className="flex gap-4 rounded-lg border border-line bg-surface p-4 sm:p-6">
                <t.icon className="mt-0.5 size-5 shrink-0 text-forest-700" aria-hidden />
                <div className="flex flex-col gap-1.5">
                  <h3 className="font-semibold">{t.title}</h3>
                  <p className="hidden text-sm leading-relaxed text-ink-muted sm:block">{t.body}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-8">
          <SectionHeading eyebrow="Vägen framåt" title="Från handpåläggning till skala">
            Vi börjar manuellt för att få in referensprojekt, använder dem för att sprida plattformen och automatiserar medan vi växer.
          </SectionHeading>
          <ol className="grid gap-4 md:grid-cols-5">
            {roadmap.map((step, i) => (
              <li key={step.title} className="flex flex-col gap-2 border-t-2 border-forest-700 pt-4">
                <span className="text-xs text-ink-subtle tabular-nums">Steg {i + 1}</span>
                <h3 className="font-semibold">{step.title}</h3>
                <p className="hidden text-sm leading-relaxed text-ink-muted sm:block">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="var-med" data-tour="var-med" className="flex scroll-mt-24 flex-col items-start gap-5 rounded-xl bg-forest-900 p-8 text-white md:p-12">
          <span className="text-xs font-semibold tracking-[0.08em] text-forest-300 uppercase">Var med och bygg Avtryck</span>
          <h2 className="max-w-2xl text-3xl leading-tight text-balance md:text-4xl">Vill du vara med och bygga Avtryck?</h2>
          <p className="max-w-2xl text-lg leading-relaxed text-white/85">
            Jag söker någon som vill vara med och bygga Avtryck, antingen med kapital eller genom att få med de första föreningarna och företagen. Låter det
            intressant? Svara gärna där jag skickade länken, så tar vi ett snack.
          </p>
          <div className="flex flex-wrap gap-3">
            {brand.contact.href && (
              <a
                href={brand.contact.href}
                className="inline-flex h-12 items-center gap-2 rounded-lg bg-leaf px-6 text-base font-semibold text-white hover:bg-leaf-600"
              >
                <MessageCircle className="size-5" aria-hidden /> {brand.contact.label}
              </a>
            )}
            <Button
              variant="inverted"
              size="lg"
              className="border border-white/40 bg-transparent text-white hover:bg-white/10"
              onClick={() => {
                reset();
                setTourId("pitch");
                setTourStep(0);
                setPersona({ role: "visitor" });
                setGuideOpen(true);
                router.push("/for-foreningar#ide");
              }}
            >
              Se guiden igen
            </Button>
          </div>
        </section>
      </Container>
    </div>
  );
}

/** En möjlig väg från ett projekt till nya kontakter: tre steg med bild och kort text. */
function SpreadPath({ title, steps }: { title: string; steps: { label: string; body: string; visual: React.ReactNode }[] }) {
  return (
    <article className="flex flex-col gap-5 rounded-xl border border-line bg-surface p-6">
      <h3 className="text-lg font-bold tracking-tight">{title}</h3>
      <ol className="grid gap-2 sm:grid-cols-[1fr_auto_1fr_auto_1fr] sm:items-start">
        {steps.map((st, i) => (
          <Fragment key={st.label}>
            {i > 0 && <ArrowRight className="ml-12 size-4 rotate-90 text-ink-subtle sm:mt-10 sm:ml-0 sm:rotate-0" aria-hidden />}
            <li className="flex items-center gap-3 sm:flex-col sm:items-stretch sm:gap-2">
              <div className="aspect-[4/3] w-28 shrink-0 overflow-hidden rounded-lg border border-line bg-sand-50 sm:w-auto">{st.visual}</div>
              <span className="flex flex-col gap-1">
                <span className="text-sm font-semibold">{st.label}</span>
                <span className="text-xs leading-relaxed text-ink-muted">{st.body}</span>
              </span>
            </li>
          </Fragment>
        ))}
      </ol>
    </article>
  );
}
