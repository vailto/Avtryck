"use client";

import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Container } from "@/components/layout/container";
import { Button, ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { Stat } from "@/components/ui/stat";
import { TierMark } from "@/components/ui/tier-mark";
import { companyValue, companyValueHeadline } from "@/data/pitch";
import { MAIN_COMPANY_ID, MAIN_PROJECT_ID } from "@/data/seed/catalog";
import { companyDashboard, projectById } from "@/data/selectors";
import { useDemo, useDemoHydration } from "@/data/store";
import { formatSek, formatSekCompact } from "@/domain/money";

/** Det företaget får, med bilder på materialet. */
const deliverables = [
  {
    image: "/images/material/plakett.webp",
    alt: "Plakett i stål på stängslet vid en fotbollsplan där barn spelar",
    title: "En plakett på plats",
    body: "Vid den färdiga anläggningen står det att initiativet blev av tack vare er. Den syns för alla som använder platsen, i många år.",
  },
  {
    image: "/images/material/some.webp",
    alt: "LinkedIn-inlägg, affisch och tackkort för projektet",
    title: "Färdigt för sociala medier",
    body: "Inlägg, bilder och texter för LinkedIn och Instagram, klara att publicera när projektet startar och när det invigs.",
  },
  {
    image: "/images/material/diplom.webp",
    alt: "Projektdiplom i ram och på en laptop",
    title: "Diplom med er partnernivå",
    body: "Ett diplom för receptionen och en digital version för webben och hållbarhetsrapporten.",
  },
  {
    image: "/images/material/film.webp",
    alt: "Glada barn springer på en fotbollsplan medan ledare applåderar",
    title: "Film från invigningen",
    body: "En kort film om projektet och människorna det gör skillnad för, att visa internt och externt. Ingår från de högre partnernivåerna.",
  },
  {
    image: "/images/material/impact.webp",
    alt: "Översikt över ett projekts resultat på en laptop",
    title: "Mätbar nytta",
    body: "Besökare, ideella timmar och andra resultat, rapporterade av föreningen och tydligt märkta som förväntade, rapporterade, uppmätta eller verifierade.",
  },
  {
    image: "/images/material/slutrapport.webp",
    alt: "Slutrapport, pressmaterial och pressmeddelande",
    title: "Slutrapport och pressmaterial",
    body: "Före och efter, resultat och citat. Underlag för hållbarhetsrapporten och för lokalpressen.",
  },
];

const steps = [
  { title: "Välj ett projekt", body: "Filtrera på ort och fokusområde. Alla projekt är granskade av Avtryck." },
  { title: "Välj partnernivå", body: "Nivån avgör er synlighet. Inga pengar dras förrän projektets grundnivå är nådd." },
  { title: "Följ arbetet", body: "Uppdateringar, delmål och resultat samlas i er översikt." },
  { title: "Berätta om det", body: "Rapporter om nyttan och pengarna, material att dela och en uppföljning efter tre år." },
];

export function ForCompanies() {
  const hydrated = useDemoHydration();
  const router = useRouter();
  const { dataset, today, setPersona, setTourId } = useDemo();
  const main = projectById(dataset, MAIN_PROJECT_ID)!;
  const nordvik = companyDashboard(dataset, MAIN_COMPANY_ID, today);

  const showDashboard = () => {
    setPersona({ role: "company", companyId: MAIN_COMPANY_ID });
    setTourId(null);
    router.push("/foretag");
  };

  return (
    <div className={hydrated ? "" : "opacity-0"}>
      <section className="border-b border-line">
        <Container className="grid gap-12 py-16 md:grid-cols-[1fr_1.1fr] md:py-20">
          <div className="flex flex-col justify-center gap-6">
            <span className="eyebrow">För företag</span>
            <h1 className="text-4xl leading-tight tracking-tight text-balance md:text-5xl">Gör skillnad där ni finns. Och visa det.</h1>
            <p className="max-w-lg text-lg leading-relaxed text-ink-muted">
              Finansiera konkreta projekt i era kommuner. Ni ser exakt vart pengarna går och vad de leder till, och ni får material som berättar det för kunder,
              medarbetare och partners.
            </p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/projekt" size="lg">
                Hitta projekt att backa <ArrowRight />
              </ButtonLink>
              <Button size="lg" variant="secondary" onClick={showDashboard}>
                Se ett företags översikt
              </Button>
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/foto/foretag.webp"
            alt="Två företagsrepresentanter vid plaketten intill en fotbollsplan som deras företag har varit med och finansierat"
            className="aspect-[16/10] w-full rounded-xl object-cover"
          />
        </Container>
      </section>

      <Container className="flex flex-col gap-20 py-16">
        <section className="flex flex-col gap-8">
          <SectionHeading eyebrow="Det här får ni" title={companyValueHeadline} />
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {companyValue.map((v, i) => (
              <li key={v.title} className="flex flex-col gap-2 border-t-2 border-forest-700 pt-4">
                <span className="text-xs text-ink-subtle tabular-nums">{i + 1}</span>
                <h3 className="font-semibold">{v.title}</h3>
                <p className="text-sm leading-relaxed text-ink-muted">{v.body}</p>
                {v.href && (
                  <Link href={v.href} className="text-sm text-forest-700 underline">
                    {v.linkLabel}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </section>

        <section className="flex flex-col gap-8">
          <SectionHeading eyebrow="Materialet" title="Ert engagemang syns, länge">
            Allt material tas fram ur projektets egna data, så siffrorna stämmer alltid med det som faktiskt hänt.
          </SectionHeading>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
            {deliverables.map((d) => (
              <article key={d.title} className="flex flex-col overflow-hidden rounded-lg border border-line bg-surface">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={d.image} alt={d.alt} className="aspect-[16/10] w-full object-cover" loading="lazy" />
                <div className="flex flex-col gap-2 p-3 sm:p-6">
                  <h3 className="text-sm leading-snug font-semibold sm:text-base sm:leading-normal">{d.title}</h3>
                  <p className="hidden text-sm leading-relaxed text-ink-muted sm:block">{d.body}</p>
                </div>
              </article>
            ))}
          </div>
          <p className="text-xs text-ink-subtle">Exempelbilder. Namn, nivåer och datum kan skilja sig från demons data.</p>
        </section>

        <section className="grid items-center gap-8 rounded-lg bg-forest-900 p-6 text-white sm:p-10 md:grid-cols-[1.2fr_1fr]">
          <div className="flex flex-col gap-4">
            <span className="eyebrow text-[#c9e0cc]">Ekonomiskt underlag</span>
            <h2 className="text-2xl leading-tight tracking-tight sm:text-3xl">En rapport som ekonomichefen och revisorn kan använda</h2>
            <p className="leading-relaxed text-white/75">
              Varje motprestation är bestämd i förväg, värderad med en öppen metod och dokumenterad när den levereras. Ni får kostnad, marknadsvärde, förslag på
              kontering och periodisering, bilagor och samhällsnytta i en rapport.
            </p>
            <div>
              <ButtonLink href="/for-foretag/exempelrapport" variant="accent">
                Se exempelrapporten <ArrowRight />
              </ButtonLink>
            </div>
          </div>
          <ul className="flex flex-col gap-2 text-sm">
            {["Kostnad mot motprestationernas marknadsvärde", "Underlag för bokföring, moms och periodisering", "Klickbara bilagor: avtal, fakturor och leveranser", "Samhällsnytta märkt med hur säker den är"].map((t) => (
              <li key={t} className="flex items-start gap-2 rounded-md bg-white/10 p-3">
                <Check className="mt-0.5 size-4 shrink-0 text-[#c9e0cc]" aria-hidden /> {t}
              </li>
            ))}
          </ul>
        </section>

        <section className="grid gap-10 md:grid-cols-[1fr_1.2fr]">
          <SectionHeading eyebrow="Partnernivåer" title="Välj hur synliga ni vill vara">
            Varje projekt har egna nivåer. Så här ser de ut för {main.name}.
          </SectionHeading>
          <ul className="flex flex-col divide-y divide-line rounded-lg border border-line bg-surface">
            {[...main.tiers].reverse().map((t) => (
              <li key={t.id} className="flex flex-col gap-2 p-5">
                <div className="flex items-baseline justify-between gap-4">
                  <TierMark tone={t.tone} name={t.name} />
                  <span className="tabular text-sm font-medium">{formatSek(t.amountOre)}</span>
                </div>
                <ul className="flex flex-col gap-1">
                  {t.benefits.map((b) => (
                    <li key={b} className="flex gap-2 text-sm text-ink-muted">
                      <Check className="mt-0.5 size-3.5 shrink-0 text-forest-700" aria-hidden />
                      {b}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col gap-8">
          <SectionHeading eyebrow="Så går det till" title="Fyra steg från val till invigning" />
          <ol className="grid gap-4 md:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.title} className="flex flex-col gap-2 border-t-2 border-forest-700 pt-4">
                <span className="text-xs text-ink-subtle tabular-nums">Steg {i + 1}</span>
                <h3 className="font-semibold">{s.title}</h3>
                <p className="hidden text-sm leading-relaxed text-ink-muted sm:block">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="flex flex-col gap-8 rounded-lg border border-line bg-surface p-8 md:p-10">
          <SectionHeading eyebrow="Exempel" title={`Så ser det ut för ${nordvik.company.name}`}>
            Översikten samlar alla projekt ni backat, hur de ligger till och vad de har gett.
          </SectionHeading>
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            <Stat size="lg" value={formatSekCompact(nordvik.totalOre)} label="Total finansiering" />
            <Stat size="lg" value={nordvik.projectCount} label="Backade projekt" />
            <Stat size="lg" value={nordvik.completed} label="Genomförda" />
            <Stat size="lg" value={nordvik.municipalities} label="Kommuner" />
          </div>
          <div className="flex flex-wrap gap-3">
            <Button onClick={showDashboard}>
              Öppna översikten <ArrowRight />
            </Button>
            <ButtonLink href="/referenscase" variant="secondary">
              Se referenscase <ArrowRight />
            </ButtonLink>
          </div>
        </section>
      </Container>
    </div>
  );
}
