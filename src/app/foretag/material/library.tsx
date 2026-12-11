"use client";

import { Award, Download, FileText, Film, Image as ImageIcon, Landmark, Megaphone } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { PartnerMarks } from "@/components/material/partner-marks";
import { downloadAnnualReportPdf } from "@/components/material/pdf/download";
import { useOrigin } from "@/components/material/use-origin";
import { Button } from "@/components/ui/button";
import { annualImpactReport } from "@/data/reporting";
import { RequirePersona } from "@/components/demo/require-persona";
import { Container } from "@/components/layout/container";
import { ProjectVisual } from "@/components/project/project-visual";
import { EmptyState } from "@/components/ui/empty-state";
import { TierMark } from "@/components/ui/tier-mark";
import { companyLibrary } from "@/data/materials";
import { MAIN_COMPANY_ID } from "@/data/seed/catalog";
import { companyDashboard, companyPath } from "@/data/selectors";
import { formatSekCompact } from "@/domain/money";
import { cn } from "@/lib/cn";
import { useDemoData } from "@/data/use-demo-data";
import { formatDate } from "@/lib/format";

const kinds = [
  { icon: Award, label: "Diplom" },
  { icon: Landmark, label: "Plakett" },
  { icon: Film, label: "Film" },
  { icon: ImageIcon, label: "SoMe" },
  { icon: FileText, label: "Impact Report" },
];

export function Library() {
  return (
    <RequirePersona role="company" fallback={{ role: "company", companyId: MAIN_COMPANY_ID }} title="Marknadsföringsbiblioteket är till för företag">
      <Content />
    </RequirePersona>
  );
}

const MATERIAL_KINDS = [
  { title: "Årssammanställning", format: "PDF · hela året", src: "/images/material/impact.webp", tab: "year" },
  { title: "Projektfilm", format: "MP4 · per projekt", src: "/images/material/film.webp", tab: "projects" },
  { title: "Diplom", format: "PDF · utskriftsklart", src: "/images/material/diplom.webp", tab: "projects" },
  { title: "Plakett", format: "Skylt på plats", src: "/images/material/plakett.webp", tab: "projects" },
  { title: "SoMe-paket", format: "Inlägg, bilder, texter", src: "/images/material/some.webp", tab: "projects" },
  { title: "Impact Report", format: "PDF · per projekt", src: "/images/rapporter/impactrapport-sida-1.webp", tab: "projects" },
] as const;

function Content() {
  const { dataset, today, persona } = useDemoData();
  const [tab, setTab] = useState<"year" | "projects">("year");
  if (persona.role !== "company") return null;
  const projects = companyLibrary(dataset, persona.companyId);
  const dash = companyDashboard(dataset, persona.companyId, today);
  const upcoming = dash.rows.filter((r) => !r.project.completedAt && r.project.executionStatus !== "cancelled");

  return (
    <Container className="flex flex-col gap-12 py-12">
      <div className="flex flex-col gap-2">
        <Link href="/foretag" className="text-sm text-ink-muted hover:text-ink">
          {dash.company.name} · Översikt
        </Link>
        <h1 className="text-3xl tracking-tight">Marknadsföringsbibliotek</h1>
        <p className="max-w-2xl text-ink-muted">
          Allt material om ert engagemang, klart att använda. Årssammanställningen och partnermärket gäller hela året. Diplom, plakett, film, SoMe, pressmaterial
          och Impact Report finns per projekt. Allt tas fram ur samma data.
        </p>
      </div>

      <ul className="-mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6" aria-label="Material som ingår">
        {MATERIAL_KINDS.map((m) => (
          <li key={m.title}>
            <button
              type="button"
              onClick={() => setTab(m.tab)}
              className="group flex w-full flex-col overflow-hidden rounded-lg border border-line bg-surface text-left transition-shadow hover:shadow-soft"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.src} alt="" className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
              <span className="flex flex-col gap-0.5 p-3">
                <span className="text-sm font-semibold">{m.title}</span>
                <span className="text-xs text-ink-subtle">{m.format}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className="-mt-4 flex gap-6 border-b border-line text-sm" role="tablist" aria-label="Material">
        {(
          [
            ["year", `För hela året ${dash.year}`],
            ["projects", `Per projekt (${projects.length})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={cn("-mb-px border-b-2 pb-3", tab === id ? "border-forest-800 font-medium text-ink" : "border-transparent text-ink-muted hover:text-ink")}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "year" && <YearMaterial companyId={persona.companyId} />}
      {tab === "projects" && (
        <>
          {projects.length === 0 ? (
            <EmptyState title="Inget material ännu">Material skapas automatiskt när ett projekt ni backat är färdigställt.</EmptyState>
          ) : (
            <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((p) => {
                const row = dash.rows.find((r) => r.project.id === p.id)!;
                return (
                  <li key={p.id}>
                    <Link
                      href={`/foretag/material/${p.slug}`}
                      className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface hover:shadow-soft"
                    >
                      <ProjectVisual image={p.image} categoryId={p.categoryId} className="aspect-[16/9] w-full" />
                      <div className="flex flex-1 flex-col gap-3 p-5">
                        <span className="text-xs text-ink-muted">Färdigställt {formatDate(p.completedAt!)}</span>
                        <h2 className=" tracking-tight group-hover:text-forest-700">{p.name}</h2>
                        <TierMark tone={row.tier.tone} name={row.tier.name} className="text-xs font-normal text-ink-muted" />
                        <ul className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-2 text-xs text-ink-muted">
                          {kinds.map(({ icon: Icon, label }) => (
                            <li key={label} className="flex items-center gap-1.5">
                              <Icon className="size-3.5" aria-hidden /> {label}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}

          {upcoming.length > 0 && (
            <section className="flex flex-col gap-4">
              <h2 className="text-lg tracking-tight">Kommer när projekten är klara</h2>
              <ul className="flex flex-col divide-y divide-line rounded-lg border border-line bg-surface">
                {upcoming.map((r) => (
                  <li key={r.project.id} className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
                    <Link href={`/projekt/${r.project.slug}`} className="hover:text-forest-700">
                      {r.project.name}
                    </Link>
                    <span className="text-xs text-ink-subtle">Diplom, plakett, film, SoMe och Impact Report</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </Container>
  );
}

function YearMaterial({ companyId }: { companyId: string }) {
  const { dataset, today } = useDemoData();
  const origin = useOrigin();
  const [busy, setBusy] = useState(false);
  const r = annualImpactReport(dataset, companyId, today);
  return (
    <div className="flex flex-col gap-14">
      <section className="grid items-center gap-10 rounded-lg border border-line bg-surface p-6 md:grid-cols-[260px_minmax(0,1fr)] md:p-10">
        <div className="flex aspect-[210/297] flex-col justify-between rounded-sm bg-forest-800 p-6 text-white shadow-[0_18px_40px_rgb(28_31_29/0.25)]">
          <span className="text-xs font-semibold">{r.company.name}</span>
          <div className="flex flex-col gap-2">
            <span className="text-[9px] tracking-[0.2em] text-forest-100 uppercase">Årssammanställning {r.year}</span>
            <span className="font-display font-semibold text-2xl leading-tight">Avtrycket vi lämnade i år</span>
            <span className="text-[11px] text-forest-100">
              {r.projectCount} lokala projekt i {r.municipalities} kommuner
            </span>
          </div>
          <span className="text-[8px] text-forest-300">Sammanställd via Avtryck</span>
        </div>
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <span className="eyebrow">Årssammanställning</span>
            <h2 className="text-3xl">Året i en rapport att dela</h2>
            <p className="max-w-xl text-ink-muted">
              För kunder, medarbetare och styrelse. Samma siffror som hållbarhetsrapporten, berättat med årets invigningar och det som är på gång.
            </p>
          </div>
          <dl className="grid grid-cols-3 gap-6 border-y border-line py-5">
            <div className="flex flex-col gap-1">
              <dt className="order-2 text-sm text-ink-muted">till samhällsprojekt {r.year}</dt>
              <dd className="display-number text-3xl">{formatSekCompact(r.thisYearOre)}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="order-2 text-sm text-ink-muted">{r.completedThisYear.length ? "invigda i år" : "genomförda totalt"}</dt>
              <dd className="display-number text-3xl">{r.completedThisYear.length || r.completed}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="order-2 text-sm text-ink-muted">på gång</dt>
              <dd className="display-number text-3xl">{r.ongoing.length}</dd>
            </div>
          </dl>
          <div className="flex flex-wrap gap-2">
            <Button
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await downloadAnnualReportPdf(r, origin, companyPath(r.company.id));
                } finally {
                  setBusy(false);
                }
              }}
            >
              <Download /> {busy ? "Skapar PDF…" : "Ladda ner årssammanställningen"}
            </Button>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <Link href="/foretag/hallbarhetsrapport" className="group flex gap-4 rounded-lg border border-line bg-surface p-5 hover:shadow-soft">
          <FileText className="mt-0.5 size-5 text-forest-800" aria-hidden />
          <span className="flex flex-col gap-1">
            <span className="font-semibold group-hover:text-forest-700">Hållbarhetsrapport →</span>
            <span className="text-sm text-ink-muted">Underlag för hållbarhetsredovisningen, med metod och koppling till ramverk.</span>
          </span>
        </Link>
        <Link href="/foretag/employer-branding" className="group flex gap-4 rounded-lg border border-line bg-surface p-5 hover:shadow-soft">
          <Megaphone className="mt-0.5 size-5 text-forest-800" aria-hidden />
          <span className="flex flex-col gap-1">
            <span className="font-semibold group-hover:text-forest-700">Employer branding →</span>
            <span className="text-sm text-ink-muted">Texter och bilder för karriärsidan, intranätet och LinkedIn.</span>
          </span>
        </Link>
      </section>

      <section className="flex flex-col gap-6">
        <div className="flex flex-col gap-1.5">
          <h2 className="text-2xl">Partnermärket</h2>
          <p className="max-w-2xl text-sm text-ink-muted">
            Visar att ni är samhällspartner på Avtryck. Länka webbmärket till er offentliga profil, så att besökare kan se projekten och resultaten.
          </p>
        </div>
        <PartnerMarks year={r.year} />
      </section>
    </div>
  );
}
