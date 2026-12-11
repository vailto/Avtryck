"use client";

import { Check, Copy, Download } from "lucide-react";
import { BeforeAfter } from "@/components/project/before-after";
import { FollowUpPanel } from "@/components/project/follow-up";
import Link from "next/link";
import { useRef, useState } from "react";
import { RequirePersona } from "@/components/demo/require-persona";
import { Container } from "@/components/layout/container";
import { Certificate, FramedCertificate } from "@/components/material/certificate";
import { FilmPreview } from "@/components/material/film-preview";
import { downloadCertificatePdf, downloadReportPdf, downloadSvg, downloadText } from "@/components/material/pdf/download";
import { Plaque } from "@/components/material/plaque";
import { PhoneFeed, ReceptionScene, WallScene } from "@/components/material/scenes";
import { linkedInText, SomeCard, someFormats, Template } from "@/components/material/some";
import { useOrigin } from "@/components/material/use-origin";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { certificateFor, plaqueFor, reportFor } from "@/data/materials";
import { pressReleaseFor, pressReleaseText } from "@/data/press";
import { MAIN_COMPANY_ID } from "@/data/seed/catalog";
import { valueAreas } from "@/data/offer";
import { companyProjectDeliveries, projectBySlug } from "@/data/selectors";
import type { DeliveryState } from "@/domain/deliveries";
import { useDemoData } from "@/data/use-demo-data";
import { measurementKindLabel } from "@/domain/impact";
import { formatPercent, formatSek } from "@/domain/money";
import { cn } from "@/lib/cn";
import { formatDate, formatMonth, formatNumber } from "@/lib/format";

const sections = [
  { id: "diplom", label: "Diplom" },
  { id: "plakett", label: "Plakett" },
  { id: "film", label: "Projektfilm" },
  { id: "some", label: "SoMe-paket" },
  { id: "press", label: "Press" },
  { id: "rapport", label: "Impact Report" },
];

export function ProjectMaterial({ slug }: { slug: string }) {
  return (
    <RequirePersona role="company" fallback={{ role: "company", companyId: MAIN_COMPANY_ID }} title="Materialet är till för företagets sponsorer">
      <Content slug={slug} />
    </RequirePersona>
  );
}

function Section({ id, title, lead, children, actions }: { id: string; title: string; lead: string; children: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <section id={id} data-tour={id} className="flex scroll-mt-32 flex-col gap-6 border-t border-line pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex max-w-2xl flex-col gap-1.5">
          <h2 className="text-2xl tracking-tight">{title}</h2>
          <p className="text-sm text-ink-muted">{lead}</p>
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
      {children}
    </section>
  );
}

function useBusy() {
  const [busy, setBusy] = useState<string | null>(null);
  const run = async (key: string, fn: () => Promise<void>) => {
    setBusy(key);
    try {
      await fn();
    } finally {
      setBusy(null);
    }
  };
  return { busy, run };
}

function Content({ slug }: { slug: string }) {
  const { dataset, persona, today } = useDemoData();
  const origin = useOrigin();
  const plaqueRef = useRef<SVGSVGElement>(null);
  const { busy, run } = useBusy();
  const [copied, setCopied] = useState(false);
  const [pressCopied, setPressCopied] = useState(false);
  const [messageCopied, setMessageCopied] = useState(false);

  const project = projectBySlug(dataset, slug);
  if (persona.role !== "company" || !project) return null;
  const cert = certificateFor(dataset, project.id, persona.companyId);
  const report = reportFor(dataset, project.id, persona.companyId);
  const plaque = plaqueFor(dataset, project.id);
  const press = pressReleaseFor(dataset, project.id, persona.companyId);
  const deliveries = cert ? companyProjectDeliveries(dataset, project.id, cert.tier.tone, today) : [];

  if (!cert || !report || !plaque || !press) {
    return (
      <Container className="py-20">
        <EmptyState
          title="Materialet är inte klart ännu"
          action={
            <ButtonLink href={`/projekt/${slug}`} variant="secondary">
              Till projektet
            </ButtonLink>
          }
        >
          Diplom, plakett, film, SoMe-paket och Impact Report skapas när projektet är färdigställt.
        </EmptyState>
      </Container>
    );
  }

  const physical = cert.tier.exposure >= 3;
  const onPlaque = cert.tier.exposure >= 2;
  const text = linkedInText(cert, report);
  const reported = report.metrics.filter((m) => m.kind !== "expected" && m.metric.aggregatable);

  return (
    <div>
      <section className="border-b border-line bg-surface">
        <Container className="flex flex-col gap-6 pt-10">
          <Link href="/foretag/material" className="text-sm text-ink-muted hover:text-ink">
            Marknadsföringsbibliotek
          </Link>
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl tracking-tight">{project.name}</h1>
            <p className="text-sm text-ink-muted">
              {cert.company.name} · {cert.tier.name} · {cert.amount} · Färdigställt {formatDate(cert.completedAt)}
            </p>
          </div>
          <nav className="-mb-px flex gap-6 overflow-x-auto text-sm" aria-label="Material">
            {sections.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="border-b-2 border-transparent pb-3 whitespace-nowrap text-ink-muted hover:border-line-strong hover:text-ink"
              >
                {s.label}
              </a>
            ))}
          </nav>
        </Container>
      </section>

      <Container className="flex flex-col gap-14 py-12">
        <Section
          id="diplom"
          title="Projektdiplom"
          lead={`Unikt för ${cert.company.name} och projektet, med certifikatsnummer och QR-kod till projektsidan.${physical ? " I er nivå ingår ett inramat, tryckt diplom." : ""}`}
          actions={
            <Button onClick={() => run("cert", () => downloadCertificatePdf(cert, origin))} disabled={busy === "cert"}>
              <Download /> {busy === "cert" ? "Skapar PDF…" : "Ladda ner PDF"}
            </Button>
          }
        >
          <div className={cn("grid items-center gap-10", physical && "lg:grid-cols-2")}>
            <div className="flex flex-col gap-2">
              <Certificate data={cert} origin={origin} className="border border-line shadow-soft" />
              <span className="text-xs text-ink-subtle">Digitalt diplom</span>
            </div>
            {physical && (
              <div className="flex flex-col gap-2">
                <ReceptionScene>
                  <FramedCertificate data={cert} origin={origin} />
                </ReceptionScene>
                <span className="text-xs text-ink-subtle">Tryckt diplom i ram, 40 × 30 cm. Skickas till er reception.</span>
              </div>
            )}
          </div>
        </Section>

        <Section
          id="plakett"
          title="Plakett vid anläggningen"
          lead={
            onPlaque
              ? `${cert.company.name} finns med på plaketten. Partners grupperas efter sponsringsnivå, och QR-koden leder till projektets sida.`
              : "Plaketten visar projektets partners från Silver och uppåt. Er nivå syns på projektsidan och i rapporten."
          }
          actions={
            <Button variant="secondary" onClick={() => plaqueRef.current && downloadSvg(plaqueRef.current, `plakett-${project.slug}.svg`)}>
              <Download /> Produktionsunderlag (SVG)
            </Button>
          }
        >
          <WallScene className="mx-auto w-full max-w-5xl">
            <Plaque ref={plaqueRef} data={plaque} origin={origin} />
          </WallScene>
          <p className="text-xs text-ink-subtle">Förhandsvisning, 600 × 400 mm. Tillverkning och montering sker efter godkännande från markägaren.</p>
        </Section>

        <Section
          id="film"
          title="Projektfilm"
          lead="Gemensam projektfilm från plats till invigning. Företagsanpassade versioner för LinkedIn, rekrytering och internkommunikation kan beställas som tillval."
        >
          <div className="max-w-4xl">
            <FilmPreview report={report} />
          </div>
        </Section>

        <Section
          id="some"
          title="SoMe-paket"
          lead="Ett färdigt inlägg som både ni och föreningen kan dela. Avtryck delar det också och taggar er båda. Innehållet hämtas från projektets uppföljning."
        >
          <div className="grid items-center gap-10 rounded-lg bg-sand-100 p-8 md:grid-cols-[300px_minmax(0,1fr)]">
            <figure className="flex flex-col gap-3">
              <PhoneFeed company={cert.company.name} initials={cert.company.logoInitials} text={text}>
                <div
                  style={{
                    width: 1080,
                    height: 1080,
                    transform: `scale(${280 / 1080})`,
                    transformOrigin: "top left",
                  }}
                >
                  <Template id="linkedin" cert={cert} report={report} />
                </div>
              </PhoneFeed>
              <figcaption className="text-center text-xs text-ink-subtle">Så ser inlägget ut i flödet</figcaption>
            </figure>
            <div className="flex max-w-2xl flex-col gap-3 rounded-lg border border-line bg-surface p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Förslag på LinkedIn-text</span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    void navigator.clipboard?.writeText(text);
                    setCopied(true);
                    window.setTimeout(() => setCopied(false), 2000);
                  }}
                >
                  {copied ? <Check /> : <Copy />} {copied ? "Kopierad" : "Kopiera"}
                </Button>
              </div>
              <p className="text-sm leading-relaxed whitespace-pre-line text-ink-muted">{text}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-start gap-8">
            {someFormats.map((f) => (
              <SomeCard key={f.id} format={f} cert={cert} report={report} previewWidth={f.h > f.w ? 200 : 320} />
            ))}
          </div>
        </Section>

        <Section
          id="press"
          title="Pressmaterial"
          lead="Ett färdigt pressmeddelande till lokala medier, med faktaruta. Citaten är exempel som ni och föreningen ersätter med egna innan utskick."
          actions={
            <>
              <Button
                variant="secondary"
                onClick={() => {
                  void navigator.clipboard?.writeText(pressReleaseText(press));
                  setPressCopied(true);
                  window.setTimeout(() => setPressCopied(false), 2000);
                }}
              >
                {pressCopied ? <Check /> : <Copy />} {pressCopied ? "Kopierat" : "Kopiera"}
              </Button>
              <Button onClick={() => downloadText(pressReleaseText(press), `pressmeddelande-${project.slug}.txt`)}>
                <Download /> Ladda ner
              </Button>
            </>
          }
        >
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
            <article className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-8">
              <span className="eyebrow">Pressmeddelande</span>
              <h3 className="font-display font-semibold text-2xl leading-snug">{press.headline}</h3>
              <p className="font-medium">{press.lead}</p>
              {press.body.map((b) => (
                <p key={b} className="leading-relaxed text-ink-muted">
                  {b}
                </p>
              ))}
              {press.quotes.map((q) => (
                <blockquote key={q.role} className="border-l-2 border-forest-700 pl-4">
                  <p className="font-display font-semibold text-lg italic">”{q.text}”</p>
                  <footer className="mt-1 text-sm text-ink-muted">
                    {q.name}, {q.role} <span className="ml-1 rounded bg-sand-100 px-1.5 py-0.5 text-[11px] text-ink-subtle">Exempelcitat</span>
                  </footer>
                </blockquote>
              ))}
              <div className="mt-2 border-t border-line pt-4 text-sm text-ink-muted">
                <span className="font-semibold text-ink">Om Avtryck. </span>
                {press.about}
              </div>
            </article>
            <aside className="flex h-fit flex-col gap-3 rounded-lg bg-sand-100 p-6">
              <span className="font-semibold">Fakta</span>
              <dl className="flex flex-col gap-3 text-sm">
                {press.facts.map((f) => (
                  <div key={f.label} className="flex flex-col">
                    <dt className="text-xs text-ink-subtle">{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
            </aside>
          </div>
        </Section>

        <Section
          id="rapport"
          title="Avtryck Impact Report"
          lead="Vad det blev: före och efter, vad projektet som helhet har åstadkommit, ert bidrag och era leveranser. Den är inte en certifiering enligt lagstadgade rapporteringskrav."
          actions={
            <Button onClick={() => run("report", () => downloadReportPdf(report, origin))} disabled={busy === "report"}>
              <Download /> {busy === "report" ? "Skapar PDF…" : "Ladda ner Impact Report"}
            </Button>
          }
        >
          {report.followUp && <FollowUpPanel followUp={report.followUp} stage="after" organization={report.organization.name} />}
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
            {project.beforeAfter && <BeforeAfter pair={project.beforeAfter} initial="after" />}
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-5 text-sm">
                <h3 className="font-semibold">Leveranser, {cert.tier.name}</h3>
                {valueAreas.map((area) => {
                  const items = deliveries.filter((x) => x.deliverable.area === area.id);
                  if (items.length === 0) return null;
                  return (
                    <div key={area.id} className="flex flex-col gap-2">
                      <span className="text-xs font-semibold tracking-wide text-forest-800 uppercase">{area.title}</span>
                      <ul className="flex flex-col gap-2">
                        {items.map((x) => (
                          <li key={x.deliverable.id} className="flex flex-col gap-1">
                            <span className="flex items-start justify-between gap-3">
                              <span>{x.title}</span>
                              <DeliveryBadge state={x.state} at={x.at} />
                            </span>
                            {x.state !== "upcoming" && x.deliverable.anchor && (
                              <a href={x.deliverable.anchor} className="text-xs text-forest-700 underline-offset-4 hover:underline">
                                Se det som levererats
                              </a>
                            )}
                            {x.deliverable.delivery === "articles" && report.updates.length > 0 && (
                              <details className="text-xs">
                                <summary className="cursor-pointer text-forest-700">Se de {report.updates.length} publicerade delarna</summary>
                                <ol className="mt-1.5 flex flex-col gap-1 border-l border-line pl-3 text-ink-muted">
                                  {report.updates.map((u) => (
                                    <li key={u.at + u.title}>
                                      {formatDate(u.at)} · <span className="text-ink">{u.title}</span>
                                    </li>
                                  ))}
                                </ol>
                              </details>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
              <div className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-5 text-sm">
                <h3 className="font-semibold">Ekonomiskt underlag</h3>
                <p className="text-ink-muted">
                  {cert.amount} till {report.organization.name} via Avtryck, med avtal, fakturor och leveransbekräftelser.
                  {deliveries.some((x) => x.deliverable.id === "finance-report")
                    ? " Ekonomirapporten med värdering, bokföringsunderlag och periodisering ingår på er nivå."
                    : " Ekonomirapporten med värdering, bokföringsunderlag och periodisering ingår i premiumpaketet."}
                </p>
                <Link href="/for-foretag/exempelrapport" className="text-xs text-forest-700 underline-offset-4 hover:underline">
                  Se hur ekonomirapporten ser ut
                </Link>
              </div>
              <div className="flex flex-col gap-2 rounded-lg border border-dashed border-line-strong bg-surface p-5 text-sm">
                <h3 className="flex flex-wrap items-center justify-between gap-2 font-semibold">
                  Treårsuppföljning
                  <span className="rounded-full border border-line px-2 py-0.5 text-xs font-normal text-ink-muted">Planerad {formatDate(report.followUpAt)}</span>
                </h3>
                <p className="text-ink-muted">
                  Ni och föreningen får samma frågor igen och kan skicka med en bild. Svaren blir ett reportage som ni kan dela.
                </p>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line lg:grid-cols-4">
            <div className="flex flex-col gap-1 bg-surface p-5">
              <span className="tabular text-2xl font-semibold">{formatSek(report.amountOre)}</span>
              <span className="text-sm text-ink-muted">{cert.company.name}s bidrag</span>
            </div>
            <div className="flex flex-col gap-1 bg-surface p-5">
              <span className="tabular text-2xl font-semibold">{formatPercent(report.share)}</span>
              <span className="text-sm text-ink-muted">Andel av finansieringen</span>
            </div>
            <div className="flex flex-col gap-1 bg-surface p-5">
              <span className="tabular text-2xl font-semibold">{formatSek(report.committedOre)}</span>
              <span className="text-sm text-ink-muted">Total finansiering från {report.sponsors.length} företag</span>
            </div>
            {reported.slice(0, 1).map((m) => (
              <div key={m.metric.id} className="flex flex-col gap-1 bg-surface p-5">
                <span className="tabular text-2xl font-semibold">
                  {formatNumber(m.value)} <span className="text-base font-normal text-ink-muted">{m.metric.unit}</span>
                </span>
                <span className="text-sm text-ink-muted">
                  {m.metric.label}, hela projektet · {measurementKindLabel[m.kind].toLowerCase()}
                </span>
              </div>
            ))}
          </div>
          {report.followUp && (
            <div className="flex max-w-3xl flex-col gap-2 rounded-lg border-l-4 border-forest-800 bg-surface p-5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold">Ett budskap ni kan använda</span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    void navigator.clipboard?.writeText(report.followUp!.sponsorMessage);
                    setMessageCopied(true);
                    window.setTimeout(() => setMessageCopied(false), 2000);
                  }}
                >
                  {messageCopied ? <Check /> : <Copy />} {messageCopied ? "Kopierat" : "Kopiera"}
                </Button>
              </div>
              <p className="leading-relaxed">”{report.followUp.sponsorMessage}”</p>
            </div>
          )}
        </Section>
      </Container>
    </div>
  );
}

function DeliveryBadge({ state, at }: { state: DeliveryState; at?: string }) {
  if (state === "delivered")
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-forest-50 px-2 py-0.5 text-xs font-medium text-forest-800">
        <Check className="size-3" aria-hidden /> Levererat
      </span>
    );
  if (state === "ongoing") return <span className="shrink-0 rounded-full bg-sand-100 px-2 py-0.5 text-xs text-ink-muted">Löpande</span>;
  return <span className="shrink-0 rounded-full border border-line px-2 py-0.5 text-xs text-ink-muted">Planerat {at ? formatMonth(at) : ""}</span>;
}
