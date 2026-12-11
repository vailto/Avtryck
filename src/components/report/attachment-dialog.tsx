"use client";

import Link from "next/link";
import { Dialog } from "@/components/ui/dialog";
import {
  agreement,
  attachments,
  company,
  counterperformances,
  invoices,
  type AttachmentId,
  type SponsorReport,
} from "@/data/sponsor-report";
import { formatSek } from "@/domain/money";
import { formatDate, formatNumber } from "@/lib/format";
import { Table } from "./report-ui";

/** Förhandsvisning av en bilaga. Dokumenten är exempel som visar vad som sparas, inte riktiga verifikationer. */
export function AttachmentDialog({ id, onClose, r }: { id: AttachmentId | null; onClose: () => void; r: SponsorReport }) {
  const a = attachments.find((x) => x.id === id);
  return (
    <Dialog open={!!a} onClose={onClose} title={a?.title ?? ""} className="max-w-2xl">
      {a && (
        <div className="flex flex-col gap-4 text-sm">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
            <span>{a.kind}</span>
            <span>{a.ref}</span>
            <span>{formatDate(a.date)}</span>
            <span className="rounded-full border border-line-strong px-2 py-0.5">Exempeldokument</span>
          </div>
          <p className="text-ink-muted">{a.proves}</p>
          <div className="rounded-md border border-line bg-canvas p-4">
            <Body id={a.id} r={r} />
          </div>
        </div>
      )}
    </Dialog>
  );
}

function Body({ id, r }: { id: AttachmentId; r: SponsorReport }) {
  switch (id) {
    case "avtal":
      return (
        <div className="flex flex-col gap-3 text-[13px]">
          <p className="font-semibold">Sponsoravtal {agreement.ref}</p>
          <ul className="list-disc pl-4 text-ink-muted">
            {agreement.parties.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <p>
            Projektfinansiering {formatSek(agreement.sponsorshipOre)} och premiumpaket {formatSek(agreement.premiumOre)} (listpris {formatSek(r.premium.listOre)}, paketrabatt {formatSek(r.premium.discountOre)}), exklusive moms. Fakturering sker först när
            projektets grundnivå är nådd och föreningen bekräftat projektstart. Blir projektet inte av betalas ingenting.
          </p>
          <p className="font-medium">Bilaga 1: motprestationer</p>
          <Table>
            <tbody>
              {counterperformances.map((c) => (
                <tr key={c.id}>
                  <td>{c.title}</td>
                  <td className="text-ink-muted">{c.period}</td>
                  <td className="tabular text-right">{formatSek(c.marketValueOre)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
          <p className="text-xs text-ink-muted">Undertecknat digitalt {formatDate(agreement.signedAt)} av samtliga parter.</p>
        </div>
      );
    case "faktura-1":
    case "faktura-2": {
      const inv = invoices.find((i) => i.id === id);
      const v = r.invoicesWithVat.find((i) => i.id === id);
      if (!inv || !v) return null;
      return (
        <div className="flex flex-col gap-3 text-[13px]">
          <div className="flex justify-between gap-4">
            <div>
              <p className="font-semibold">Faktura {inv.ref}</p>
              <p className="text-xs text-ink-muted">{inv.issuer}</p>
            </div>
            <div className="text-right text-xs text-ink-muted">
              <p>Fakturadatum {formatDate(inv.issuedAt)}</p>
              <p>Förfallodatum {formatDate(inv.dueAt)}</p>
            </div>
          </div>
          <p className="text-xs">
            Till: {company.name}, kundnummer {company.customerNo}, referens {company.contacts[1].name}, kostnadsställe {company.costCenter}. Avtal {agreement.ref},
            projekt {agreement.projectNo}.
          </p>
          <Table>
            <tbody>
              {id === "faktura-2" ? (
                <>
                  <tr>
                    <td>{inv.title}, listpris</td>
                    <td className="tabular text-right">{formatSek(r.premium.listOre)}</td>
                  </tr>
                  <tr>
                    <td className="text-ink-muted">Paketrabatt</td>
                    <td className="tabular text-right">−{formatSek(r.premium.discountOre)}</td>
                  </tr>
                  <tr>
                    <td>Paketpris</td>
                    <td className="tabular text-right">{formatSek(v.netOre)}</td>
                  </tr>
                </>
              ) : (
                <tr>
                  <td>{inv.title}</td>
                  <td className="tabular text-right">{formatSek(v.netOre)}</td>
                </tr>
              )}
              <tr>
                <td className="text-ink-muted">Moms 25 %</td>
                <td className="tabular text-right">{formatSek(v.vatOre)}</td>
              </tr>
              <tr className="font-semibold">
                <td>Att betala</td>
                <td className="tabular text-right">{formatSek(v.grossOre)}</td>
              </tr>
            </tbody>
          </Table>
          <p className="text-xs text-forest-800">Betald {formatDate(inv.paidAt)}</p>
        </div>
      );
    }
    case "betalning":
      return (
        <Table>
          <tbody>
            {invoices.map((inv) => (
              <tr key={inv.id}>
                <td>{inv.ref}</td>
                <td>{formatDate(inv.paidAt)}</td>
                <td className="tabular text-right">{formatSek(r.invoicesWithVat.find((v) => v.id === inv.id)?.grossOre ?? 0)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      );
    case "markagare":
      return (
        <p className="text-[13px]">
          Göteborgs Stad, som äger marken, medger att en skylt på högst 200 × 100 cm sätts upp vid planens entré från invigningen och i tio år, enligt situationsplanen.
          Föreningen ansvarar för skötsel och nedmontering.
        </p>
      );
    case "skylt-foto":
      return (
        <figure className="flex flex-col gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/material/plakett.webp" alt="Skylt på stängslet vid en fotbollsplan där barn spelar" className="aspect-[16/9] w-full rounded object-cover" />
          <figcaption className="text-xs text-ink-muted">Exempelbild. Fotograferad vid montering, med datum och plats i bildens metadata.</figcaption>
        </figure>
      );
    case "digital-skarm":
      return (
        <div className="flex flex-col gap-2 text-[13px]">
          <p>Skärmbilder tas automatiskt när exponeringen publiceras och en gång i kvartalet så länge avtalet löper.</p>
          <Link href={`/projekt/${r.projectSlug}`} className="text-forest-700 underline-offset-4 hover:underline">
            Öppna projektsidan i demon
          </Link>
        </div>
      );
    case "artiklar":
    case "some": {
      const c = counterperformances.find((x) => x.id === id);
      return (
        <Table>
          <tbody>
            {c?.timeline.map((t) => (
              <tr key={t.at}>
                <td className="whitespace-nowrap">{formatDate(t.at)}</td>
                <td>{t.label}</td>
                <td className={t.done ? "text-forest-800" : "text-ink-muted"}>{t.done ? "Publicerad" : "Planerad"}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      );
    }
    case "statistik":
      return (
        <Table>
          <thead>
            <tr>
              <th>Kanal</th>
              <th className="text-right">Värde</th>
              <th>Hur säkert</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["Projektsidan, sidvisningar mar–okt 2027", 9_400, "Uppmätt"],
              ["Sociala medier, räckvidd för fem inlägg", 14_200, "Uppmätt"],
              ["Filmen, visningar", 3_100, "Uppmätt"],
              ["Förbipasserande vid skylten per dygn", 1_400, "Uppskattat, räknat en vardag och en helgdag"],
            ].map(([k, v, how]) => (
              <tr key={k as string}>
                <td>{k}</td>
                <td className="tabular text-right">{formatNumber(v as number)}</td>
                <td className="text-ink-muted">{how}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      );
    case "foto-film":
      return (
        <figure className="flex flex-col gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/foto/invigning.webp" alt="Invigning av en idrottsplats med barn och ledare" className="aspect-[16/9] w-full rounded object-cover" />
          <figcaption className="text-xs text-ink-muted">30 bilder levererade 19 jun 2027. Film och tre klipp levererade 3 jul 2027. Exempelbild.</figcaption>
        </figure>
      );
    case "nyttjanderatt":
      return (
        <p className="text-[13px]">
          Kvarnbackens IF upplåter till {company.name} rätt att använda projektets namn, föreningens logotyp, artikeltexter och citat i egna kanaler och i betald
          annonsering, från 1 mar 2027 till 28 feb 2030. Bild- och filmrätt regleras i produktionsavtalen.
        </p>
      );
    case "vardering":
      return (
        <Table>
          <tbody>
            {counterperformances.map((c) => (
              <tr key={c.id} className="align-top">
                <td>{c.title}</td>
                <td className="text-ink-muted">{c.method}</td>
                <td className="tabular text-right">{formatSek(c.marketValueOre)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      );
    case "leveranser":
      return (
        <Table>
          <tbody>
            {counterperformances
              .flatMap((c) => c.timeline.filter((t) => t.done).map((t) => ({ ...t, by: c.responsible })))
              .sort((a, b) => a.at.localeCompare(b.at))
              .map((t) => (
                <tr key={t.at + t.label}>
                  <td className="whitespace-nowrap">{formatDate(t.at)}</td>
                  <td>{t.label}</td>
                  <td className="text-ink-muted">Bekräftad av {t.by}</td>
                </tr>
              ))}
          </tbody>
        </Table>
      );
  }
}
