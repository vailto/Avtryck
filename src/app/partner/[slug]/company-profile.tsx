"use client";

import Link from "next/link";
import { CategoryBars } from "@/components/charts/charts";
import { RegionMap } from "@/components/charts/region-map";
import { PartnerBadge } from "@/components/profile/partner-badge";
import { Container } from "@/components/layout/container";
import { ProjectResultCard } from "@/components/sponsor/project-result";
import { ProfileHeader } from "@/components/profile/profile-header";
import { FundingBar } from "@/components/project/funding-bar";
import { ProjectVisual } from "@/components/project/project-visual";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionHeading } from "@/components/ui/section-heading";
import { TierMark } from "@/components/ui/tier-mark";
import { categoryName, companyInsights, companyPath, companyProfile, organizationById } from "@/data/selectors";
import { useDemoData } from "@/data/use-demo-data";
import { fundingStatusLabel } from "@/domain/status";

export function CompanyProfile({ slug }: { slug: string }) {
  const { hydrated, dataset, today, persona } = useDemoData();
  const profile = companyProfile(dataset, slug, today);
  if (!profile) return null;
  const { company: c } = profile;
  const isSelf = persona.role === "company" && persona.companyId === c.id;
  const insights = companyInsights(dataset, c.id, today);

  if (!c.publicProfile && !isSelf) {
    return (
      <Container className="py-20">
        <EmptyState title={`${c.name} har ingen offentlig profil`} action={<ButtonLink href="/projekt">Upptäck projekt</ButtonLink>}>
          Företaget har valt att inte visa sitt engagemang publikt. Namnet syns fortfarande på projekten det backar.
        </EmptyState>
      </Container>
    );
  }

  return (
    <div className={hydrated ? "" : "opacity-0"}>
      {isSelf && !c.publicProfile && (
        <p className="border-b border-dashed border-line-strong bg-sand-50 px-4 py-3 text-center text-sm text-ink-muted">
          Förhandsvisning. Er profil är inte offentlig ännu.
        </p>
      )}
      <ProfileHeader
        eyebrow="Samhällspartner på Avtryck"
        name={c.name}
        initials={c.logoInitials}
        description={c.description}
        meta={[c.industry, c.municipality, `Fokus: ${c.focusCategories.map((id) => categoryName(dataset, id).toLowerCase()).join(", ")}`]}
        stats={[
          { value: profile.projectCount, label: "Projekt som backas" },
          { value: profile.completedCount, label: "Genomförda" },
          { value: profile.municipalities, label: "Kommuner" },
          { value: c.regions.length, label: c.regions.length === 1 ? "Region" : "Regioner" },
        ]}
      />
      <Container className="flex flex-col gap-12 py-12">
        <section className="flex flex-col gap-5">
          <SectionHeading title="Resultat som företaget varit med och möjliggjort">
            Vad de genomförda projekten har åstadkommit som helhet. Företaget har finansierat dem tillsammans med andra.
          </SectionHeading>
          {profile.results.length === 0 ? (
            <p className="text-sm text-ink-muted">Inga genomförda projekt med rapporterade resultat ännu.</p>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {profile.results.slice(0, 6).map((r) => (
                <li key={r.project.id}>
                  <ProjectResultCard result={r} showAmount={false} />
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="flex flex-col gap-5">
            <SectionHeading title="Områden som företaget stöttar">
              Antal projekt per område som företaget är med och finansierar.
            </SectionHeading>
            <CategoryBars data={[...insights.byCategory].sort((a, b) => b.projects - a.projects)} show="projects" />
            <PartnerBadge name={c.name} projectCount={profile.projectCount} profileUrl={`https://avtryck.fly.dev${companyPath(c.id)}`} isSelf={isSelf} />
          </div>
          <RegionMap places={insights.places.map((p) => ({ project: p.project, phase: p.phase, label: p.tier.name }))} />
        </section>
        <section className="flex flex-col gap-5">
          <SectionHeading title="Projekt" />
          <ul className="grid gap-4">
            {profile.rows.map(({ sponsorship, tier, summary }) => (
              <li key={sponsorship.id}>
                <Link
                  href={`/projekt/${summary.project.slug}`}
                  className="grid grid-cols-[96px_minmax(0,1fr)] gap-4 rounded-lg border border-line bg-surface p-4 hover:shadow-soft sm:grid-cols-[140px_minmax(0,1fr)_220px] sm:items-center"
                >
                  <ProjectVisual image={summary.project.image} categoryId={summary.project.categoryId} className="aspect-[4/3] w-full rounded-md" />
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <TierMark tone={tier.tone} name={tier.name} className="text-xs" />
                    <span className="font-semibold tracking-tight">{summary.project.name}</span>
                    <span className="text-xs text-ink-muted">
                      {organizationById(dataset, summary.project.organizationId)?.name} · {summary.project.location.area}, {summary.project.location.municipality}
                    </span>
                  </div>
                  <div className="col-span-2 flex flex-col gap-2 sm:col-span-1">
                    <Badge tone={summary.project.completedAt ? "positive" : "neutral"} className="self-start sm:self-end">
                      {summary.project.completedAt ? "Genomfört" : fundingStatusLabel[summary.funding.status]}
                    </Badge>
                    <FundingBar project={summary.project} funding={summary.funding} variant="compact" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </Container>
    </div>
  );
}
