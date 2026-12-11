"use client";

import { Fragment } from "react";
import { Logo } from "@/components/brand/logo";
import {
  agreement,
  company,
  counterperformances,
  invoices,
  REPORT_DATE,
  REPORT_ID,
  type SponsorReport,
} from "@/data/sponsor-report";
import { formatPercent, formatSek, type Ore } from "@/domain/money";
import { cn } from "@/lib/cn";
import { formatDate, formatNumber } from "@/lib/format";
import { AttachmentLink, Kpi, Note, PageFooter, PageTitle, ReportPage, StatusBadge, Table } from "./report-ui";

const krNum = (ore: Ore) => formatNumber(ore / 100);

export function CompanyMark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="grid size-10 place-items-center rounded-md bg-[#2b3a4a] text-[15px] font-bold tracking-tight text-white">{company.initials}</span>
      <span className="flex flex-col leading-tight">
        <span className="text-[14px] font-semibold">{company.name}</span>
        <span className="text-[11px] opacity-70">{company.industry}</span>
      </span>
    </span>
  );
}

/* 1. Framsida */
export function CoverPage({ r }: { r: SponsorReport }) {
  return (
    <section
      id="rapport-sida-1"
      aria-label="Sida 1: Framsida"
      className="report-page mx-auto flex w-full max-w-[210mm] flex-col overflow-hidden rounded-lg bg-forest-900 text-white shadow-soft sm:min-h-[297mm]"
    >
      <div className="relative h-[42%] min-h-56 sm:min-h-[120mm]">
        {r.beforeAfter && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={r.beforeAfter.after.src} alt={r.beforeAfter.after.alt} className="absolute inset-0 size-full object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-forest-900/60 via-forest-900/20 to-forest-900" />
        <div className="relative flex items-start justify-between gap-4 p-5 sm:p-[14mm]">
          <Logo inverted className="h-8" />
          <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-medium backdrop-blur">Exempelrapport · illustrativa värden</span>
        </div>
      </div>
      <div className="flex flex-1 flex-col justify-between gap-10 p-5 sm:px-[14mm] sm:pb-[12mm]">
        <div className="flex flex-col gap-4">
          <span className="eyebrow text-[#c9e0cc]">Ekonomisk rapport och sponsorrapport</span>
          <h1 className="text-[32px] leading-[1.1] sm:text-[40px]">{r.projectName}</h1>
          <p className="max-w-[140mm] text-[15px] text-white/80">
            Underlag för ekonomi, revision, marknad och hållbarhetsredovisning: vad ni betalat, vad ni fått, hur det är värderat och vad
            projektet har gjort för {r.location.split(",")[0]}.
          </p>
        </div>
        <dl className="grid grid-cols-3 gap-3 border-y border-white/15 py-4">
          {[
            ["Er kostnad", formatSek(r.summary.costOre)],
            ["Marknadsvärde, motprestationer", formatSek(r.summary.marketValueOre)],
            ["Projektets finansiering", formatSek(r.projectFinancingOre)],
          ].map(([k, v]) => (
            <div key={k} className="flex flex-col gap-1">
              <dt className="text-[11px] text-white/60">{k}</dt>
              <dd className="display-number text-[20px] sm:text-[24px]">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4 rounded-lg bg-white p-4 text-ink">
            <CompanyMark />
            <span className="text-[12px] text-ink-muted">
              i samarbete med <span className="font-semibold text-ink">{r.organizationName}</span>
            </span>
          </div>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-[12px] sm:grid-cols-4">
            {[
              ["Rapport-ID", REPORT_ID],
              ["Rapportdatum", formatDate(REPORT_DATE)],
              ["Avtal", agreement.ref],
              ["Avtalsperiod", "2027–2037"],
            ].map(([k, v]) => (
              <div key={k} className="flex flex-col gap-0.5">
                <dt className="text-white/60">{k}</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <PageFooter n={1} inverted />
    </section>
  );
}

/* 2. Innehåll och läsanvisning */
const toc = [
  { n: 3, title: "Ekonomisk sammanfattning", who: "Alla" },
  { n: 4, title: "Specificerade motprestationer", who: "Ekonomi, marknad" },
  { n: 5, title: "Leveranser och tidslinje", who: "Marknad" },
  { n: 6, title: "Marknadsvärdering", who: "Ekonomi, revisor" },
  { n: 8, title: "Underlag för bokföring", who: "Ekonomi, revisor" },
  { n: 9, title: "Periodisering över avtalsperioden", who: "Ekonomi, revisor" },
  { n: 10, title: "Underlag för bedömning av avdragsrätt", who: "Ekonomi, revisor" },
  { n: 11, title: "Dokumentation och verifiering", who: "Revisor" },
  { n: 12, title: "Dokumenterad samhällsnytta", who: "Hållbarhet, marknad" },
  { n: 13, title: "Mål, uppföljning och texter att använda", who: "Hållbarhet, kommunikation" },
];

export function ContentsPage() {
  return (
    <ReportPage n={2} section="Innehåll">
      <PageTitle eyebrow="Innehåll" title="Det här finns i rapporten" />
      <ol className="flex flex-col">
        {toc.map((t) => (
          <li key={t.n} className="flex items-baseline gap-3 border-b border-line py-2">
            <span className="tabular w-6 text-ink-subtle">{t.n}</span>
            <a href={`#rapport-sida-${t.n}`} className="flex-1 font-medium hover:text-forest-700">
              {t.title}
            </a>
            <span className="text-[11px] text-ink-muted">{t.who}</span>
          </li>
        ))}
      </ol>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <h3 className="font-semibold">Så läser ni rapporten</h3>
          <p className="text-ink-muted">
            Rapporten håller isär tre saker som ofta blandas ihop: vad ni har betalat, vad ni har fått i kommersiella motprestationer och vilken
            samhällsnytta projektet har gjort. Samhällsnyttan värderas aldrig i kronor och räknas inte in i motprestationernas värde.
          </p>
          <p className="text-ink-muted">
            Alla belopp är i svenska kronor exklusive moms, om inget annat anges. Varje uppgift går att följa till en bilaga.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <h3 className="font-semibold">Status för motprestationer</h3>
          <dl className="flex flex-col gap-1.5 text-[12px]">
            {(
              [
                ["delivered", "Allt avtalat är levererat."],
                ["ongoing", "Levererad och pågår under avtalsperioden, t.ex. en skylt."],
                ["partly", "En del av leveranserna är gjorda."],
                ["contracted", "Avtalad, ska levereras senare."],
              ] as const
            ).map(([s, text]) => (
              <div key={s} className="flex items-start gap-2">
                <dt className="w-32 shrink-0">
                  <StatusBadge status={s} />
                </dt>
                <dd className="text-ink-muted">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <Note>
        <strong>Det här är ett exempel.</strong> Projektet är demons Backaplan. Företaget, avtalet, fakturorna och alla marknadsvärden är påhittade för
        att visa formatet. I den riktiga plattformen styrks varje värde med referenspriser, offerter och en dokumenterad värderingsmetod.
      </Note>
    </ReportPage>
  );
}

/* 3. Ekonomisk sammanfattning */
export function SummaryPage({ r }: { r: SponsorReport }) {
  const max = Math.max(r.summary.costOre, r.summary.marketValueOre);
  const groupTone = ["bg-forest-800", "bg-forest-500", "bg-forest-300"];
  return (
    <ReportPage n={3} section="Ekonomisk sammanfattning">
      <PageTitle
        eyebrow="1 · Ekonomisk sammanfattning"
        title={`Ni betalade ${formatSek(r.summary.costOre)} och får motprestationer värderade till ${formatSek(r.summary.marketValueOre)}`}
        lead="Utöver samhällsnyttan, som redovisas separat på sidorna 12–13."
      />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Kpi strong label="Er totala kostnad" value={formatSek(r.summary.costOre)} sub={`${formatSek(agreement.sponsorshipOre)} + ${formatSek(agreement.premiumOre)} premiumpaket`} />
        <Kpi label="Marknadsvärde, motprestationer" value={formatSek(r.summary.marketValueOre)} sub="Illustrativt, se sidan 6" />
        <Kpi
          label="Skillnad mot kostnad"
          value={`+${formatSek(r.summary.differenceOre)}`}
          sub={`+${formatPercent(r.summary.valueRatio - 1)} · värdet är ${formatPercent(r.summary.valueRatio)} av kostnaden`}
        />
        <Kpi label="Andel av projektets finansiering" value={formatPercent(r.companyShare, 1)} sub={`av ${formatSek(r.projectFinancingOre)}`} />
      </div>

      <figure className="flex flex-col gap-3 rounded-md border border-line p-4" aria-label="Kostnad jämfört med marknadsvärde">
        <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="font-semibold">Kostnad jämfört med motprestationernas värde</span>
          <span className="text-[11px] text-ink-muted">kr, exklusive moms</span>
        </figcaption>
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-[90px_1fr] items-center gap-3">
            <span className="text-[12px] text-ink-muted">Er kostnad</span>
            <div className="flex items-center gap-2">
              <div
                className="flex h-7 gap-[2px] overflow-hidden rounded-r"
                style={{ width: `${(r.summary.costOre / max) * 82}%` }}
                title={`Er kostnad: ${formatSek(r.summary.costOre)}`}
              >
                <div className="h-full bg-[#7d8a83]" style={{ width: `${(agreement.sponsorshipOre / r.summary.costOre) * 100}%` }} />
                <div className="h-full flex-1 bg-[#b6bfb9]" />
              </div>
              <span className="tabular text-[12px] font-semibold whitespace-nowrap">{formatSek(r.summary.costOre)}</span>
            </div>
          </div>
          <div className="grid grid-cols-[90px_1fr] items-center gap-3">
            <span className="text-[12px] text-ink-muted">Marknadsvärde</span>
            <div className="flex items-center gap-2">
              <div className="flex h-7 gap-[2px] overflow-hidden rounded-r" style={{ width: `${(r.summary.marketValueOre / max) * 82}%` }}>
                {r.valueByGroup.map((g, i) => (
                  <div
                    key={g.id}
                    className={cn("h-full", groupTone[i])}
                    style={{ width: `${(g.valueOre / r.summary.marketValueOre) * 100}%` }}
                    title={`${g.label}: ${formatSek(g.valueOre)}`}
                  />
                ))}
              </div>
              <span className="tabular text-[12px] font-semibold whitespace-nowrap">{formatSek(r.summary.marketValueOre)}</span>
            </div>
          </div>
        </div>
        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[11px] text-ink-muted">
          <li className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-[#7d8a83]" /> Projektfinansiering {formatSek(agreement.sponsorshipOre)}
          </li>
          <li className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-[#b6bfb9]" /> Premiumpaket {formatSek(agreement.premiumOre)}
          </li>
          {r.valueByGroup.map((g, i) => (
            <li key={g.id} className="flex items-center gap-1.5">
              <span className={cn("size-2.5 rounded-sm", groupTone[i])} /> {g.label} {formatSek(g.valueOre)}
            </li>
          ))}
        </ul>
      </figure>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <h3 className="font-semibold">Avtal och fakturor</h3>
          <Table>
            <tbody>
              <tr>
                <td className="text-ink-muted">Sponsoravtal</td>
                <td>
                  <AttachmentLink id="avtal">{agreement.ref}</AttachmentLink>
                </td>
              </tr>
              <tr>
                <td className="text-ink-muted">Undertecknat</td>
                <td>{formatDate(agreement.signedAt)}</td>
              </tr>
              {invoices.map((inv) => (
                <tr key={inv.id}>
                  <td className="text-ink-muted">{inv.id === "faktura-1" ? "Faktura, projekt" : "Faktura, premium"}</td>
                  <td>
                    <AttachmentLink id={inv.id}>{inv.ref}</AttachmentLink> · betald {formatDate(inv.paidAt)}
                  </td>
                </tr>
              ))}
              <tr>
                <td className="text-ink-muted">Projektnummer</td>
                <td>{agreement.projectNo}</td>
              </tr>
              <tr>
                <td className="text-ink-muted">Ert kostnadsställe</td>
                <td>{company.costCenter}</td>
              </tr>
            </tbody>
          </Table>
        </div>
        <div className="flex flex-col gap-2">
          <h3 className="font-semibold">Avtalsperioder och status</h3>
          <Table>
            <tbody>
              <tr>
                <td className="text-ink-muted">Projektet</td>
                <td>
                  <span className="inline-flex items-center gap-1 rounded-full bg-forest-50 px-2 py-0.5 text-[11px] font-medium text-forest-800">Invigt {formatDate(agreement.inaugurationAt)}</span>
                </td>
              </tr>
              <tr>
                <td className="text-ink-muted">Skylt vid planen</td>
                <td>10 år, till jun 2037</td>
              </tr>
              <tr>
                <td className="text-ink-muted">Digitalt och rättigheter</td>
                <td>3 år, till feb 2030</td>
              </tr>
              <tr>
                <td className="text-ink-muted">Uppföljning</td>
                <td>Årligen till jun 2030</td>
              </tr>
              <tr>
                <td className="text-ink-muted">Motprestationer</td>
                <td>
                  {r.statusCounts.delivered} levererade · {r.statusCounts.ongoing + r.statusCounts.partly} pågår · {r.statusCounts.contracted} kommande
                </td>
              </tr>
            </tbody>
          </Table>
        </div>
      </div>
    </ReportPage>
  );
}

/* 4. Specificerade motprestationer */
export function CounterperformancePage({ r }: { r: SponsorReport }) {
  return (
    <ReportPage n={4} section="Motprestationer">
      <PageTitle
        eyebrow="2 · Specificerade motprestationer"
        title="Vad ni får enligt avtalet"
        lead="Varje motprestation bestämdes i avtalet innan ni betalade. Värderingen står på sidorna 6–7 och bilagorna på sidan 11."
      />
      <Table className="[&_td]:py-1">
        <thead>
          <tr>
            <th>Motprestation</th>
            <th>Omfattning och period</th>
            <th className="text-right">Marknadsvärde</th>
            <th>Status och ansvar</th>
          </tr>
        </thead>
        <tbody>
          {counterperformances.map((c) => (
            <tr key={c.id} className="align-top">
              <td className="w-[42%]">
                <span className="font-medium">{c.title}</span>
                <span className="block text-[10.5px] leading-snug text-ink-muted">{c.what}</span>
              </td>
              <td className="text-[11.5px]">
                {c.formula === "Engångsinsats" ? "Engångsinsats" : c.formula}
                <span className="block text-ink-muted">{c.period.replace("Engångsinsats, ", "")}</span>
              </td>
              <td className="tabular text-right font-medium whitespace-nowrap">{formatSek(c.marketValueOre)}</td>
              <td>
                <StatusBadge status={c.status} />
                <span className="mt-0.5 block text-[11px] text-ink-muted">{c.progress}</span>
                <span className="block text-[11px] text-ink-muted">Ansvar: {c.responsible}</span>
              </td>
            </tr>
          ))}
          <tr>
            <td className="font-semibold">Totalt marknadsvärde</td>
            <td />
            <td className="tabular text-right font-semibold whitespace-nowrap">{formatSek(r.summary.marketValueOre)}</td>
            <td className="text-[11px] text-ink-muted">
              {formatPercent(r.summary.valueRatio)} av er kostnad
            </td>
          </tr>
        </tbody>
      </Table>
    </ReportPage>
  );
}

/* 5. Leveranser och tidslinje */
const T0 = Date.parse("2027-01-01");
const T1 = Date.parse("2038-01-01");
const pos = (iso: string) => ((Date.parse(iso) - T0) / (T1 - T0)) * 100;

export function TimelinePage() {
  const years = Array.from({ length: 11 }, (_, i) => 2027 + i);
  const delivered = counterperformances.filter((c) => c.status === "delivered");
  const running = counterperformances.filter((c) => c.status === "ongoing" || c.status === "partly");
  const coming = counterperformances.filter((c) => c.status === "contracted" || c.timeline.some((t) => !t.done));
  return (
    <ReportPage n={5} section="Leveranser">
      <PageTitle
        eyebrow="2 · Leveranser och tidslinje"
        title="Levererat, pågående och kommande"
        lead={`Läget ${formatDate(REPORT_DATE)}. Fyllda markeringar är levererade, ofyllda är avtalade och kommer senare.`}
      />
      <figure className="flex flex-col gap-1 rounded-md border border-line p-4" aria-label="Tidslinje över motprestationer 2027–2037">
        <div className="relative ml-[34%] h-5 text-[10px] text-ink-subtle">
          {years.map((y) => (
            <span key={y} className="absolute -translate-x-1/2 tabular" style={{ left: `${pos(`${y}-07-01`)}%` }}>
              {String(y).slice(2)}
            </span>
          ))}
        </div>
        {counterperformances.map((c) => (
          <div key={c.id} className="grid grid-cols-[34%_1fr] items-center gap-0 border-t border-line py-1.5">
            <span className="truncate pr-2 text-[11px] first-letter:uppercase">{c.short}</span>
            <div className="relative h-4">
              {years.map((y) => (
                <span key={y} className="absolute inset-y-0 w-px bg-line" style={{ left: `${pos(`${y}-01-01`)}%` }} />
              ))}
              <span className="absolute inset-y-[-6px] w-0.5 bg-warning/70" style={{ left: `${pos(REPORT_DATE)}%` }} aria-hidden />
              {c.timeline.map((t) =>
                t.until ? (
                  <Fragment key={t.at}>
                    <span
                      className="absolute top-1/2 h-2.5 -translate-y-1/2 rounded-full border border-forest-800 bg-forest-100"
                      style={{ left: `${pos(t.at)}%`, width: `${pos(t.until) - pos(t.at)}%` }}
                      title={`${t.label}: ${formatDate(t.at)} – ${formatDate(t.until)}`}
                    />
                    <span
                      className="absolute top-1/2 h-2.5 -translate-y-1/2 rounded-l-full bg-forest-800"
                      style={{ left: `${pos(t.at)}%`, width: `${Math.max(0, pos(REPORT_DATE) - pos(t.at))}%` }}
                    />
                  </Fragment>
                ) : (
                  <span
                    key={t.at}
                    title={`${t.label}: ${formatDate(t.at)}`}
                    className={cn("absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-forest-800", t.done ? "bg-forest-800" : "bg-surface")}
                    style={{ left: `${pos(t.at)}%` }}
                  />
                ),
              )}
            </div>
          </div>
        ))}
        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[11px] text-ink-muted">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-forest-800" /> Levererat
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full border-2 border-forest-800 bg-surface" /> Kommande
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-5 rounded-full border border-forest-800 bg-forest-100" /> Avtalsperiod
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-0.5 bg-warning/70" /> Rapportdatum
          </span>
        </div>
      </figure>
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { title: "Levererat", items: delivered.map((c) => `${c.title}: ${c.progress.toLowerCase()}`) },
          { title: "Pågår under avtalsperioden", items: running.map((c) => `${c.title}: ${c.progress.toLowerCase()}`) },
          {
            title: "Kommande",
            items: coming.flatMap((c) => c.timeline.filter((t) => !t.done).map((t) => `${t.label}, ${formatDate(t.at)}`)),
          },
        ].map((col) => (
          <div key={col.title} className="flex flex-col gap-2 rounded-md bg-sand-50 p-3">
            <h3 className="text-[12px] font-semibold">{col.title}</h3>
            <ul className="flex flex-col gap-1 text-[11.5px] text-ink-muted">
              {col.items.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </ReportPage>
  );
}

/* 6–7. Marknadsvärdering */
function ValuationItem({ c }: { c: (typeof counterperformances)[number] }) {
  return (
    <article className="flex flex-col gap-1.5 border-t border-line pt-3">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-semibold">{c.title}</h3>
        <span className="tabular font-semibold">
          {c.formula !== "Engångsinsats" && c.formula !== "3 år" ? `${c.formula} = ` : ""}
          {formatSek(c.marketValueOre)}
        </span>
      </header>
      <p className="text-[11.5px]">
        <span className="font-medium">Metod:</span> {c.method}
      </p>
      <ul className="flex list-disc flex-col gap-0.5 pl-4 text-[11.5px] text-ink-muted">
        {c.basis.map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>
      {c.overlap && (
        <p className="text-[11.5px]">
          <span className="font-medium">Ingen dubbelräkning:</span> <span className="text-ink-muted">{c.overlap}</span>
        </p>
      )}
    </article>
  );
}

export function ValuationPages({ r }: { r: SponsorReport }) {
  const first = counterperformances.slice(0, 5);
  const rest = counterperformances.slice(5);
  return (
    <>
      <ReportPage n={6} section="Marknadsvärdering">
        <PageTitle
          eyebrow="3 · Marknadsvärdering"
          title="Så har värdet räknats fram"
          lead="Värdet är vad motsvarande tjänst kostar att köpa på marknaden, inte vad den betyder för er. Varje rad bygger på Avtrycks prislista och minst en extern jämförelse."
        />
        <Note tone="forest">
          <strong>Illustrativa värden.</strong> Värderingarna i den här demon är exempel. I den riktiga plattformen ska varje marknadsvärde kunna styrkas med
          referenspriser, offerter och en dokumenterad metod, som samlas i <AttachmentLink id="vardering">värderingsunderlaget</AttachmentLink>.
        </Note>
        <div className="flex flex-col gap-3">
          {first.map((c) => (
            <ValuationItem key={c.id} c={c} />
          ))}
        </div>
      </ReportPage>
      <ReportPage n={7} section="Marknadsvärdering">
        <div className="flex flex-col gap-3">
          {rest.map((c) => (
            <ValuationItem key={c.id} c={c} />
          ))}
        </div>
        <div className="flex flex-col gap-2 rounded-md bg-sand-50 p-4">
          <h3 className="font-semibold">Principer för värderingen</h3>
          <ul className="flex list-disc flex-col gap-1 pl-4 text-[11.5px] text-ink-muted">
            <li>Medianen av referenspriserna används, inte det högsta priset.</li>
            <li>Fleråriga avtal får långtidsrabatt, så att värdet per år blir lägre än vid ett kortare avtal.</li>
            <li>Rättigheter som redan ingår i en produktion, som bildrätten i fotograferingen, räknas inte en gång till.</li>
            <li>Kostnader som ligger i projektets budget, som skyltens tillverkning, räknas inte som motprestation.</li>
            <li>Samhällsnyttan värderas aldrig i kronor och ingår inte i marknadsvärdet.</li>
          </ul>
        </div>
        <div className="flex flex-col gap-2">
          <h3 className="font-semibold">Värdet per faktura</h3>
          <Table>
            <thead>
              <tr>
                <th>Faktura</th>
                <th className="text-right">Belopp</th>
                <th className="text-right">Motprestationer</th>
                <th className="text-right">Värde / belopp</th>
              </tr>
            </thead>
            <tbody>
              {r.coverage.map((c) => {
                const inv = invoices.find((i) => i.id === c.invoiceId);
                if (!inv) return null;
                return (
                  <tr key={c.invoiceId}>
                    <td>
                      {inv.title}
                      <span className="block text-[11px] text-ink-muted">{inv.ref}</span>
                    </td>
                    <td className="tabular text-right">{krNum(c.amountOre)}</td>
                    <td className="tabular text-right">{krNum(c.valueOre)}</td>
                    <td className="tabular text-right">{formatPercent(c.summary.valueRatio)}</td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
          <p className="text-[11.5px] text-ink-muted">
            Premiumpaketet har ett paketpris med synlig rabatt: listpris {formatSek(r.premium.listOre)}, paketrabatt −{formatSek(r.premium.discountOre)} (
            {formatPercent(r.premium.discountShare)}), paketpris {formatSek(r.premium.priceOre)}. Rabatten står i avtalet och på fakturan, så att revisorn ser varför
            värdet är högre än priset.
          </p>
        </div>
      </ReportPage>
    </>
  );
}
