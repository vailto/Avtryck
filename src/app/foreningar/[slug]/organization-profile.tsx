"use client";

import { Container } from "@/components/layout/container";
import { ImpactGrid } from "@/components/profile/impact-grid";
import { initialsOf, ProfileHeader } from "@/components/profile/profile-header";
import { ProjectCard } from "@/components/project/project-card";
import { SectionHeading } from "@/components/ui/section-heading";
import { categoryName, organizationProfile } from "@/data/selectors";
import { useDemoData } from "@/data/use-demo-data";
import { formatSekCompact } from "@/domain/money";

export function OrganizationProfile({ slug }: { slug: string }) {
  const { hydrated, dataset, today } = useDemoData();
  const profile = organizationProfile(dataset, slug, today);
  if (!profile) return null;
  const { organization: o } = profile;
  return (
    <div className={hydrated ? "" : "opacity-0"}>
      <ProfileHeader
        eyebrow="Förening"
        name={o.name}
        initials={initialsOf(o.name)}
        description={o.description}
        meta={[o.type[0].toUpperCase() + o.type.slice(1), o.municipality, `Grundad ${o.foundedYear}`]}
        verified={o.verified ? "Verifierad av Avtryck" : undefined}
        stats={[
          { value: profile.projects.length, label: "Projekt på Avtryck" },
          { value: profile.completedCount, label: "Genomförda" },
          { value: formatSekCompact(profile.raisedOre), label: "Finansierat via Avtryck" },
          { value: profile.companyCount, label: "Företag som backat" },
        ]}
      />
      <Container className="flex flex-col gap-12 py-12">
        <section className="flex flex-col gap-5">
          <SectionHeading title="Uppnådda resultat">Summan av rapporterade resultat från föreningens genomförda projekt.</SectionHeading>
          <ImpactGrid rows={profile.impact} empty="Föreningen har inga genomförda projekt med rapporterade resultat ännu." />
        </section>
        <section className="flex flex-col gap-5">
          <SectionHeading title="Projekt" />
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {profile.projects.map((s) => (
              <li key={s.project.id} className="flex">
                <ProjectCard summary={s} categoryLabel={categoryName(dataset, s.project.categoryId)} />
              </li>
            ))}
          </ul>
        </section>
      </Container>
    </div>
  );
}
