"use client";

import { ArrowRight, Check, Download, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { Container } from "@/components/layout/container";
import { CtaBand } from "@/components/marketing/blocks";
import { ValueAreaCards } from "@/components/marketing/value-areas";
import { TierMatrix } from "@/components/offer/tier-matrix";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { Stat } from "@/components/ui/stat";
import { impactReport, VERIFY_PATH } from "@/data/impact-report";
import {
  offerContrast,
  offerHeadline,
  offerLead,
  premiumPackage,
} from "@/data/offer";
import { MAIN_COMPANY_ID, MAIN_PROJECT_ID } from "@/data/seed/catalog";
import { generateDataset } from "@/data/seed/generate";
import { companyDashboard, projectById } from "@/data/selectors";
import { exampleCustomerFacts, sponsorReport } from "@/data/sponsor-report";
import { useDemo, useDemoHydration } from "@/data/store";
import { formatPercent, formatSek, formatSekCompact } from "@/domain/money";

/** Material för fysisk exponering, sociala medier och film. Rapporterna visas för sig, med de riktiga sidorna. */
const material = [
  {
    image: "/images/material/plakett.webp",
    alt: "Plakett i stål på stängslet vid en fotbollsplan där barn spelar",
    title: "Plakett och skylt på plats",
    body: "Logotyp på plaketten från Silver. Från Gold en egen skylt, så länge avtalet med markägaren gäller. I Backa tio år.",
  },
  {
    image: "/images/material/some.webp",
    alt: "LinkedIn-inlägg, affisch och tackkort för projektet",
    title: "Färdiga inlägg och pressmaterial",
    body: "Inlägg och bilder för LinkedIn och Instagram, inlägg där Avtryck taggar er och ett pressmeddelande med faktaruta.",
  },
  {
    image: "/images/material/film.webp",
    alt: "Glada barn springer på en fotbollsplan medan ledare applåderar",
    title: "Artiklar, foton och film",
    body: "Från Gold en artikelserie före, under och efter bygget, professionella foton och film från invigningen, med rätt att använda dem.",
  },
  {
    image: "/images/material/diplom.webp",
    alt: "Projektdiplom i ram och på en laptop",
    title: "Diplom och partnermärke",
    body: "Digitalt diplom och partnermärke för webben på alla nivåer, och ett fysiskt diplom för receptionen från Gold.",
  },
];

/** Hur värdet kommer över tid, från beslutet till sista uppföljningen. */
const timeline = [
  {
    when: "Före beslutet",
    what: "Ni väljer ett granskat projekt och ser exakt vad nivån ger. Motprestationerna värderas i avtalet.",
  },
  {
    when: "Under insamlingen",
    what: "Inga pengar dras förrän grundnivån är nådd. Då börjar den digitala exponeringen och översikten.",
  },
  {
    when: "Under bygget",
    what: "Artikelserie och inlägg där ni taggas vid varje milstolpe. Leveranserna bockas av i översikten.",
  },
  {
    when: "Vid invigningen",
    what: "Skylt och plakett, foton och film, pressmaterial, Impact Report, certifikat och ekonomirapport.",
  },
  {
    when: "År 1–3",
    what: "Effektuppföljning: alla får treårsuppföljningen, och med premiumpaketet en uppdaterad Impact Report varje år.",
  },
  {
    when: "Efter tre år",
    what: "Skylten sitter kvar så länge avtalet gäller. Resultatet finns kvar i er översikt och på er partnerprofil.",
  },
];

export function ForCompanies() {
  const hydrated = useDemoHydration();
  const router = useRouter();
  const { dataset, today, setPersona, setTourId } = useDemo();
  const main = projectById(dataset, MAIN_PROJECT_ID)!;
  const nordvik = companyDashboard(dataset, MAIN_COMPANY_ID, today);
  // Exemplet räknas ur demons utgångsdata, precis som rapporterna, så att siffrorna är desamma.
  const { report, impact } = useMemo(() => {
    const d = generateDataset();
    return { report: sponsorReport(d), impact: impactReport(d) };
  }, []);
  const ex = report ? exampleCustomerFacts(report) : null;
  const goldTier = main.tiers.find((t) => t.tone === "gold");

  const showDashboard = () => {
    setPersona({ role: "company", companyId: MAIN_COMPANY_ID });
    setTourId(null);
    router.push("/foretag");
  };

  return (
    <div className={hydrated ? "" : "opacity-0"}>
      {/* 1. Värdeerbjudandet */}
      <section className="border-b border-line">
        <Container className="grid gap-12 py-16 md:grid-cols-[1fr_1.1fr] md:py-20">
          <div className="flex flex-col justify-center gap-6">
            <span className="eyebrow">För företag</span>
            <h1 className="text-4xl leading-tight tracking-tight text-balance md:text-5xl">
              {offerHeadline}
            </h1>
            <p className="max-w-lg text-lg leading-relaxed text-ink-muted">
              {offerLead}
            </p>
            <p className="hidden max-w-lg text-sm leading-relaxed text-ink-subtle sm:block">
              {offerContrast}
            </p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/projekt" size="lg">
                Hitta projekt att finansiera <ArrowRight />
              </ButtonLink>
              <ButtonLink href="#rapporter" size="lg" variant="secondary">
                Se rapporterna
              </ButtonLink>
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
        {/* 2. De fyra kundvärdena */}
        <section id="varden" className="flex flex-col gap-8">
          <SectionHeading
            eyebrow="Det här får ni"
            title="Fyra värden i ett paket"
          >
            Samma fyra områden gäller i varje projekt, på projektsidan, i
            avtalet, i er översikt och i rapporterna.
          </SectionHeading>
          <ValueAreaCards />
        </section>

        {/* 3. Konkret exempel */}
        {ex && (
          <section
            id="exempel"
            className="grid gap-8 rounded-lg border border-line bg-surface p-6 sm:p-10 lg:grid-cols-[1fr_1.3fr]"
          >
            <div className="flex flex-col gap-4">
              <span className="flex flex-wrap items-center gap-2">
                <span className="eyebrow">Exempel från Backa</span>
                <Badge tone="outline">Illustrativt exempel</Badge>
              </span>
              <h2 className="text-2xl leading-tight tracking-tight sm:text-3xl">
                {ex.company.name} och {ex.projectName}
              </h2>
              <p className="leading-relaxed text-ink-muted">
                Ett lokalt byggföretag finansierar{" "}
                {formatSek(ex.sponsorshipOre)} av planen,{" "}
                {formatPercent(ex.share, 1)} av finansieringen, på Gold-nivå och
                köper premiumpaketet för {formatSek(ex.premiumOre)}. Det här är
                vad de får, med samma siffror som i rapporterna.
              </p>
              <p className="text-xs leading-relaxed text-ink-subtle">
                Företaget är påhittat och marknadsvärdena är illustrativa. Gold
                är{" "}
                {goldTier
                  ? formatSek(goldTier.amountOre)
                  : "nivåns lägsta belopp"}{" "}
                på Backaplanen; exemplet bidrar med mer. Avtryck garanterar inte
                avdragsrätt.
              </p>
              <div className="flex flex-wrap gap-2">
                <ButtonLink href="/for-foretag/exempelrapport" size="sm">
                  Ekonomirapporten <ArrowRight />
                </ButtonLink>
                <ButtonLink
                  href="/for-foretag/impact-report"
                  size="sm"
                  variant="secondary"
                >
                  Impact Report
                </ButtonLink>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-4">
              <Fact label="Företagets kostnad" value={formatSek(ex.costOre)} />
              <Fact
                label="Marknadsvärde, illustrativt"
                value={formatSek(ex.marketValueOre)}
              />
              <Fact
                label="Mervärde, illustrativt"
                value={`${Math.round(ex.surplusShare * 100)} %`}
              />
              <Fact
                label="Fysisk exponering"
                value={`${ex.signYears} år`}
                hint="Skylt enligt exempelavtalet"
              />
              <Fact
                label="Digital exponering"
                value={`${ex.digitalYears} år`}
              />
              <Fact
                label="Effektuppföljning"
                value={`Årligen i ${ex.followUpYears} år`}
                hint="Premiumpaketet"
              />
              <Fact
                label="Samhällsnytta"
                value={
                  impact
                    ? `~${Math.round(impact.hours).toLocaleString("sv-SE")} timmar`
                    : "Dokumenterad"
                }
                hint="Aktivitetstimmar per år, uppskattat"
              />
              <Fact
                label="Certifiering"
                value="Avtryck Certified"
                hint="Verifierad medverkan"
              />
            </dl>
          </section>
        )}

        {/* 4. Rapporter och certifiering */}
        <section id="rapporter" className="flex flex-col gap-8">
          <SectionHeading
            eyebrow="Rapporter och certifiering"
            title="Det här är vad ni faktiskt får"
          >
            Två färdiga rapporter och ett certifikat, här för exemplet i Backa.
            Öppna och läs hela rapporterna, och spara dem som PDF.
          </SectionHeading>
          <div className="grid gap-6 lg:grid-cols-3">
            <ReportCard
              image="/images/rapporter/ekonomirapport-preview.webp"
              alt="Tre sidor ur ekonomirapporten: framsidan, den ekonomiska sammanfattningen och motprestationerna med värdering"
              eyebrow="Ekonomi & affärsnytta"
              title="Ekonomirapport"
              body="Vad ni betalat, vad motprestationerna är värda, bokförings- och revisionsunderlag, periodisering och underlag för bedömning av avdragsrätt. Sex sidor med klickbara bilagor."
              href="/for-foretag/exempelrapport"
            />
            <ReportCard
              image="/images/rapporter/impactrapport-preview.webp"
              alt="Tre sidor ur Avtryck Impact Report: framsidan, hållbarhetsmålen och certifikatet"
              eyebrow="Hållbarhet & samhällsnytta"
              title="Avtryck Impact Report"
              body="Behovet, förändringen, vad som är mätt och uppskattat, kopplingen till globala, nationella och kommunala mål, och färdiga texter för hållbarhetsredovisningen."
              href="/for-foretag/impact-report"
            />
            <article className="flex flex-col overflow-hidden rounded-lg border border-line bg-surface">
              <Link href={VERIFY_PATH} className="relative block aspect-[16/9] bg-sand-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/rapporter/certifikat.webp"
                  alt="Certifikatet Avtryck Certified för Sörbacka Bygg & Service AB och Konstgräsplan i Backa, ur Impact Report"
                  className="absolute inset-0 m-auto max-h-[86%] max-w-[90%] rounded-sm border border-[#c9b98f] shadow-soft"
                  loading="lazy"
                />
              </Link>
              <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
                <span className="eyebrow">Hållbarhet & samhällsnytta</span>
                <h3 className="text-lg font-semibold">Avtryck Certified</h3>
                <p className="text-sm leading-relaxed text-ink-muted">
                  Bygger på verifierad medverkan, genomfört projekt och
                  uppföljning, inte på beloppet. Varje certifikat har en publik
                  verifieringssida. Avtrycks egen modell, inte en ackrediterad
                  eller oberoende certifiering.
                </p>
                <div className="mt-auto flex flex-wrap gap-2 pt-1">
                  <ButtonLink href="/for-foretag/avtryck-certified" size="sm">
                    Så fungerar certifieringen <ArrowRight />
                  </ButtonLink>
                  <ButtonLink href={VERIFY_PATH} size="sm" variant="secondary">
                    <ShieldCheck /> Verifiera
                  </ButtonLink>
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* 5. Marknadsföring och exponering */}
        <section id="material" className="flex flex-col gap-8">
          <SectionHeading
            eyebrow="Marknadsföring & exponering"
            title="Ert engagemang syns, på plats och i era kanaler"
          >
            Materialet tas fram ur projektets egna uppgifter, så att siffrorna
            alltid stämmer med det som hänt.
          </SectionHeading>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {material.map((d) => (
              <article
                key={d.title}
                className="flex flex-col overflow-hidden rounded-lg border border-line bg-surface"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={d.image}
                  alt={d.alt}
                  className="aspect-[16/10] w-full object-cover"
                  loading="lazy"
                />
                <div className="flex flex-col gap-2 p-3 sm:p-5">
                  <h3 className="text-sm leading-snug font-semibold sm:text-base sm:leading-normal">
                    {d.title}
                  </h3>
                  <p className="hidden text-sm leading-relaxed text-ink-muted sm:block">
                    {d.body}
                  </p>
                </div>
              </article>
            ))}
          </div>
          <p className="text-xs text-ink-subtle">
            Exempelbilder. Namn, nivåer och datum kan skilja sig från demons
            data.
          </p>
        </section>

        {/* 6. Partnernivåerna */}
        <section id="nivaer" className="flex flex-col gap-8">
          <SectionHeading
            eyebrow="Partnernivåer"
            title="Vad som ingår på varje nivå"
          >
            Grundpaketet ingår alltid. Högre nivåer ger mer marknadsföring och
            exponering. Exemplet är {main.name}; varje projekt har egna belopp.
          </SectionHeading>
          <TierMatrix tiers={main.tiers} terms={main.placeTerms} />
          <div className="grid gap-4 md:grid-cols-3">
            <Note title="Grundpaketet, alla nivåer">
              Granskat projekt, avtal, ekonomiskt grundunderlag, översikt med
              leveransuppföljning, Impact Report, certifiering och
              treårsuppföljning.
            </Note>
            <Note title={premiumPackage.name}>
              {premiumPackage.body} {premiumPackage.priceNote}
            </Note>
            <Note title="Certifieringen köps inte">
              Avtryck Certified beror på verifierad medverkan, genomförande och
              uppföljning. Ett företag på Bronze kan nå samma nivå som en Main
              Partner.
            </Note>
          </div>
        </section>

        {/* 7. Värde över tid */}
        <section className="flex flex-col gap-8">
          <SectionHeading
            eyebrow="Värde över tid"
            title="Från beslutet till sista uppföljningen"
          />
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            {timeline.map((s) => (
              <li
                key={s.when}
                className="flex flex-col gap-2 border-t-2 border-forest-700 pt-4"
              >
                <h3 className="font-semibold">{s.when}</h3>
                <p className="text-sm leading-relaxed text-ink-muted">
                  {s.what}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* 8. Företagets samlade översikt */}
        <section
          id="oversikt"
          className="flex flex-col gap-8 rounded-lg border border-line bg-surface p-6 sm:p-10"
        >
          <SectionHeading
            eyebrow="Enkelhet & uppföljning"
            title={`Allt på ett ställe, som för ${nordvik.company.name}`}
          >
            Översikten visar alla projekt ni finansierat, vad ni har fått, vad
            som återstår att leverera och vad projekten har gett.
          </SectionHeading>
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            <Stat
              size="lg"
              value={formatSekCompact(nordvik.totalOre)}
              label="Total finansiering"
            />
            <Stat
              size="lg"
              value={nordvik.projectCount}
              label="Finansierade projekt"
            />
            <Stat
              size="lg"
              value={nordvik.deliveries.delivered}
              label="Levererade motprestationer"
            />
            <Stat
              size="lg"
              value={nordvik.deliveries.ongoing + nordvik.deliveries.upcoming}
              label="Löpande eller kvar att leverera"
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <Button onClick={showDashboard}>
              Öppna översikten <ArrowRight />
            </Button>
            <ButtonLink href="/referenscase" variant="secondary">
              Se genomförda projekt <ArrowRight />
            </ButtonLink>
          </div>
        </section>
      </Container>

      {/* 9. Hitta projekt */}
      <CtaBand
        title="Hitta ett projekt nära er"
        body="Alla projekt är granskade av Avtryck. Filtrera på ort och område, och se exakt vad varje nivå ger innan ni bestämmer er."
      >
        <ButtonLink href="/projekt" size="lg" variant="inverted">
          Hitta projekt att finansiera <ArrowRight />
        </ButtonLink>
      </CtaBand>
    </div>
  );
}

function Fact({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs text-ink-muted">{label}</dt>
      <dd className="tabular text-lg leading-snug font-semibold tracking-tight sm:text-xl">
        {value}
      </dd>
      {hint && <dd className="text-xs text-ink-subtle">{hint}</dd>}
    </div>
  );
}

function ReportCard({
  image,
  alt,
  eyebrow,
  title,
  body,
  href,
}: {
  image: string;
  alt: string;
  eyebrow: string;
  title: string;
  body: string;
  href: string;
}) {
  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-line bg-surface">
      <Link href={href} className="block bg-sand-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image}
          alt={alt}
          className="aspect-[16/9] w-full object-cover"
          loading="lazy"
        />
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
        <span className="eyebrow">{eyebrow}</span>
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="text-sm leading-relaxed text-ink-muted">{body}</p>
        <div className="mt-auto flex flex-wrap gap-2 pt-1">
          <ButtonLink href={href} size="sm">
            Läs hela rapporten <ArrowRight />
          </ButtonLink>
          <ButtonLink href={`${href}?pdf=1`} size="sm" variant="secondary">
            <Download /> Spara som PDF
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}

function Note({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-lg bg-sand-50 p-5 text-sm">
      <h3 className="flex items-center gap-2 font-semibold">
        <Check className="size-4 text-forest-700" aria-hidden /> {title}
      </h3>
      <p className="leading-relaxed text-ink-muted">{children}</p>
    </div>
  );
}
