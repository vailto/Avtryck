"use client";

import { accounts, agreement, attachments, company, counterperformances, invoices, type AttachmentId, type SponsorReport } from "@/data/sponsor-report";
import { formatPercent, formatSek, type Ore } from "@/domain/money";
import { formatDate, formatNumber } from "@/lib/format";
import { AttachmentLink, Note, PageTitle, ReportPage, Table } from "./report-ui";

const krNum = (ore: Ore) => formatNumber(ore / 100);

/* 8. Underlag för bokföring */
export function BookkeepingPage({ r }: { r: SponsorReport }) {
  return (
    <ReportPage n={8} section="Bokföring">
      <PageTitle
        eyebrow="4 · Underlag för bokföring"
        title="Till ekonomiavdelningen och revisorn"
        lead="Utgiften, fakturorna och ett förslag på kontering. Kontona följer BAS-kontoplanen. Stäm av mot er egen kontoplan."
      />
      <div className="flex flex-col gap-2">
        <h3 className="font-semibold">Total utgift och momsunderlag</h3>
        <Table>
          <thead>
            <tr>
              <th>Faktura</th>
              <th>Datum</th>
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
                    <span className="block text-[11px] text-ink-muted">
                      {inv.title}. Utfärdad av {inv.issuer}.
                    </span>
                  </td>
                  <td className="whitespace-nowrap">{formatDate(inv.issuedAt)}</td>
                  <td className="tabular text-right">{krNum(v?.netOre ?? 0)}</td>
                  <td className="tabular text-right">{krNum(v?.vatOre ?? 0)}</td>
                  <td className="tabular text-right">{krNum(v?.grossOre ?? 0)}</td>
                  <td className="whitespace-nowrap">{formatDate(inv.paidAt)}</td>
                </tr>
              );
            })}
            <tr className="font-semibold">
              <td>Totalt</td>
              <td />
              <td className="tabular text-right">{krNum(r.companyCostOre)}</td>
              <td className="tabular text-right">{krNum(r.vatTotalOre)}</td>
              <td className="tabular text-right">{krNum(r.grossTotalOre)}</td>
              <td />
            </tr>
          </tbody>
        </Table>
        <p className="text-[11px] text-ink-muted">
          Om sponsringen ska faktureras med moms beror på vem som säljer motprestationerna och säljarens momsstatus. I exemplet utfärdar Avtryck båda fakturorna med 25 %
          moms. För ett företag utan avdragsrätt för moms, till exempel ett bostadsbolag, blir momsen en del av kostnaden. Se sidan 10.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <h3 className="font-semibold">Förslag på kostnadskategorisering</h3>
          <Table>
            <thead>
              <tr>
                <th>Konto</th>
                <th className="text-right">Kostnad</th>
              </tr>
            </thead>
            <tbody>
              {r.costByAccount.map((a) => (
                <tr key={a.account}>
                  <td>
                    {a.account} {a.label}
                    <span className="block text-[11px] text-ink-muted">
                      {counterperformances
                        .filter((c) => c.account === a.account)
                        .map((c) => c.short)
                        .join(", ")}
                    </span>
                  </td>
                  <td className="tabular text-right">{krNum(a.ore)}</td>
                </tr>
              ))}
              <tr>
                <td>
                  6992 {accounts["6992"]}
                  <span className="block text-[11px] text-ink-muted">Del utan motprestation (gåva)</span>
                </td>
                <td className="tabular text-right">0</td>
              </tr>
            </tbody>
          </Table>
          <p className="text-[11px] text-ink-muted">Kostnaden fördelas på motprestationerna i proportion till deras marknadsvärde, så att det är kostnaden och inte värdet som bokförs.</p>
        </div>
        <div className="flex flex-col gap-2">
          <h3 className="font-semibold">Exempel på kontering</h3>
          <Table>
            <thead>
              <tr>
                <th>Konto</th>
                <th className="text-right">Debet</th>
                <th className="text-right">Kredit</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={3} className="text-[11px] font-medium text-ink-muted">
                  När fakturorna bokförs, {formatDate(invoices[0].issuedAt)}
                </td>
              </tr>
              <tr>
                <td>1790 Förutbetalda kostnader</td>
                <td className="tabular text-right">{krNum(r.companyCostOre)}</td>
                <td />
              </tr>
              <tr>
                <td>2641 Ingående moms</td>
                <td className="tabular text-right">{krNum(r.vatTotalOre)}</td>
                <td />
              </tr>
              <tr>
                <td>2440 Leverantörsskulder</td>
                <td />
                <td className="tabular text-right">{krNum(r.grossTotalOre)}</td>
              </tr>
              <tr>
                <td colSpan={3} className="text-[11px] font-medium text-ink-muted">
                  Kostnadsfört under 2027, enligt planen på sidan 9
                </td>
              </tr>
              {r.firstYearByAccount.map((a) => (
                <tr key={a.account}>
                  <td>
                    {a.account} {a.account === "5980" ? "Sponsring" : a.label}
                  </td>
                  <td className="tabular text-right">{krNum(a.ore)}</td>
                  <td />
                </tr>
              ))}
              <tr>
                <td>1790 Förutbetalda kostnader</td>
                <td />
                <td className="tabular text-right">{krNum(r.periodization.totalByYear[0] ?? 0)}</td>
              </tr>
            </tbody>
          </Table>
        </div>
      </div>

      <div className="flex flex-col gap-1.5 rounded-md bg-sand-50 p-4">
        <h3 className="font-semibold">Motprestationernas affärsmässiga syfte</h3>
        <p className="text-[12px] text-ink-muted">
          {company.name} har sina kunder och rekryterar på Hisingen. Motprestationerna ger synlighet där kunder och blivande medarbetare bor: skylten vid en plan som
          används varje dag, lokala artiklar och inlägg, samt film och bilder som företaget använder i egen marknadsföring. Avtalet anger motprestationerna i förväg,
          och varje leverans är dokumenterad.
        </p>
      </div>
    </ReportPage>
  );
}

/* 9. Periodisering */
export function PeriodizationPage({ r }: { r: SponsorReport }) {
  const p = r.periodization;
  const max = Math.max(...p.totalByYear);
  return (
    <ReportPage n={9} section="Periodisering">
      <PageTitle
        eyebrow="4 · Förslag på periodisering"
        title="Så fördelas kostnaden över avtalsperioden"
        lead="Kostnaden förs till resultatet när motprestationerna levereras. Skylten fördelas linjärt över tio år, digital exponering och nyttjanderätt över tre. Engångsinsatser kostnadsförs den månad de levereras."
      />
      <figure className="flex flex-col gap-2 rounded-md border border-line p-4" aria-label="Kostnad per år">
        <figcaption className="flex items-baseline justify-between text-[12px]">
          <span className="font-semibold">Kostnad per räkenskapsår</span>
          <span className="text-[11px] text-ink-muted">kr, kalenderår</span>
        </figcaption>
        <div className="flex h-36 items-end gap-1.5">
          {p.years.map((y, i) => (
            <div key={y} className="flex h-full flex-1 flex-col items-center justify-end gap-1" title={`${y}: ${formatSek(p.totalByYear[i])}`}>
              <span className="tabular text-[9.5px] text-ink-muted">{krNum(p.totalByYear[i])}</span>
              <div className="w-full rounded-t bg-forest-800" style={{ height: `${(p.totalByYear[i] / max) * 78}%` }} />
              <span className="tabular text-[10px] text-ink-subtle">{y}</span>
            </div>
          ))}
        </div>
      </figure>
      <Table className="text-[10.5px] [&_td]:pr-1.5 [&_th]:pr-1.5">
        <thead>
          <tr>
            <th>Motprestation</th>
            {p.years.map((y) => (
              <th key={y} className="text-right">
                {String(y).slice(2)}
              </th>
            ))}
            <th className="text-right">Summa</th>
          </tr>
        </thead>
        <tbody>
          {p.rows.map((row) => {
            const c = counterperformances.find((x) => x.id === row.id);
            return (
              <tr key={row.id}>
                <td className="max-w-[38mm] truncate first-letter:uppercase">{c?.short}</td>
                {row.byYear.map((v, i) => (
                  <td key={i} className="tabular text-right">
                    {v ? krNum(v) : "–"}
                  </td>
                ))}
                <td className="tabular text-right font-medium">{krNum(row.allocatedOre)}</td>
              </tr>
            );
          })}
          <tr className="font-semibold">
            <td>Totalt</td>
            {p.totalByYear.map((v, i) => (
              <td key={i} className="tabular text-right">
                {krNum(v)}
              </td>
            ))}
            <td className="tabular text-right">{krNum(p.totalOre)}</td>
          </tr>
        </tbody>
      </Table>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-md bg-sand-50 p-3">
          <span className="text-[11px] text-ink-muted">Kostnad 2027</span>
          <p className="tabular text-[16px] font-semibold">{formatSek(p.totalByYear[0] ?? 0)}</p>
        </div>
        <div className="rounded-md bg-sand-50 p-3">
          <span className="text-[11px] text-ink-muted">Förutbetalt 31 dec 2027, inom ett år (1790)</span>
          <p className="tabular text-[16px] font-semibold">{formatSek(r.prepaid2027.shortTermOre)}</p>
        </div>
        <div className="rounded-md bg-sand-50 p-3">
          <span className="text-[11px] text-ink-muted">Förutbetalt 31 dec 2027, efter ett år (t.ex. 1380)</span>
          <p className="tabular text-[16px] font-semibold">{formatSek(r.prepaid2027.longTermOre)}</p>
        </div>
      </div>
      <p className="text-[11px] text-ink-muted">
        Planen följer leveranserna i avtalet. Ett mindre företag kan ha förenklingsregler för mindre belopp. Det avgör er ekonomiansvarige.
      </p>
    </ReportPage>
  );
}

/* 10. Avdragsrätt, periodisering och moms */
export function TaxPage({ r }: { r: SponsorReport }) {
  return (
    <ReportPage n={10} section="Avdragsrätt">
      <PageTitle
        eyebrow="4 · Underlag för bedömning av avdragsrätt"
        title="Avdrag, periodisering och moms är tre olika frågor"
      />
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="flex flex-col gap-2 rounded-md border border-line p-3">
          <h3 className="font-semibold">Avdragsrätt</h3>
          <p className="text-[11.5px] text-ink-muted">
            Utgifter för att förvärva och bibehålla inkomster dras av (16 kap. 1 § inkomstskattelagen). Sponsring hör dit när företaget får en motprestation, till
            exempel reklam, som ungefär motsvarar det som betalas. Den del som saknar motprestation är en gåva och dras inte av.
          </p>
          <p className="text-[11.5px]">
            Här står en utgift på {formatSek(r.companyCostOre)} mot motprestationer värderade till {formatSek(r.summary.marketValueOre)}.
          </p>
        </div>
        <div className="flex flex-col gap-2 rounded-md border border-line p-3">
          <h3 className="font-semibold">Periodisering</h3>
          <p className="text-[11.5px] text-ink-muted">
            Avgör när kostnaden dras, inte om. Utgiften kostnadsförs i takt med leveranserna, och det som inte levererats är en förutbetald kostnad. Skattemässigt följer
            periodiseringen god redovisningssed (14 kap. 2 § inkomstskattelagen).
          </p>
          <p className="text-[11.5px]">Förslaget på sidan 9 fördelar {formatSek(r.companyCostOre)} på åren 2027–2037.</p>
        </div>
        <div className="flex flex-col gap-2 rounded-md border border-line p-3">
          <h3 className="font-semibold">Moms</h3>
          <p className="text-[11.5px] text-ink-muted">
            För ett momspliktigt företag redovisas momsen för sig och påverkar varken avdraget eller periodiseringen. Ingående moms dras av när fakturan
            bokförs. Ett företag utan avdragsrätt, som ett bostadsbolag med momsfri uthyrning, kan inte dra av momsen. Då blir momsen en kostnad.
          </p>
          <p className="text-[11.5px]">
            I exemplet {formatSek(r.vatTotalOre)}. Utan avdragsrätt blir kostnaden {formatSek(r.grossTotalOre)} i stället för {formatSek(r.companyCostOre)}.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="font-semibold">Det revisorn brukar fråga efter, och var det finns</h3>
        <Table className="[&_td]:py-1">
          <tbody>
            {[
              ["Finns ett avtal som anger motprestationerna i förväg?", "avtal" as const, `Ja, undertecknat ${formatDate(agreement.signedAt)}.`],
              ["Är motprestationerna verkliga och levererade?", "leveranser" as const, "Leveransbekräftelser med datum, foton och länkar."],
              ["Är värderingen rimlig och dokumenterad?", "vardering" as const, "Referenspriser, median och långtidsrabatt per rad."],
              ["Har motprestationerna ett affärsmässigt syfte?", "statistik" as const, "Lokal synlighet med uppmätt och uppskattad räckvidd."],
              ["Får skylten sitta under hela perioden?", "markagare" as const, "Markägarens tillstånd gäller avtalsperioden."],
            ].map(([q, id, a]) => [q, id as AttachmentId, a] as const).map(([q, id, a]) => (
              <tr key={q} className="align-top">
                <td className="w-[45%] font-medium">{q}</td>
                <td className="text-ink-muted">
                  {a} <AttachmentLink id={id}>{attachments.find((x) => x.id === id)?.ref}</AttachmentLink>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>

      <Note>
        <strong>Värdet över kostnaden.</strong> Skillnaden på {formatSek(r.summary.differenceOre)} ({formatPercent(r.summary.valueRatio - 1)}) bokförs inte. Den visar
        att ingen del av utgiften saknar motprestation enligt värderingen, och att det finns marginal om någon rad bedöms lägre.
      </Note>
      <Note>
        <strong>Ny utredning.</strong> SOU 2026:5 föreslår att utgifter som stärker företagets anseende ska kunna dras av även när motprestationen inte motsvarar
        beloppet, om samarbetet syns utåt. Kontrollera vad som gäller för ert räkenskapsår.
      </Note>
      <Note tone="forest">
        <strong>Avtryck garanterar inte avdragsrätt.</strong> Målet är att hela kostnaden ska motsvaras av verkliga, marknadsmässigt värderade motprestationer. Den
        slutliga bedömningen görs av er ekonomiansvarige eller revisor utifrån gällande regler.
      </Note>
    </ReportPage>
  );
}

/* 11. Dokumentation och verifiering */
export function DocumentsPage() {
  return (
    <ReportPage n={11} section="Dokumentation">
      <PageTitle
        eyebrow="5 · Dokumentation och verifiering"
        title="Bilagor"
        lead="Alla verifikationer på ett ställe, kopplade till rätt motprestation. Klicka på en bilaga för att öppna den."
      />
      <Table className="[&_td]:py-1">
        <thead>
          <tr>
            <th>Bilaga</th>
            <th>Referens</th>
            <th>Datum</th>
            <th>Styrker</th>
          </tr>
        </thead>
        <tbody>
          {attachments.map((a) => (
            <tr key={a.id} className="align-top">
              <td className="w-[34%]">
                <AttachmentLink id={a.id} />
                <span className="block text-[11px] text-ink-muted">{a.kind}</span>
              </td>
              <td className="text-[11px] whitespace-nowrap">{a.ref}</td>
              <td className="text-[11px] whitespace-nowrap">{formatDate(a.date)}</td>
              <td className="text-[11.5px] text-ink-muted">{a.proves}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </ReportPage>
  );
}
