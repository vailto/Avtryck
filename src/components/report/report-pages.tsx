"use client";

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
import { formatPercent, formatSek } from "@/domain/money";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";
import { AttachmentLink, Kpi, PageFooter, PageTitle, ReportPage, StatusBadge, Table } from "./report-ui";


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

const toc = [
  { n: 2, title: "Ekonomisk sammanfattning" },
  { n: 3, title: "Motprestationer och värdering" },
  { n: 4, title: "Bokföring och periodisering" },
  { n: 5, title: "Avdragsrätt och bilagor" },
  { n: 6, title: "Samhällsnytta" },
];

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
        <ol className="grid grid-cols-2 gap-x-6 gap-y-1 text-[12px] text-white/75 sm:grid-cols-3">
          {toc.map((t) => (
            <li key={t.n}>
              <a href={`#rapport-sida-${t.n}`} className="hover:text-white">
                <span className="tabular mr-2 text-white/50">{t.n}</span>
                {t.title}
              </a>
            </li>
          ))}
        </ol>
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

/* 2. Ekonomisk sammanfattning */
export function SummaryPage({ r }: { r: SponsorReport }) {
  const max = Math.max(r.summary.costOre, r.summary.marketValueOre);
  const groupTone = ["bg-forest-800", "bg-forest-500", "bg-forest-300"];
  return (
    <ReportPage n={2} section="Ekonomisk sammanfattning">
      <PageTitle
        eyebrow="1 · Ekonomisk sammanfattning"
        title={`Ni betalade ${formatSek(r.summary.costOre)} och får motprestationer värderade till ${formatSek(r.summary.marketValueOre)}`}
        lead="Utöver samhällsnyttan, som redovisas separat på sidan 6."
      />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Kpi strong label="Er totala kostnad" value={formatSek(r.summary.costOre)} sub={`${formatSek(agreement.sponsorshipOre)} + ${formatSek(agreement.premiumOre)} premiumpaket`} />
        <Kpi label="Marknadsvärde, motprestationer" value={formatSek(r.summary.marketValueOre)} sub="Illustrativt, se sidan 3" />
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

/* 3. Motprestationer och värdering */
export function CounterValuePage({ r }: { r: SponsorReport }) {
  return (
    <ReportPage n={3} section="Motprestationer">
      <PageTitle
        eyebrow="2 · Motprestationer och värdering"
        title="Vad ni får, vad det är värt och hur långt det har kommit"
        lead={`Allt bestämdes i avtalet innan ni betalade. Värdet är vad motsvarande tjänst kostar på marknaden, med median av referenspriser och långtidsrabatt. Läget ${formatDate(REPORT_DATE)}.`}
      />
      <Table className="[&_td]:py-1">
        <thead>
          <tr>
            <th>Motprestation</th>
            <th>Värdering</th>
            <th className="text-right">Värde</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {counterperformances.map((c) => (
            <tr key={c.id} className="align-top">
              <td className="w-[40%]">
                <span className="font-medium">{c.title}</span>
                <span className="block text-[10.5px] leading-snug text-ink-muted first-letter:uppercase">
                  {c.period.replace("Engångsinsats, ", "")} · {c.responsible}
                </span>
              </td>
              <td className="text-[11px]">
                {c.formula === "Engångsinsats" || c.formula === "3 år" ? c.method : c.formula}
                <span className="block text-[10.5px] leading-snug text-ink-muted">{c.formula === "Engångsinsats" || c.formula === "3 år" ? c.formula : c.method}</span>
              </td>
              <td className="tabular text-right font-medium whitespace-nowrap">{formatSek(c.marketValueOre)}</td>
              <td>
                <StatusBadge status={c.status} />
                <span className="mt-0.5 block text-[10.5px] text-ink-muted">{c.progress}</span>
              </td>
            </tr>
          ))}
          <tr>
            <td className="font-semibold">Totalt marknadsvärde</td>
            <td className="text-[11px] text-ink-muted">{formatPercent(r.summary.valueRatio)} av er kostnad</td>
            <td className="tabular text-right font-semibold whitespace-nowrap">{formatSek(r.summary.marketValueOre)}</td>
            <td />
          </tr>
        </tbody>
      </Table>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5 rounded-md bg-sand-50 p-3">
          <h3 className="text-[12px] font-semibold">Ingen dubbelräkning</h3>
          <ul className="flex list-disc flex-col gap-0.5 pl-4 text-[11px] text-ink-muted">
            <li>Bild- och filmrätt ingår i produktionspriset och räknas inte i nyttjanderätten.</li>
            <li>Delningar av artiklarna räknas inte som egna inlägg.</li>
            <li>Skyltens tillverkning ligger i projektets budget, inte i värdet.</li>
            <li>Samhällsnyttan värderas aldrig i kronor.</li>
          </ul>
        </div>
        <div className="flex flex-col gap-1.5 rounded-md bg-sand-50 p-3">
          <h3 className="text-[12px] font-semibold">Premiumpaketet</h3>
          <p className="text-[11px] text-ink-muted">
            Paketpris med synlig rabatt: listpris {formatSek(r.premium.listOre)}, paketrabatt −{formatSek(r.premium.discountOre)}, paketpris{" "}
            {formatSek(r.premium.priceOre)}. Rabatten står i avtalet och på fakturan.
          </p>
          <p className="text-[11px] text-ink-muted">
            Värdena är illustrativa. I den riktiga plattformen styrks de med referenspriser och offerter, samlade i{" "}
            <AttachmentLink id="vardering">värderingsunderlaget</AttachmentLink>.
          </p>
        </div>
      </div>
    </ReportPage>
  );
}
