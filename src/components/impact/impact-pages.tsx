"use client";

import { Check, Circle, Quote } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { CompanyMark } from "@/components/report/report-pages";
import { EvidenceBadge, Kpi, Note, PageTitle, Table } from "@/components/report/report-ui";
import {
  agreement,
  assumptions,
  CERTIFICATE_ID,
  CERTIFIED_AT,
  certLevelName,
  certLevels,
  communicationTexts,
  company,
  COMPLETED_AT,
  evidence,
  followUpTimeline,
  globalGoals,
  IMPACT_REPORT_DATE,
  IMPACT_REPORT_ID,
  localGoals,
  nationalGoals,
  NEXT_FOLLOW_UP,
  sources,
  SOURCES_CHECKED_AT,
  unverified,
  VERIFY_PATH,
  type Goal,
  type ImpactReportData,
} from "@/data/impact-report";
import { backaFollowUp } from "@/data/journey";
import { evidenceHelp, evidenceLabel } from "@/data/sponsor-report";
import { formatPercent, formatSek } from "@/domain/money";
import { cn } from "@/lib/cn";
import { formatDate, formatNumber } from "@/lib/format";
import { ImpactCertificate } from "./certified";
import { GoalTile, ImpactFooter, ImpactPage, SourceLink, StrengthBadge } from "./impact-ui";

const goalNumbers = globalGoals.map((g) => Number(g.code.split(".")[0])).sort((a, b) => a - b);

/* 1. Framsida */
export function ImpactCover({ x }: { x: ImpactReportData }) {
  const { r } = x;
  return (
    <section
      id="effekt-sida-1"
      aria-label="Sida 1: Framsida"
      className="report-page mx-auto flex w-full max-w-[210mm] flex-col overflow-hidden rounded-lg bg-forest-900 text-white shadow-soft sm:min-h-[297mm]"
    >
      <div className="relative h-[44%] min-h-56 sm:min-h-[125mm]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/foto/invigning.webp" alt="Invigningen av en upprustad plan, med barn, föräldrar och föreningens ledare" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-forest-900/60 via-forest-900/10 to-forest-900" />
        <div className="relative flex items-start justify-between gap-4 p-5 sm:p-[14mm]">
          <Logo inverted className="h-8" />
          <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-medium backdrop-blur">Exempelrapport · illustrativa värden</span>
        </div>
      </div>
      <div className="flex flex-1 flex-col justify-between gap-8 p-5 sm:px-[14mm] sm:pb-[12mm]">
        <div className="flex flex-col gap-3">
          <span className="eyebrow text-[#c9e0cc]">Avtryck Impact Report</span>
          <h1 className="text-[32px] leading-[1.1] sm:text-[42px]">Dokumenterad samhällsnytta</h1>
          <p className="max-w-[150mm] text-[15px] text-white/80">
            Vilket avtryck {company.name} har gjort genom att finansiera upprustningen av grusplanen i Backa: behovet, förändringen, vad som är mätt och vad som är
            uppskattat, kopplingen till hållbarhetsmål och hur projektet följs upp.
          </p>
        </div>
        <dl className="grid grid-cols-3 gap-3 border-y border-white/15 py-4">
          {[
            ["Er finansiering", formatSek(agreement.sponsorshipOre)],
            ["Aktivitetstimmar per år", `~${formatNumber(x.hours)}`],
            ["Certifieringsnivå", x.level ? certLevelName[x.level].replace("Avtryck ", "") : "–"],
          ].map(([k, v]) => (
            <div key={k} className="flex flex-col gap-1">
              <dt className="text-[11px] text-white/60">{k}</dt>
              <dd className="display-number text-[20px] sm:text-[24px]">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4 rounded-lg bg-white p-4 text-ink">
            <CompanyMark />
            <span className="text-[12px] text-ink-muted">
              i samarbete med <span className="font-semibold text-ink">{r.organizationName}</span>
            </span>
          </div>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-[12px] sm:grid-cols-4">
            {[
              ["Rapport-ID", IMPACT_REPORT_ID],
              ["Rapportdatum", formatDate(IMPACT_REPORT_DATE)],
              ["Certifikat", CERTIFICATE_ID],
              ["Projekt", agreement.projectNo],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-white/60">{k}</dt>
                <dd className="tabular font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <ImpactFooter n={1} inverted />
    </section>
  );
}

/* 2. Sammanfattning */
export function ImpactSummary({ x }: { x: ImpactReportData }) {
  const { r } = x;
  return (
    <ImpactPage n={2} section="Sammanfattning">
      <PageTitle
        eyebrow="1 · Företagets avtryck"
        title="En lerig grusplan blev en plats där barnen spelar klart"
        lead={`${company.name} finansierade ${formatSek(agreement.sponsorshipOre)} av upprustningen av grusplanen mellan husen i Backa. Tillsammans med ${r.organizationName}, de boende och övriga finansiärer har ni möjliggjort en kostnadsfri plan för spontanidrott som är öppen för alla.`}
      />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Kpi strong value={formatSek(agreement.sponsorshipOre)} label="Er finansiering" sub={`${formatPercent(r.companyShare, 1)} av projektet`} />
        <Kpi value={formatSek(r.projectFinancingOre)} label="Projektets finansiering" sub="Från flera företag" />
        <Kpi value={`${backaFollowUp.usage.estimated.figure}`} label="Besök i månaden" sub="Uppskattat, okt 2027" />
        <Kpi value={`~${formatNumber(x.hours)}`} label="Aktivitetstimmar per år" sub="Uppskattat" />
        <Kpi value="1 300 m²" label="Ny yta för spontanidrott" sub="Verifierat vid besiktning" />
        <Kpi value="0 kr" label="Kostnad för användaren" sub="Ingen bokning eller medlemskap" />
        <Kpi value={`${assumptions.lifetimeYears.join("–")} år`} label="Förväntad livslängd" sub="Enligt offert" />
        <Kpi value="3 år" label="Årlig uppföljning" sub="Till och med juni 2030" />
      </div>
      <div className="grid gap-5 sm:grid-cols-[1fr_190px]">
        <div className="flex flex-col gap-2">
          <h3 className="text-[15px] font-semibold">Det här har ni möjliggjort</h3>
          <ul className="flex flex-col gap-1.5">
            {["En ny, kostnadsfri yta för spontanidrott mitt i ett bostadsområde, spelbar också efter regn.", "Barn som förut fick kliva av föreningens bokade plan har nu en egen plats att spela på.", "Ett lokalt partnerskap mellan företag, en ideell förening, de boende och staden som markägare.", "Uppföljning i tre år, så att nyttan dokumenteras och inte bara utlovas."].map((t) => (
              <li key={t} className="flex gap-2">
                <Check className="mt-1 size-3.5 shrink-0 text-forest-700" aria-hidden />
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col items-start gap-2 rounded-md bg-sand-50 p-3">
          <span className="text-[11px] font-medium text-ink-muted">Bidrar till FN:s mål</span>
          <div className="flex flex-wrap gap-1.5">
            {goalNumbers.map((g) => (
              <GoalTile key={g} n={g} size="sm" />
            ))}
          </div>
          <span className="text-[11px] text-ink-muted">Se sida 5 för delmål och underlag.</span>
        </div>
      </div>
      <div className="mt-auto flex flex-col gap-2">
        <h3 className="text-[13px] font-semibold">Så läser du rapporten</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          {(Object.keys(evidenceHelp) as (keyof typeof evidenceHelp)[]).map((k) => (
            <div key={k} className="flex items-start gap-2 text-[11.5px]">
              <EvidenceBadge level={k} />
              <span className="text-ink-muted">{evidenceHelp[k]}</span>
            </div>
          ))}
        </div>
        <p className="text-[11px] text-ink-muted">Resultaten gäller projektet som helhet, som flera företag har finansierat tillsammans. De är inte ert företags ensamma förtjänst.</p>
      </div>
    </ImpactPage>
  );
}

/* 3. Bakgrund, behov och förändring */
export function ImpactStory({ x }: { x: ImpactReportData }) {
  const ba = x.r.beforeAfter;
  return (
    <ImpactPage n={3} section="Bakgrund och förändring">
      <PageTitle eyebrow="2 · Bakgrund, behov och förändring" title={backaFollowUp.question} />
      {ba && (
        <div className="grid grid-cols-2 gap-3">
          {[
            ["Före", ba.before],
            ["Efter", ba.after],
          ].map(([label, img]) => (
            <figure key={label as string} className="relative overflow-hidden rounded-md">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={(img as { src: string }).src} alt={(img as { alt: string }).alt} className="aspect-[4/3] w-full object-cover" />
              <figcaption className="absolute top-2 left-2 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-semibold">{label as string}</figcaption>
            </figure>
          ))}
          <p className="col-span-2 -mt-1 text-[10.5px] text-ink-subtle">Illustration av demoprojektet i Backa, samma utsnitt före bygget och efter invigningen.</p>
        </div>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-3">
          <div>
            <h3 className="text-[13px] font-semibold">Före projektet</h3>
            <p className="text-ink-muted">
              Kvarnbackens IF har en konstgräsplan som är bokad för lagens träningar. När träningen börjar får barnen som spelar spontant kliva av. Grusplanen mellan
              husen blev lerig när det regnade, hade bara ett mål och bollen rullade ut på gångvägen.
            </p>
          </div>
          <div>
            <h3 className="text-[13px] font-semibold">Behovet</h3>
            <p className="text-ink-muted">{backaFollowUp.goal}</p>
          </div>
          <div>
            <h3 className="text-[13px] font-semibold">Målgrupper</h3>
            <p className="text-ink-muted">Barn och unga som bor i området, deras familjer och äldre ungdomar på kvällarna. Planen är öppen för alla.</p>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <div>
            <h3 className="text-[13px] font-semibold">Förändringen</h3>
            <ul className="list-disc pl-4 text-ink-muted">
              {backaFollowUp.built.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-[13px] font-semibold">Er finansiering</h3>
            <p className="text-ink-muted">
              Projektet kunde byggas först när grundnivån var finansierad. Er insats på {formatSek(agreement.sponsorshipOre)} var en av de finansieringar som tog
              projektet dit.
            </p>
          </div>
          <blockquote className="flex gap-2 rounded-md bg-forest-50 p-3">
            <Quote className="size-4 shrink-0 text-forest-700" aria-hidden />
            <span className="flex flex-col gap-1">
              <span className="italic">{backaFollowUp.after.short}</span>
              <span className="text-[11px] text-ink-muted">Sara Lindqvist, projektledare, Kvarnbackens IF · Exempelcitat, påhittat för demon</span>
            </span>
          </blockquote>
        </div>
      </div>
    </ImpactPage>
  );
}

/* 4. Mätbar samhällsnytta */
export function ImpactMeasured({ x }: { x: ImpactReportData }) {
  const qualitative = [
    ["Ökad möjlighet till fysisk aktivitet", "estimated"],
    ["Förbättrad tillgång till spontanidrott", "verified"],
    ["Inkludering oavsett ekonomiska förutsättningar", "verified"],
    ["Stärkt lokalt föreningsliv", "measured"],
    ["Social gemenskap och meningsfull fritid", "expected"],
    ["Möjlig ökad trygghet och trivsel i området", "expected"],
  ] as const;
  return (
    <ImpactPage n={4} section="Mätbar samhällsnytta">
      <PageTitle
        eyebrow="3 · Mätbar samhällsnytta"
        title="Vad som är gjort, mätt och uppskattat"
        lead="Varje uppgift är märkt med hur säker den är. Förväntade långsiktiga effekter redovisas för sig och räknas aldrig som resultat."
      />
      <Table>
        <thead>
          <tr>
            <th>Nyckeltal</th>
            <th>År 1</th>
            <th>Prognos 3 år</th>
            <th>Underlag</th>
          </tr>
        </thead>
        <tbody>
          {x.figures.map((f) => (
            <tr key={f.label} className="align-top">
              <td className="font-medium">{f.label}</td>
              <td className="tabular whitespace-nowrap">{f.year1}</td>
              <td className="tabular">{f.threeYears}</td>
              <td>
                <span className="flex flex-col items-start gap-1">
                  <EvidenceBadge level={f.level} />
                  <span className="text-[11px] text-ink-muted">{f.note}</span>
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <h3 className="text-[13px] font-semibold">Kvalitativa värden</h3>
          <ul className="flex flex-col gap-1.5">
            {qualitative.map(([t, level]) => (
              <li key={t} className="flex items-center justify-between gap-2 border-b border-line pb-1.5">
                <span>{t}</span>
                <EvidenceBadge level={level} />
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-2">
          <h3 className="text-[13px] font-semibold">Det rapporten inte påstår</h3>
          <Note>
            Rapporten påstår inte att projektet har förbättrat den psykiska hälsan, minskat brottsligheten eller ökat tryggheten. Det finns inget underlag för det
            ännu. Trygghet och trivsel frågas efter i enkäten efter tolv månader.
          </Note>
          <p className="text-[11.5px] text-ink-muted">
            Forskning visar att barn rör sig mer när det finns sportytor nära hemmet ({sources.research.label}). Det är allmän kunskap och inte ett resultat från Backa.
          </p>
        </div>
      </div>
    </ImpactPage>
  );
}

function GoalCard({ g, compact }: { g: Goal; compact?: boolean }) {
  const n = g.framework === "global" ? Number(g.code.split(".")[0]) : null;
  return (
    <article className="flex flex-col gap-2 rounded-md border border-line p-3">
      <div className="flex items-start justify-between gap-2">
        <span className="flex items-center gap-2.5">
          {n !== null ? <GoalTile n={n} /> : null}
          <span className="flex flex-col leading-tight">
            <span className="text-[11px] text-ink-muted">{n !== null ? `Delmål ${g.code}` : g.code}</span>
            <span className="text-[13px] font-semibold">{g.title}</span>
          </span>
        </span>
        <StrengthBadge strength={g.strength} />
      </div>
      <p className={cn("border-l-2 border-forest-300 pl-2 text-ink-muted italic", compact ? "text-[11px] leading-snug" : "text-[11.5px]")}>”{g.quote}”</p>
      <dl className={cn("flex flex-col gap-1 text-ink-muted", compact ? "text-[11px] leading-snug" : "text-[11.5px]")}>
        {[
          ["Varför", g.why],
          ["Insats", g.action],
          ["Indikatorer", g.indicators.join(" · ")],
          ["Underlag", g.basis],
        ].map(([k, v]) => (
          <div key={k}>
            <dt className="inline font-medium text-ink">{k}: </dt>
            <dd className="inline">{v}</dd>
          </div>
        ))}
        <div>
          <dt className="inline font-medium text-ink">Källa: </dt>
          <dd className="inline">
            <SourceLink href={g.source.href}>{g.source.label}</SourceLink>
          </dd>
        </div>
      </dl>
      {g.caveat && <p className="rounded bg-sand-50 px-2 py-1 text-[10.5px] leading-snug text-ink-muted">{g.caveat}</p>}
    </article>
  );
}

/* 5. FN:s globala mål */
export function ImpactGlobalGoals() {
  return (
    <ImpactPage n={5} section="Agenda 2030">
      <PageTitle
        eyebrow="4 · FN:s globala hållbarhetsmål"
        title="Fyra delmål som projektet bidrar till"
        lead="En koppling betyder att projektet bidrar till målet. Den betyder inte att målet är uppnått, eller att FN har granskat eller godkänt projektet."
      />
      <div className="grid gap-3 sm:grid-cols-2">
        {globalGoals.map((g) => (
          <GoalCard key={g.code} g={g} compact />
        ))}
      </div>
      <p className="mt-auto text-[11px] text-ink-muted">
        FN:s indikatorer för delmålen mäts på nationell nivå. Projektets indikatorer är lokala och visar bidraget, inte måluppfyllelse. Målrutorna är Avtrycks egna och
        inte FN:s officiella ikoner. Svensk lydelse kontrollerad {formatDate(SOURCES_CHECKED_AT)}.
      </p>
    </ImpactPage>
  );
}

/* 6. Svenska och kommunala mål */
export function ImpactLocalGoals() {
  const rows = [...nationalGoals, ...localGoals].filter((g) => g.strength !== "svag");
  const weak = nationalGoals.filter((g) => g.strength === "svag");
  return (
    <ImpactPage n={6} section="Svenska och lokala mål">
      <PageTitle
        eyebrow="5 · Svenska och kommunala mål"
        title="Från folkhälsopolitiken till Göteborgs idrottsprogram"
        lead="Kommunen styr mycket av barns möjligheter till rörelse. Varje mål visas med källa och ordagrant utdrag."
      />
      <Table>
        <thead>
          <tr>
            <th>Mål</th>
            <th>Utdrag ur källan</th>
            <th>Projektets bidrag</th>
            <th>Koppling</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((g) => (
            <tr key={g.code} className="align-top">
              <td className="min-w-[110px]">
                <span className="text-[10.5px] text-ink-muted">{g.framework === "local" ? "Göteborg" : "Sverige"}</span>
                <span className="block font-medium">
                  {g.title} <SourceLink href={g.source.href}>Källa</SourceLink>
                </span>
              </td>
              <td className="text-[11px] text-ink-muted italic">”{g.quote}”</td>
              <td className="text-[11px]">
                {g.why}
                {g.caveat && <span className="mt-1 block text-[10.5px] text-ink-muted">Obs: {g.caveat}</span>}
              </td>
              <td>
                <StrengthBadge strength={g.strength} />
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
      <div className="grid gap-3 sm:grid-cols-2">
        <Note>
          <span className="font-semibold">Inte styrkt.</span>
          <ul className="mt-1 list-disc pl-4">
            {unverified.map((u) => (
              <li key={u}>{u}</li>
            ))}
          </ul>
        </Note>
        <Note tone="forest">
          <span className="font-semibold">Prövat men inte med.</span> Folkhälsopolitikens målområde 2, Kunskaper, kompetenser och utbildning: projektet har inget
          utbildningsinnehåll.{" "}
          {weak.map((g) => (
            <span key={g.code}>
              {g.title} (<SourceLink href={g.source.href}>källa</SourceLink>): svag koppling, projektet får inget statligt stöd.{" "}
            </span>
          ))}

        </Note>
      </div>
    </ImpactPage>
  );
}

/* 7. Företagets bidrag och nytta per krona */
export function ImpactContribution({ x }: { x: ImpactReportData }) {
  const { r } = x;
  const rows: [string, string, string][] = [
    ["Projektets finansiering", formatSek(r.projectFinancingOre), "Från flera företag, när insamlingen stängde"],
    ["Uppskattade aktivitetstimmar, år 1", formatNumber(x.hours), `${assumptions.visitsPerMonth} besök i månaden à ${assumptions.hoursPerVisit} timme`],
    ["Kostnad per aktivitetstimme, år 1", x.costPerHourYear1 ? formatSek(x.costPerHourYear1) : "–", "Hela finansieringen delad med ett års timmar"],
    ["Uppskattade aktivitetstimmar, 3 år", formatNumber(x.threeYears), "Samma användning varje år"],
    [`Uppskattade aktivitetstimmar, livslängd (${assumptions.lifetimeYears.join("–")} år)`, `${formatNumber(x.lifetime[0])}–${formatNumber(x.lifetime[1])}`, "Förväntad livslängd enligt offert"],
    [
      "Kostnad per aktivitetstimme, livslängd",
      x.costPerHourLifetime[0] && x.costPerHourLifetime[1] ? `${formatSek(x.costPerHourLifetime[0])}–${formatSek(x.costPerHourLifetime[1])}` : "–",
      "Utan underhåll, se nedan",
    ],
  ];
  return (
    <ImpactPage n={7} section="Bidrag och nytta per krona">
      <PageTitle eyebrow="6 · Företagets bidrag till effekten" title="Er roll i projektet" />
      <div className="grid gap-3 sm:grid-cols-3">
        <Kpi strong value={formatPercent(r.companyShare, 1)} label="Er andel av finansieringen" sub={`${formatSek(agreement.sponsorshipOre)} av ${formatSek(r.projectFinancingOre)}`} />
        <Kpi value="1" label="Ny kostnadsfri aktivitetsyta" sub="Tillsammans med övriga finansiärer" />
        <Kpi value={`~${formatNumber(x.hours)}`} label="Aktivitetstimmar per år i projektet" sub="Uppskattat, hela projektet" />
      </div>
      <div className="rounded-md border border-dashed border-line-strong p-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-[13px] font-semibold">Kompletterande räknemodell: proportionell fördelning</h3>
          <span className="display-number text-[18px]">≈ {formatNumber(x.allocatedHours)} timmar per år</span>
        </div>
        <p className="mt-1 text-[11.5px] text-ink-muted">
          {formatNumber(x.hours)} timmar × {formatPercent(r.companyShare, 1)} finansieringsandel. Det är en transparent fördelningsmodell, inte ett bevis på att ert
          företag ensamt har orsakat timmarna. Alla {x.allocationParts} finansieringsposter i projektet fördelas med samma metod och summerar exakt till{" "}
          {formatNumber(x.allocationTotal)}, så projektets effekt räknas aldrig två gånger. I er hållbarhetsrapport rekommenderar vi att ni redovisar projektets
          helhet och er andel av finansieringen.
        </p>
      </div>
      <PageTitle eyebrow="7 · Samhällsnytta per investerad krona" title="Vad nyttan kostar, med antagandena öppna" />
      <Table>
        <thead>
          <tr>
            <th>Nyckeltal</th>
            <th className="text-right">Värde</th>
            <th>Antagande</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([k, v, a]) => (
            <tr key={k}>
              <td>{k}</td>
              <td className="tabular text-right font-medium whitespace-nowrap">{v}</td>
              <td className="text-[11px] text-ink-muted">{a}</td>
            </tr>
          ))}
        </tbody>
      </Table>
      <Note>
        Föreningen och de boende sköter planen ideellt, och framtida underhåll som påfyllning av granulat är inte medräknat. Med underhåll blir kostnaden per timme
        högre. Unika användare redovisas inte förrän de är undersökta. En modell för social avkastning (SROI), där nyttan värderas i kronor, kräver mer underlag och
        visas inte som resultat.
      </Note>
    </ImpactPage>
  );
}

/* 8. Certifiering */
export function ImpactCertification({ x, origin }: { x: ImpactReportData; origin: string }) {
  const { r } = x;
  return (
    <ImpactPage n={8} section="Avtryck Certified">
      <PageTitle
        eyebrow="8 · Certifiering"
        title={`${company.name} är ${x.level ? certLevelName[x.level] : ""} för Backaplanen`}
        lead="Certifieringen avser er medverkan i det här projektet och bygger på kriterier, inte på beloppets storlek."
      />
      <ImpactCertificate
        level={x.level ?? "partner"}
        projectName={r.projectName}
        organizationName={r.organizationName}
        location={r.location}
        amountOre={agreement.sponsorshipOre}
        share={r.companyShare}
        goals={goalNumbers}
        verifyUrl={origin + VERIFY_PATH}
        className="rounded-md border border-line"
      />
      <div className="grid gap-3 sm:grid-cols-3">
        {certLevels.map((l) => {
          const reached = l.criteria.every((c) => evidence[c.key]);
          return (
            <div key={l.level} className={cn("flex flex-col gap-1.5 rounded-md p-3", reached ? "bg-forest-50" : "border border-dashed border-line-strong")}>
              <span className="text-[12px] font-semibold">{certLevelName[l.level]}</span>
              <ul className="flex flex-col gap-1 text-[11px]">
                {l.criteria.map((c) => (
                  <li key={c.key} className="flex gap-1.5">
                    {evidence[c.key] ? <Check className="mt-0.5 size-3 shrink-0 text-forest-700" aria-hidden /> : <Circle className="mt-0.5 size-3 shrink-0 text-ink-subtle" aria-hidden />}
                    <span className={evidence[c.key] ? "" : "text-ink-muted"}>{c.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
      <p className="text-[11px] text-ink-muted">
        Utfärdat {formatDate(CERTIFIED_AT)}. Verified Impact kan bli aktuellt efter uppföljningen {formatDate(NEXT_FOLLOW_UP)}. Avtryck Certified är Avtrycks egen
        verifieringsmodell och inte en ackrediterad eller oberoende hållbarhetscertifiering. Kontrollera certifikatet på{" "}
        <Link href={VERIFY_PATH} className="text-forest-700 underline">
          Avtrycks verifieringssida
        </Link>
        .
      </p>
    </ImpactPage>
  );
}

/* 9. Uppföljning */
export function ImpactFollowUp() {
  return (
    <ImpactPage n={9} section="Uppföljning över tid">
      <PageTitle
        eyebrow="9 · Långsiktig effektuppföljning"
        title="Avtryck följer planen i tre år"
        lead="Ni får en uppdaterad rapport varje år, och certifikatets status uppdateras på verifieringssidan."
      />
      <ol className="relative flex flex-col gap-4 border-l-2 border-forest-100 pl-5">
        {followUpTimeline.map((t) => (
          <li key={t.phase} className="relative">
            <span className={cn("absolute top-1 -left-[27px] grid size-4 place-items-center rounded-full", t.done ? "bg-forest-800" : "border-2 border-forest-300 bg-surface")}>
              {t.done && <Check className="size-2.5 text-white" aria-hidden />}
            </span>
            <div className="flex flex-wrap items-baseline gap-x-3">
              <h3 className="text-[14px] font-semibold">{t.phase}</h3>
              <span className="text-[11px] text-ink-muted">
                {t.done ? "Klart" : "Planerat"} · {formatDate(t.at)}
              </span>
            </div>
            <ul className="mt-1 grid gap-x-4 text-[12px] text-ink-muted sm:grid-cols-2">
              {t.items.map((i) => (
                <li key={i}>· {i}</li>
              ))}
            </ul>
            <span className="mt-1 inline-block rounded-full bg-sand-100 px-2 py-0.5 text-[10.5px] font-medium">{t.level}</span>
          </li>
        ))}
      </ol>
      <Note tone="forest">
        Statusen kan också gå ner. Om uppföljningen uteblir, eller om planen inte längre är öppen för alla, visar verifieringssidan det. Ett märke som bara kan gå upp
        säger ingenting.
      </Note>
      <p className="text-[11px] text-ink-muted">Invigning {formatDate(COMPLETED_AT)}. Första uppföljningen samlar in samma frågor som före bygget, så att svaren går att jämföra.</p>
    </ImpactPage>
  );
}

/* 10. Material */
export function ImpactMaterial({ x }: { x: ImpactReportData }) {
  const texts = communicationTexts(x);
  return (
    <ImpactPage n={10} section="Material att använda">
      <PageTitle
        eyebrow="10 · Färdigt material"
        title="Texter och material för er kommunikation"
        lead="Skrivet med samma siffror och samma försiktighet som rapporten. Ni kan använda dem direkt eller anpassa dem."
      />
      <div className="grid gap-3 sm:grid-cols-2">
        {texts.map((t) => (
          <div key={t.id} className={cn("flex flex-col gap-1 rounded-md bg-sand-50 p-3", t.id === "hallbarhetsrapport" && "sm:col-span-2")}>
            <span className="text-[11px] font-semibold text-forest-700">{t.channel}</span>
            <p className="text-[12px]">{t.text}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="text-[12px]">
          <h3 className="text-[13px] font-semibold">Ingår också</h3>
          <ul className="mt-1 text-ink-muted">
            <li>· Certifikat som PDF och tryckt i ram</li>
            <li>· Digitalt märke för hemsida, LinkedIn och e-postsignatur</li>
            <li>· Presentationsbild med nyckeltalen</li>
            <li>· Foton och film från invigningen (se ekonomirapporten)</li>
          </ul>
        </div>
        <Note>
          <span className="font-semibold">Hållbarhetsredovisning.</span> Underlaget kan stödja avsnitt om berörda samhällen, till exempel ESRS S3 eller VSME:s
          frivilliga del. Det är ett kompletterande underlag och uppfyller inte företagets lagstadgade hållbarhetsrapportering. Bedömningen görs av er och er revisor.
        </Note>
      </div>
    </ImpactPage>
  );
}

/* 11. Metod och källor */
export function ImpactMethod() {
  const all = [...globalGoals, ...nationalGoals, ...localGoals];
  const uniq = [...new Map(all.map((g) => [g.source.href, g.source])).values()];
  return (
    <ImpactPage n={11} section="Metod och källor">
      <PageTitle eyebrow="11 · Metod, avgränsningar och källor" title="Så har rapporten tagits fram" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2 text-[12px]">
          <h3 className="text-[13px] font-semibold">Märkning av uppgifter</h3>
          {(Object.keys(evidenceHelp) as (keyof typeof evidenceHelp)[]).map((k) => (
            <p key={k}>
              <span className="font-medium">{evidenceLabel[k]}:</span> <span className="text-ink-muted">{evidenceHelp[k]}</span>
            </p>
          ))}
          <p>
            <span className="font-medium">Illustrativt:</span> <span className="text-ink-muted">Företaget, beloppen, citaten och datumen i 2027 är påhittade för demon.</span>
          </p>
        </div>
        <div className="flex flex-col gap-2 text-[12px]">
          <h3 className="text-[13px] font-semibold">Avgränsningar</h3>
          <ul className="flex flex-col gap-1 text-ink-muted">
            <li>· Resultaten gäller hela projektet. Proportionell fördelning visas bara som räknemodell.</li>
            <li>· Inga orsakssamband påstås för hälsa, trygghet eller brottslighet.</li>
            <li>· Målkopplingar betyder bidrag, inte måluppfyllelse eller godkännande av FN, staten eller kommunen.</li>
            <li>· Certifieringen är Avtrycks egen modell, inte ackrediterad eller oberoende, och avser bara medverkan i projektet.</li>
          </ul>
        </div>
      </div>
      <div className="flex flex-col gap-1.5 text-[11.5px]">
        <h3 className="text-[13px] font-semibold">Källor, kontrollerade {formatDate(SOURCES_CHECKED_AT)}</h3>
        <ol className="list-decimal pl-5">
          {uniq.map((s) => (
            <li key={s.href}>
              <SourceLink href={s.href}>{s.label}</SourceLink>
            </li>
          ))}
          <li>
            <SourceLink href={sources.sportProgramDecision}>Göteborgs kommunfullmäktige 7 dec 2023, § 84: beslut om idrottsprogrammet</SourceLink>
          </li>
          <li>
            <SourceLink href={sources.research.href}>{sources.research.label}</SourceLink>
          </li>
        </ol>
      </div>
      <Note tone="forest">
        <span className="font-semibold">På sikt.</span> Avtryck föreslår relevanta nationella och kommunala mål automatiskt utifrån projektets kategori, målgrupp och
        kommun, ur ett målbibliotek med kontrollerade källor. En människa granskar varje koppling innan den hamnar i en rapport.
      </Note>
      <div className="mt-auto rounded-md bg-forest-900 p-4 text-white">
        <p className="text-[12px] text-white/80">
          Rapporten byggs av samma uppgifter som projektsidan, föreningens uppdateringar och den ekonomiska rapporten. Föreningen rapporterar en gång, och varje
          finansiär får sin egen rapport. Rapport-ID {IMPACT_REPORT_ID}, hör ihop med ekonomirapport AVT-EKO-2027-0412 och avtal {agreement.ref}.
        </p>
      </div>
    </ImpactPage>
  );
}

