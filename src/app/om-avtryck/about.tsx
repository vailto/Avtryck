import { ArrowRight } from "lucide-react";
import { Container } from "@/components/layout/container";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { aboutSteps, trustPoints, whySources } from "@/data/about";

/** Om Avtryck för föreningar, företag och alla andra: varför Avtryck finns, hur det fungerar och varför det går att lita på. */
export function About() {
  return (
    <div>
      <section className="border-b border-line">
        <Container className="flex flex-col gap-6 py-16 md:py-20">
          <span className="eyebrow">Om Avtryck</span>
          <h1 className="max-w-3xl text-4xl leading-tight tracking-tight text-balance md:text-5xl">
            Lokala idéer ska bli platser att gå till.
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-ink-muted">
            Avtryck kopplar ihop föreningar som vill bygga något i sitt område med företag i närheten som vill bidra, och följer upp vad det blev.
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

      <Container className="flex flex-col gap-14 py-12 sm:gap-20 sm:py-16">
        <section className="flex flex-col gap-8">
          <SectionHeading eyebrow="Så fungerar det" title="Från idé till plats som används" />
          <ol className="grid gap-4 md:grid-cols-4">
            {aboutSteps.map((step, i) => (
              <li key={step.title} className="flex flex-col gap-2 border-t-2 border-forest-700 pt-4">
                <span className="text-xs text-ink-subtle tabular-nums">Steg {i + 1}</span>
                <h3 className="font-semibold">{step.title}</h3>
                <p className="hidden text-sm leading-relaxed text-ink-muted sm:block">{step.body}</p>
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/projekt">Jag vill stötta ett projekt</ButtonLink>
            <ButtonLink href="/for-foreningar" variant="secondary">
              Jag vill starta ett projekt
            </ButtonLink>
          </div>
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

        <section className="flex flex-col items-start gap-4 rounded-lg border border-line bg-surface p-6 md:p-8">
          <span className="eyebrow">För investerare och partners</span>
          <h2 className="text-2xl tracking-tight">Affären bakom Avtryck</h2>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">
            Hur Avtryck tjänar pengar, vad avgiften täcker, hur varje projekt sprider plattformen och vägen framåt.
          </p>
          <ButtonLink href="/bakom-kulisserna" variant="secondary">
            Bakom kulisserna <ArrowRight />
          </ButtonLink>
        </section>
      </Container>
    </div>
  );
}
