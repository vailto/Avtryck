"use client";
import type { ReactNode } from "react";

import { CalendarDays, CircleCheck, Coins, FileText, MapPin, Megaphone, Sprout } from "lucide-react";
import Link from "next/link";
import { CategoryDonut, CumulativeArea } from "@/components/charts/charts";
import { RegionMap } from "@/components/charts/region-map";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionHeading } from "@/components/ui/section-heading";
import { SponsorBriefCard } from "@/components/sponsor/sponsor-brief";
import { TierMark } from "@/components/ui/tier-mark";
import { companyBriefs } from "@/data/reporting";
import { MAIN_COMPANY_ID, SECOND_COMPANY_ID } from "@/data/seed/catalog";
import { companyById, companyInsights, companyPath } from "@/data/selectors";
import { useDemo } from "@/data/store";
import { useDemoData } from "@/data/use-demo-data";
import { projectProgress } from "@/domain/execution";
import { ProjectResultCard } from "@/components/sponsor/project-result";
import { formatSek, formatSekCompact } from "@/domain/money";
import { executionStatusLabel, fundingStatusLabel, isCompleted } from "@/domain/status";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";

export function CompanyDashboard() {
  const { hydrated, dataset, today, persona } = useDemoData();
  const setPersona = useDemo((s) => s.setPersona);

  if (!hydrated) return <div className="min-h-screen" />;

  if (persona.role !== "company") {
    return (
      <Container className="py-20">
        <EmptyState
          title="Företagsöversikten visas för inloggade företag"
          action={<Button onClick={() => setPersona({ role: "company", companyId: MAIN_COMPANY_ID })}>Visa som Nordvik Fastigheter</Button>}
        >
          Du visar demon som en annan roll just nu.
        </EmptyState>
      </Container>
    );
  }

  const d = companyInsights(dataset, persona.companyId, today);
  const briefs = companyBriefs(dataset, persona.companyId, today);
  const demoCompanies = [MAIN_COMPANY_ID, SECOND_COMPANY_ID].map((id) => companyById(dataset, id)!);
  const budgetUsed = d.company.annualBudgetOre > 0 ? Math.min(1, d.thisYearOre / d.company.annualBudgetOre) : 0;

  return (
    <div>
      <section className="border-b border-line bg-surface">
        <Container className="flex flex-col gap-10 py-12">
          <DemoCompanySwitch companies={demoCompanies} currentId={d.company.id} onPick={(id) => setPersona({ role: "company", companyId: id })} />
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="flex items-center gap-4">
              <span className="flex size-14 items-center justify-center rounded-md bg-forest-800 text-lg font-semibold text-white" aria-hidden>
                {d.company.logoInitials}
              </span>
              <div className="flex flex-col gap-1">
                <span className="eyebrow">Ert samhällsengagemang</span>
                <h1 className="text-4xl tracking-tight">{d.company.name}</h1>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <ButtonLink href={companyPath(d.company.id)} variant="ghost">
                Offentlig profil
              </ButtonLink>
              <ButtonLink href="/foretag/material" variant="secondary">
                Marknadsföringsbibliotek
              </ButtonLink>
              <ButtonLink href="/projekt">Hitta nya projekt</ButtonLink>
            </div>
          </div>

          <div data-tour="kpi" className="grid grid-cols-2 gap-3 md:grid-cols-5">
            <KpiTile icon={<Coins aria-hidden />} value={formatSekCompact(d.totalOre)} label="Total finansiering" />
            <KpiTile icon={<CalendarDays aria-hidden />} value={formatSekCompact(d.thisYearOre)} label={`Finansiering ${d.year}`} />
            <KpiTile icon={<Sprout aria-hidden />} value={d.projectCount} label="Backade projekt" />
            <KpiTile icon={<CircleCheck aria-hidden />} value={d.completed} label="Genomförda" />
            <KpiTile icon={<MapPin aria-hidden />} value={d.municipalities} label="Kommuner" />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex flex-col gap-1 text-sm sm:flex-row sm:items-baseline sm:justify-between">
              <span className="font-medium">Samhällsbudget {d.year}</span>
              <span className="tabular text-ink-muted">
                {formatSek(d.thisYearOre)} av {formatSek(d.company.annualBudgetOre)} · {formatSek(d.budgetLeftOre)} kvar
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-sand-200">
              <div className="h-full rounded-full bg-forest-700 transition-[width] duration-700" style={{ width: `${budgetUsed * 100}%` }} />
            </div>
          </div>
        </Container>
      </section>

      <Container className="flex flex-col gap-14 py-12">
        <section className="flex flex-col gap-6">
          <SectionHeading eyebrow="Överblick" title="Ert engagemang över tid och på kartan">
            Hur er samhällsbudget har vuxit över tid, hur den fördelas mellan områden och var projekten finns.
          </SectionHeading>
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_400px]">
            <div className="flex flex-col gap-4">
              <ChartCard title="Ert bidrag över tid" text="Ackumulerad finansiering sedan första projektet. Hovra för att se en viss månad.">
                <CumulativeArea data={d.cumulative} caption="Ackumulerad finansiering" />
              </ChartCard>
              <ChartCard
                title="Projekt per område"
                text={`${d.projectCount} projekt hos ${d.organizationCount} föreningar, tillsammans med ${d.coSponsorCount} andra företag. Andel av ert belopp.`}
              >
                <CategoryDonut data={d.byCategory} />
              </ChartCard>
            </div>
            <ChartCard title="Var ni gör skillnad" text={`${d.municipalities} kommuner. Håll över en punkt för att se projektet.`}>
              <RegionMap
                places={d.places.map((p) => ({
                  project: p.project,
                  phase: p.phase,
                  label: p.tier.name,
                }))}
              />
            </ChartCard>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          <UnderlagCard
            href="/foretag/hallbarhetsrapport"
            icon={<FileText className="size-5" aria-hidden />}
            title="Hållbarhetsrapport"
            text="En färdig sammanställning av året att använda i hållbarhetsredovisningen eller årsredovisningen. Siffrorna räknas fram ur era projekt."
          />
          <UnderlagCard
            href="/foretag/employer-branding"
            icon={<Megaphone className="size-5" aria-hidden />}
            title="Employer branding"
            text="Texter och bilder om ert engagemang för karriärsidan, intranätet och LinkedIn. Klara att kopiera."
          />
        </section>

        <section className="flex flex-col gap-6">
          <SectionHeading eyebrow="Impact" title="Det ni har varit med och möjliggjort">
            Vad varje genomfört projekt har åstadkommit som helhet, med ert bidrag i kronor och er andel av finansieringen.
          </SectionHeading>
          {d.results.length === 0 ? (
            <EmptyState title="Inga resultat ännu">Resultaten visas här när era projekt börjar rapportera.</EmptyState>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {d.results.slice(0, 6).map((r, i) => (
                // Mobilen visar de tre senaste; resten finns i hållbarhetsrapporten.
                <li key={r.project.id} className={i >= 3 ? "hidden md:block" : undefined}>
                  <ProjectResultCard result={r} />
                </li>
              ))}
            </ul>
          )}
          {d.ongoing > 0 && (
            <p className="text-sm text-ink-muted">
              {d.ongoing} pågående projekt rapporterar sina resultat när de är genomförda. De visas då här automatiskt.
            </p>
          )}
        </section>

        <section className="flex flex-col gap-6">
          <SectionHeading eyebrow="Projekt" title="Era projekt och leveranser">
            Varje motprestation och rapport i avtalen följs upp: vad ni har fått, vad som löper och vad som återstår att leverera.
          </SectionHeading>
          <div className="grid grid-cols-3 gap-3">
            <DeliveryTile value={d.deliveries.delivered} label="Levererat" />
            <DeliveryTile value={d.deliveries.ongoing} label="Löpande" />
            <DeliveryTile value={d.deliveries.upcoming} label="Återstår" />
          </div>
          <div className="relative overflow-x-auto rounded-lg border border-line bg-surface">
            <table className="w-full min-w-[1000px] text-sm">
              <thead className="bg-sand-50 text-left text-xs text-ink-muted">
                <tr>
                  <th className="px-5 py-3 font-medium">Projekt</th>
                  <th className="px-5 py-3 font-medium">Nivå</th>
                  <th className="px-5 py-3 text-right font-medium">Belopp</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Framsteg</th>
                  <th className="px-5 py-3 font-medium">Leveranser</th>
                  <th className="px-5 py-3 text-right font-medium">Datum</th>
                  <th className="px-5 py-3 font-medium">
                    <span className="sr-only">Material</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {d.rows.map((r) => {
                  const done = isCompleted(r.project.executionStatus);
                  const status = done
                    ? "Genomfört"
                    : r.project.executionStatus !== "not_started"
                      ? executionStatusLabel[r.project.executionStatus]
                      : fundingStatusLabel[r.funding.status];
                  return (
                    <tr key={r.sponsorship.id} className="hover:bg-sand-50">
                      <td className="px-5 py-3.5">
                        <Link href={`/projekt/${r.project.slug}`} className="font-medium hover:text-forest-700">
                          {r.project.name}
                        </Link>
                        <div className="text-xs text-ink-subtle">{r.project.location.municipality}</div>
                      </td>
                      <td className="px-5 py-3.5">
                        <TierMark tone={r.tier.tone} name={r.tier.name} className="font-normal" />
                      </td>
                      <td className="tabular px-5 py-3.5 text-right">{formatSek(r.sponsorship.amountOre)}</td>
                      <td className="px-5 py-3.5">
                        <Badge tone={done ? "positive" : "neutral"}>{status}</Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        {(() => {
                          const pr = projectProgress(r.project, r.funding);
                          return (
                            <div className="flex w-36 flex-col gap-1.5">
                              <div className="h-1.5 overflow-hidden rounded-full bg-sand-200">
                                <div
                                  className={cn(
                                    "h-full rounded-full",
                                    pr.phase === "done" ? "bg-positive" : pr.phase === "funding" ? "bg-forest-500" : "bg-forest-700",
                                  )}
                                  style={{ width: `${pr.ratio * 100}%` }}
                                />
                              </div>
                              <span className="text-xs text-ink-muted">{pr.label}</span>
                            </div>
                          );
                        })()}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-col text-xs">
                          <span className="text-ink">
                            {r.deliveryCounts.delivered} av {r.deliveries.length} levererade
                          </span>
                          <span className="text-ink-muted">
                            {r.deliveryCounts.ongoing > 0 ? `${r.deliveryCounts.ongoing} löpande · ` : ""}
                            {r.deliveryCounts.upcoming} återstår
                          </span>
                        </div>
                      </td>
                      <td className="tabular px-5 py-3.5 text-right text-ink-muted">{formatDate(r.sponsorship.createdAt)}</td>
                      <td className="px-5 py-3.5 text-right">
                        {r.project.completedAt && (
                          <Link href={`/foretag/material/${r.project.slug}`} className="text-xs font-medium text-forest-700 hover:underline">
                            Diplom och material
                          </Link>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="flex flex-col gap-6">
          <SectionHeading eyebrow="Senaste nytt" title="Uppdateringar från era projekt">
            Föreningen skriver uppdateringen en gång. Ni får den med ert eget bidrag och projektets resultat, klar att dela internt.
          </SectionHeading>
          {briefs.length > 0 && (
            <div data-tour="sammanstallning" className="grid gap-4 lg:grid-cols-2">
              {briefs.map((b) => (
                <SponsorBriefCard key={b.project.id} brief={b} />
              ))}
            </div>
          )}
          <h3 className="text-sm font-medium text-ink-muted">Alla händelser</h3>
          <ol className="flex flex-col divide-y divide-line">
            {d.updates.map(({ event, project }) => (
              <li key={event.id} className="grid gap-1 py-4 sm:grid-cols-[140px_1fr]">
                <span className="text-xs text-ink-subtle">{formatDate(event.at)}</span>
                <div className="flex flex-col gap-1">
                  <span className="text-sm font-medium">{event.title}</span>
                  <Link href={`/projekt/${project.slug}`} className="text-xs text-ink-muted hover:text-forest-700">
                    {project.name}
                  </Link>
                  {event.body && <p className="text-sm text-ink-muted">{event.body}</p>}
                </div>
              </li>
            ))}
          </ol>
        </section>
      </Container>
    </div>
  );
}

function DemoCompanySwitch({ companies, currentId, onPick }: { companies: { id: string; name: string }[]; currentId: string; onPick: (id: string) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
      <span>Exempelföretag i demon:</span>
      {companies.map((c) => (
        <button
          key={c.id}
          onClick={() => onPick(c.id)}
          aria-pressed={c.id === currentId}
          className={cn(
            "rounded-full border px-3 py-1 transition-colors",
            c.id === currentId ? "border-forest-800 bg-forest-800 text-white" : "border-line bg-surface hover:bg-sand-100",
          )}
        >
          {c.name}
        </button>
      ))}
    </div>
  );
}

function UnderlagCard({ href, icon, title, text }: { href: string; icon: ReactNode; title: string; text: string }) {
  return (
    <Link href={href} className="group flex gap-4 rounded-lg border border-line bg-surface p-6 transition-shadow hover:shadow-soft">
      <span className="grid size-10 shrink-0 place-items-center rounded-md bg-forest-50 text-forest-800">{icon}</span>
      <span className="flex flex-col gap-1">
        <span className="font-semibold group-hover:text-forest-700">{title} →</span>
        <span className="text-sm text-ink-muted">{text}</span>
      </span>
    </Link>
  );
}

function KpiTile({ icon, value, label }: { icon: ReactNode; value: ReactNode; label: string }) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-line bg-canvas p-4">
      <span className="flex size-9 items-center justify-center rounded-full bg-forest-50 text-forest-800 [&_svg]:size-[18px]">{icon}</span>
      <div className="flex flex-col gap-0.5">
        <span className="tabular text-2xl font-bold tracking-tight md:text-3xl">{value}</span>
        <span className="text-sm text-ink-muted">{label}</span>
      </div>
    </div>
  );
}

function ChartCard({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-5 rounded-lg border border-line bg-surface p-6 shadow-soft">
      <div className="flex flex-col gap-1">
        <h3 className="font-semibold">{title}</h3>
        <p className="text-sm text-ink-muted">{text}</p>
      </div>
      {children}
    </div>
  );
}

function DeliveryTile({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-lg border border-line bg-surface p-4">
      <span className="tabular text-2xl font-semibold">{value}</span>
      <span className="text-sm text-ink-muted">{label}</span>
    </div>
  );
}
