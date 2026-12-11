import { ArrowRight, BadgeCheck, Scale, ShieldCheck } from "lucide-react";
import { StartFlowButton } from "@/components/flow/flow-bar";
import { Container } from "@/components/layout/container";
import { ValueAreaCards } from "@/components/marketing/value-areas";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { trustPoints, whySources } from "@/data/about";
import { offerLead } from "@/data/offer";
import { backaStory, lanes, pillars } from "@/data/pitch";

const pillarIcons = [ShieldCheck, Scale, BadgeCheck];

/**
 * Om Avtryck för alla: först barnen i Backa och varför Avtryck finns, sedan vad Avtryck är, hur det fungerar från båda håll,
 * värdet för företagen och varför det går att lita på. Presentationen (`/presentation`) och välkomstrutan är sammanslagna hit.
 */
export function About() {
  return (
    <div>
      <section className="border-b border-line">
        <Container className="grid items-center gap-10 py-14 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:py-20">
          <div className="flex flex-col gap-5">
            <span className="eyebrow">Om Avtryck</span>
            <h1 className="text-4xl leading-tight tracking-tight text-balance md:text-5xl">Barnen vill spela klart.</h1>
            {backaStory.paragraphs.map((p) => (
              <p key={p} className="text-lg leading-relaxed text-ink">
                {p}
              </p>
            ))}
            <p className="text-lg leading-relaxed font-semibold text-forest-800">{backaStory.cta}</p>
            <StartFlowButton size="lg" label="Följ grusplanen i Backa" className="self-start" />
            <p className="text-xs text-ink-muted">Backa, företagen och beloppen i demon är påhittade.</p>
          </div>
          <figure className="flex flex-col gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={backaStory.image.src} alt={backaStory.image.alt} className="aspect-[16/10] w-full rounded-xl object-cover" />
            <figcaption className="text-sm text-ink-muted">{backaStory.image.caption}</figcaption>
          </figure>
        </Container>
      </section>

      <section id="varfor" aria-labelledby="varfor-rubrik" className="scroll-mt-24 border-b border-line">
        <Container className="grid gap-8 py-14 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:py-16">
          <h2 id="varfor-rubrik" className="text-2xl leading-tight tracking-tight md:text-3xl">
            Varför Avtryck finns
          </h2>
          <div className="flex max-w-2xl flex-col gap-5 text-lg leading-relaxed text-ink">
            <p className="text-xl leading-snug font-semibold">{backaStory.why.title}</p>
            <p>{backaStory.why.body}</p>
            <p>
              Vi tror att det är lättare att röra på sig när det också är ett sätt att umgås. För en del är veckans träning ett tillfälle att träffa kompisarna.
              För andra börjar det med att någon frågar om man ska gå ut en stund. Båda delarna behöver få plats där barn och unga bor.
            </p>
            <p>
              Svensk forskning visar att barn som rör sig mer också uppger att de mår bättre. När unga själva berättar vad de uppskattar med idrotten återkommer
              vänskapen och känslan av att höra till.
            </p>
            <p>
              Med Avtryck vill vi göra det lättare för den som ser en möjlighet i sitt närområde att hitta företag som vill bidra. En lokal idé kan då bli en
              plats att gå till, något att göra tillsammans och en anledning att komma tillbaka.
            </p>
            <ul aria-label="Källor" className="flex flex-col gap-1.5 border-t border-line pt-4 text-sm text-ink-muted">
              {whySources.map((src) => (
                <li key={src.href}>
                  <a href={src.href} target="_blank" rel="noopener noreferrer" className="underline decoration-line-strong underline-offset-4 hover:text-ink">
                    {src.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <section aria-labelledby="avtryck-rubrik" className="bg-forest-900 text-white">
        <Container className="flex flex-col gap-8 py-14 md:py-20">
          <div className="flex max-w-3xl flex-col gap-3">
            <span className="eyebrow text-forest-300!">Avtryck</span>
            <h2 id="avtryck-rubrik" className="text-3xl leading-tight text-balance md:text-[2.5rem]">
              En marknadsplats där lokala företag finansierar konkreta projekt nära dem.
            </h2>
            <p className="hidden text-lg leading-relaxed text-white/80 sm:block">
              Initiativtagaren får pengarna och slipper pappersarbetet. Företaget får något att visa upp, och ett resultat som följs upp.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {pillars.map((p, i) => {
              const Icon = pillarIcons[i];
              return (
                <div key={p.title} className="flex flex-col gap-2 rounded-lg bg-white/10 p-5 sm:p-6">
                  <Icon className="size-6 text-forest-300" aria-hidden />
                  <h3 className="text-lg font-semibold">{p.title}</h3>
                  <p className="hidden text-sm leading-relaxed text-white/75 sm:block">{p.body}</p>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      <Container className="flex flex-col gap-14 py-12 sm:gap-20 sm:py-16">
        <section className="flex flex-col gap-8">
          <SectionHeading eyebrow="Så fungerar det" title="Samma projekt, två håll." />
          <div className="grid gap-4 md:grid-cols-2">
            {lanes.map((lane) => (
              <div key={lane.title} className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-6 sm:p-8">
                <div className="flex flex-col gap-1">
                  <h3 className="text-xl font-bold">{lane.title}</h3>
                  <p className="hidden text-sm text-ink-muted sm:block">{lane.lead}</p>
                </div>
                <ol className="flex flex-col gap-3">
                  {lane.steps.map((s, i) => (
                    <li key={s} className="flex gap-3 text-sm leading-relaxed">
                      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-forest-50 text-xs font-semibold text-forest-800 tabular-nums">
                        {i + 1}
                      </span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/projekt">Jag vill stötta ett projekt</ButtonLink>
            <ButtonLink href="/for-foreningar" variant="secondary">
              Jag vill starta ett projekt
            </ButtonLink>
          </div>
        </section>

        <section className="flex flex-col gap-8">
          <SectionHeading eyebrow="Värdet för företagen" title="Därför går företag in, och med mer.">
            {offerLead}
          </SectionHeading>
          <ValueAreaCards compact />
        </section>

        <section className="flex flex-col gap-8">
          <SectionHeading eyebrow="Förtroende" title="Därför vågar företag och föreningar använda Avtryck" />
          <div className="grid gap-4 md:grid-cols-3">
            {trustPoints.map((t) => (
              <article key={t.title} className="flex gap-4 rounded-lg border border-line bg-surface p-4 sm:p-6">
                <t.icon className="mt-0.5 size-5 shrink-0 text-forest-700" aria-hidden />
                <div className="flex flex-col gap-1.5">
                  <h3 className="font-semibold">{t.title}</h3>
                  <p className="text-sm leading-relaxed text-ink-muted">{t.body}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <div className="grid gap-4 md:grid-cols-2">
          <section className="flex flex-col items-start gap-4 rounded-lg bg-forest-50 p-6 md:p-8">
            <span className="eyebrow">Demoflödet</span>
            <h2 className="text-2xl tracking-tight">Från idé till rapporter</h2>
            <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">
              Följ grusplanen i Backa i elva steg: idén, granskningen, Nordviks beslut, artiklarna, bygget, invigningen och rapporterna.
            </p>
            <StartFlowButton />
          </section>
          <section className="flex flex-col items-start gap-4 rounded-lg border border-line bg-surface p-6 md:p-8">
            <span className="eyebrow">För investerare och partners</span>
            <h2 className="text-2xl tracking-tight">Plattformen</h2>
            <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">
              Intäktsmodell, enhetsekonomi, skalbarhet, antaganden att validera och vägen framåt.
            </p>
            <ButtonLink href="/bakom-kulisserna" variant="secondary">
              Affärsmodellen <ArrowRight />
            </ButtonLink>
          </section>
        </div>
      </Container>
    </div>
  );
}
