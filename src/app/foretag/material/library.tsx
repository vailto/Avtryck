"use client";

import { Award, FileText, Film, Image as ImageIcon, Landmark } from "lucide-react";
import Link from "next/link";
import { RequirePersona } from "@/components/demo/require-persona";
import { Container } from "@/components/layout/container";
import { ProjectVisual } from "@/components/project/project-visual";
import { EmptyState } from "@/components/ui/empty-state";
import { TierMark } from "@/components/ui/tier-mark";
import { companyLibrary } from "@/data/materials";
import { MAIN_COMPANY_ID } from "@/data/seed/catalog";
import { companyDashboard } from "@/data/selectors";
import { useDemoData } from "@/data/use-demo-data";
import { formatDate } from "@/lib/format";

const kinds = [
  { icon: Award, label: "Diplom" },
  { icon: Landmark, label: "Plakett" },
  { icon: Film, label: "Film" },
  { icon: ImageIcon, label: "SoMe" },
  { icon: FileText, label: "Slutrapport" },
];

export function Library() {
  return (
    <RequirePersona role="company" fallback={{ role: "company", companyId: MAIN_COMPANY_ID }} title="Marknadsföringsbiblioteket är till för företag">
      <Content />
    </RequirePersona>
  );
}

function Content() {
  const { dataset, today, persona } = useDemoData();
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
        <h1 className="text-3xl font-semibold tracking-tight">Marknadsföringsbibliotek</h1>
        <p className="max-w-2xl text-ink-muted">
          Allt material från era genomförda projekt, klart att använda. Diplom, plakett, film, SoMe-paket och slutrapport tas fram ur samma projektdata.
        </p>
      </div>

      {projects.length === 0 ? (
        <EmptyState title="Inget material ännu">Material skapas automatiskt när ett projekt ni backat är färdigställt.</EmptyState>
      ) : (
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => {
            const row = dash.rows.find((r) => r.project.id === p.id)!;
            return (
              <li key={p.id}>
                <Link href={`/foretag/material/${p.slug}`} className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface hover:shadow-soft">
                  <ProjectVisual image={p.image} categoryId={p.categoryId} className="aspect-[16/9] w-full" />
                  <div className="flex flex-1 flex-col gap-3 p-5">
                    <span className="text-xs text-ink-muted">Färdigställt {formatDate(p.completedAt!)}</span>
                    <h2 className="font-semibold tracking-tight group-hover:text-forest-700">{p.name}</h2>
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
          <h2 className="text-lg font-semibold tracking-tight">Kommer när projekten är klara</h2>
          <ul className="flex flex-col divide-y divide-line rounded-lg border border-line bg-surface">
            {upcoming.map((r) => (
              <li key={r.project.id} className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
                <Link href={`/projekt/${r.project.slug}`} className="hover:text-forest-700">
                  {r.project.name}
                </Link>
                <span className="text-xs text-ink-subtle">Diplom, plakett, film, SoMe och slutrapport</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Container>
  );
}
