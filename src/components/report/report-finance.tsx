"use client";

import { attachments, agreement, company, invoices, type SponsorReport } from "@/data/sponsor-report";
import { formatSek, type Ore } from "@/domain/money";
import { formatDate, formatNumber } from "@/lib/format";
import { AttachmentLink, Note, PageTitle, ReportPage, Table } from "./report-ui";

const krNum = (ore: Ore) => formatNumber(ore / 100);

/* 4. Bokföring och periodisering */
export function FinancePage({ r }: { r: SponsorReport }) {
  const p = r.periodization;
  const max = Math.max(...p.totalByYear);
  return (
    <ReportPage n={4} section="Bokföring">
      <PageTitle
        eyebrow="3 · Underlag för bokföring"
        title="Till ekonomiavdelningen och revisorn"
        lead="Fakturor, moms, förslag på konton och en periodiseringsplan. Kontona följer BAS-kontoplanen. Stäm av mot er egen."
      />
      <Table className="[&_td]:py-1">
        <thead>
          <tr>
            <th>Faktura</th>
            <th className="text-right">Exkl. moms</th>
            <th className="text-right">Moms 25 %</th>
            <th className="text-right">Att betala</th>
            <th>Betald</th>
          </tr>
        </thead>
        <tbody>
          {invoices.map((inv) => {
            const v = r.invoicesWithVat.find((x) => x.id === inv.id);
            return (
              <tr key={inv.id} className="align-top">
                <td>
                  <AttachmentLink id={inv.id}>{inv.ref}</AttachmentLink>
                  <span className="block text-[10.5px] text-ink-muted">
                    {inv.title}, {formatDate(inv.issuedAt)}
                  </span>
                </td>
                <td className="tabular text-right">{krNum(v?.netOre ?? 0)}</td>
                <td className="tabular text-right">{krNum(v?.vatOre ?? 0)}</td>
                <td className="tabular text-right">{krNum(v?.grossOre ?? 0)}</td>
                <td className="whitespace-nowrap">{formatDate(inv.paidAt)}</td>
              </tr>
            );
          })}
          <tr className="font-semibold">
            <td>Totalt</td>
            <td className="tabular text-right">{krNum(r.companyCostOre)}</td>
            <td className="tabular text-right">{krNum(r.vatTotalOre)}</td>
            <td className="tabular text-right">{krNum(r.grossTotalOre)}</td>
            <td />
          </tr>
        </tbody>
      </Table>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-1.5">
          <h3 className="text-[12px] font-semibold">Förslag på konton</h3>
          <Table className="[&_td]:py-1">
            <tbody>
              {r.costByAccount.map((a) => (
                <tr key={a.account}>
                  <td>
                    {a.account} {a.account === "5980" ? "Reklam och sponsring" : a.label}
                  </td>
                  <td className="tabular text-right">{krNum(a.ore)}</td>
                </tr>
              ))}
              <tr>
                <td>1790 Förutbetalt 2027, inom ett år</td>
                <td className="tabular text-right">{krNum(r.prepaid2027.shortTermOre)}</td>
              </tr>
              <tr>
                <td>1380 Förutbetalt 2027, efter ett år</td>
                <td className="tabular text-right">{krNum(r.prepaid2027.longTermOre)}</td>
              </tr>
              <tr>
                <td>2641 Ingående moms</td>
                <td className="tabular text-right">{krNum(r.vatTotalOre)}</td>
              </tr>
            </tbody>
          </Table>
        </div>
        <div className="flex min-w-0 flex-col gap-1.5">
          <h3 className="text-[12px] font-semibold">Affärsmässigt syfte</h3>
          <p className="text-[11px] text-ink-muted">
            {company.name} har sina kunder och rekryterar på Hisingen. Motprestationerna ger synlighet där kunder och blivande medarbetare bor, och material för egen
            marknadsföring. Avtalet {agreement.ref} anger dem i förväg, och varje leverans är dokumenterad.
          </p>
          <p className="text-[11px] text-ink-muted">Kostnaden fördelas på motprestationerna efter marknadsvärde, så att det är kostnaden och inte värdet som bokförs.</p>
        </div>
      </div>

      <figure className="flex flex-col gap-2 rounded-md border border-line p-4" aria-label="Kostnad per år">
        <figcaption className="flex flex-wrap items-baseline justify-between gap-2 text-[12px]">
          <span className="font-semibold">Förslag på periodisering, kostnad per räkenskapsår</span>
          <span className="text-[11px] text-ink-muted">kr, kalenderår</span>
        </figcaption>
        <div className="flex h-32 items-end gap-1 sm:gap-1.5">
          {p.years.map((y, i) => (
            <div key={y} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1" title={`${y}: ${formatSek(p.totalByYear[i])}`}>
              <span className="tabular hidden text-[9.5px] text-ink-muted sm:block">{krNum(p.totalByYear[i])}</span>
              <div className="w-full rounded-t bg-forest-800" style={{ height: `${(p.totalByYear[i] / max) * 75}%` }} />
              <span className="tabular text-[9.5px] text-ink-subtle">{String(y).slice(2)}</span>
            </div>
          ))}
        </div>
        <p className="text-[11px] text-ink-muted">
          Skylten kostnadsförs linjärt över tio år, digital exponering och nyttjanderätt över tre. Engångsinsatser kostnadsförs den månad de levereras. Det som inte
          levererats är en förutbetald kostnad. Planen per motprestation och månad följer med som bilaga.
        </p>
      </figure>
    </ReportPage>
  );
}

/* 5. Avdragsrätt och bilagor */
export function TaxDocsPage({ r }: { r: SponsorReport }) {
  return (
    <ReportPage n={5} section="Avdragsrätt och bilagor">
      <PageTitle eyebrow="4 · Avdragsrätt, moms och verifikationer" title="Avdrag, periodisering och moms är tre olika frågor" />
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="flex flex-col gap-1.5 rounded-md border border-line p-3">
          <h3 className="font-semibold">Avdragsrätt</h3>
          <p className="text-[11px] text-ink-muted">
            Sponsring dras av som en kostnad för att förvärva och bibehålla inkomster (16 kap. 1 § inkomstskattelagen) när företaget får en motprestation som ungefär
            motsvarar det som betalas. En del utan motprestation är en gåva och dras inte av.
          </p>
          <p className="text-[11px]">
            Utgift {formatSek(r.companyCostOre)}, motprestationer {formatSek(r.summary.marketValueOre)}. Skillnaden bokförs inte.
          </p>
        </div>
        <div className="flex flex-col gap-1.5 rounded-md border border-line p-3">
          <h3 className="font-semibold">Periodisering</h3>
          <p className="text-[11px] text-ink-muted">
            Avgör när kostnaden dras, inte om. Den följer leveranserna och, skattemässigt, god redovisningssed (14 kap. 2 § inkomstskattelagen).
          </p>
          <p className="text-[11px]">Planen på sidan 4 fördelar {formatSek(r.companyCostOre)} på 2027–2037.</p>
        </div>
        <div className="flex flex-col gap-1.5 rounded-md border border-line p-3">
          <h3 className="font-semibold">Moms</h3>
          <p className="text-[11px] text-ink-muted">
            Redovisas för sig av ett momspliktigt företag. Utan avdragsrätt, som för ett bostadsbolag med momsfri uthyrning, blir momsen en kostnad.
          </p>
          <p className="text-[11px]">
            Här {formatSek(r.vatTotalOre)}. Utan avdragsrätt blir kostnaden {formatSek(r.grossTotalOre)}.
          </p>
        </div>
      </div>
      <p className="text-[11px] text-ink-muted">
        Om sponsringen ska faktureras med moms beror på säljarens momsstatus. En allmännyttig ideell förening som själv fakturerar kan vara undantagen. Utredningen SOU
        2026:5 föreslår utvidgad avdragsrätt för sponsring som stärker företagets anseende. Kontrollera vad som gäller för ert räkenskapsår.
      </p>

      <div className="flex flex-col gap-1.5">
        <h3 className="font-semibold">Bilagor</h3>
        <p className="text-[11px] text-ink-muted">Klicka för att öppna. I den riktiga plattformen laddas de ner som en daterad samling inför bokslut.</p>
        <ul className="grid gap-x-6 sm:grid-cols-2">
          {attachments.map((a) => (
            <li key={a.id} className="flex items-baseline justify-between gap-3 border-b border-line py-1 text-[11.5px]">
              <AttachmentLink id={a.id} />
              <span className="shrink-0 text-[10.5px] text-ink-subtle">{formatDate(a.date)}</span>
            </li>
          ))}
        </ul>
      </div>

      <Note tone="forest">
        <strong>Avtryck garanterar inte avdragsrätt.</strong> Målet är att hela kostnaden ska motsvaras av verkliga, marknadsmässigt värderade motprestationer. Den
        slutliga bedömningen görs av er ekonomiansvarige eller revisor utifrån gällande regler.
      </Note>
    </ReportPage>
  );
}
