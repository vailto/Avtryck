"use client";

import { Equal, Heart, House, ShieldCheck, Target, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { YearBars } from "@/components/charts/charts";
import { GoalTile } from "@/components/impact/impact-ui";
import { LevelSeal } from "@/components/impact/certified";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/marketing/blocks";
import { CompanyMark } from "@/components/report/report-pages";
import { Badge } from "@/components/ui/badge";
import { certLevelName, profileProjects, profileSummary, VERIFY_PATH } from "@/data/impact-report";
import { formatSek, formatSekCompact } from "@/domain/money";
import { formatNumber } from "@/lib/format";
import { ProductFamily } from "../impact-report/impact-report";

const GOALS: Record<number, [LucideIcon, string]> = {
  3: [Heart, "God hälsa"],
  10: [Equal, "Minskad ojämlikhet"],
  11: [House, "Hållbara samhällen"],
  17: [Target, "Partnerskap"],
};

export function ImpactProfile() {
  const s = profileSummary();
  const areas = [...new Set(profileProjects.map((p) => p.area))].map((a) => ({ area: a, n: profileProjects.filter((p) => p.area === a).length }));
  const maxHours = Math.max(...s.years.map((y) => y.hours));

  return (
    <>
      <section className="bg-forest-900 text-white">
        <Container className="flex flex-col gap-10 py-14 md:py-20">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="flex flex-col gap-3">
              <span className="eyebrow text-white/60!">Avtryck Impact Profile · 2027–2031 · illustrativt exempel</span>
              <h1 className="text-4xl leading-[1.1] md:text-5xl">Företagets samlade avtryck</h1>
              <div className="self-start rounded-lg bg-white p-3 text-ink">
                <CompanyMark />
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg bg-white/10 p-3 text-sm">
              <LevelSeal level="certified" className="w-14" />
              <span className="max-w-44 text-white/80">{s.certificates.verified_impact + s.certificates.certified} certifikat, ett per genomfört projekt</span>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-6 border-y border-white/15 py-8 md:grid-cols-4">
            {[
              [formatSek(s.totalOre), "Finansierat i samhällsprojekt"],
              [`${s.completed} av ${s.projects}`, "Projekt genomförda"],
              [String(s.areas), "Lokala bostadsområden"],
              [formatNumber(s.totalHours), "Uppskattade aktivitetstimmar"],
            ].map(([v, l]) => (
              <div key={l} className="flex flex-col gap-1">
                <dd className="display-number text-3xl md:text-4xl">{v}</dd>
                <dt className="text-sm text-white/70">{l}</dt>
              </div>
            ))}
          </dl>
          <div className="flex flex-col gap-3">
            <span className="text-sm font-semibold text-white/80">Bidrag till globala hållbarhetsmål</span>
            <div className="flex flex-wrap gap-3">
              {s.goals.map((g) => (
                <div key={g} className="flex items-center gap-3 rounded-lg bg-white/10 px-4 py-3">
                  <span className="display-number text-2xl">{g}</span>
                  {(() => {
                    const Icon = GOALS[g]?.[0];
                    return Icon ? <Icon className="size-5 text-[#c9a64b]" aria-hidden /> : null;
                  })()}
                  <span className="text-sm">{GOALS[g]?.[1]}</span>
                </div>
              ))}
            </div>
          </div>
          <p className="text-sm text-white/60">
            Konceptskiss med fiktiva projekt och resultat för det påhittade företaget. Bara Backaplanen finns i demon. Aktivitetstimmarna gäller hela projekten under
            åren de funnits, inte företagets andel.
          </p>
        </Container>
      </section>

      <Section eyebrow="Över tid" title="Ett dokumenterat engagemang som växer år för år">
        <div className="grid gap-10 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <h3 className="font-semibold">Finansiering per år</h3>
            <YearBars data={s.years.map((y) => ({ year: String(y.year), ore: y.amountOre, projects: y.projects }))} caption="Finansierat per år, med antal nya projekt" />
          </div>
          <div className="flex flex-col gap-2">
            <h3 className="font-semibold">Uppskattade aktivitetstimmar per år</h3>
            <ul className="flex flex-col gap-3 pt-2">
              {s.years.map((y) => (
                <li key={y.year} className="grid grid-cols-[44px_1fr_70px] items-center gap-3 text-sm">
                  <span className="tabular text-ink-muted">{y.year}</span>
                  <span className="h-3 rounded-full bg-sand-100">
                    <span className="block h-3 rounded-full bg-forest-800" style={{ width: `${(y.hours / maxHours) * 100}%` }} />
                  </span>
                  <span className="tabular text-right">{formatNumber(y.hours)}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-ink-muted">Ett projekt räknas från invigningen, det första året som ett halvår. Uppskattat ur varje projekts uppföljning.</p>
          </div>
        </div>
      </Section>

      <Section tone="sand" eyebrow="Projekt och certifikat" title="Varje projekt har sitt eget certifikat">
        <div className="flex flex-wrap gap-3 text-sm">
          <Badge tone="forest">{s.certificates.verified_impact} × Verified Impact</Badge>
          <Badge tone="positive">{s.certificates.certified} × Certified</Badge>
          <Badge tone="outline">{s.certificates.partner} × Partner, pågående</Badge>
        </div>
        <div className="overflow-x-auto rounded-lg border border-line bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="bg-sand-50 text-xs text-ink-muted">
              <tr>
                <th className="p-3 font-semibold">Projekt</th>
                <th className="p-3 font-semibold">År</th>
                <th className="p-3 text-right font-semibold">Belopp</th>
                <th className="hidden p-3 font-semibold sm:table-cell">Mål</th>
                <th className="p-3 font-semibold">Certifikat</th>
              </tr>
            </thead>
            <tbody>
              {profileProjects.map((p, i) => (
                <tr key={p.name} className="border-t border-line">
                  <td className="p-3">
                    <span className="font-medium">{p.name}</span>
                    <span className="block text-xs text-ink-muted">{p.area}, Göteborg</span>
                  </td>
                  <td className="tabular p-3">{p.year}</td>
                  <td className="tabular p-3 text-right whitespace-nowrap">{formatSekCompact(p.amountKr * 100)}</td>
                  <td className="hidden p-3 sm:table-cell">
                    <span className="flex gap-1">
                      {p.goals.map((g) => (
                        <GoalTile key={g} n={g} size="sm" />
                      ))}
                    </span>
                  </td>
                  <td className="p-3">
                    {i === 0 ? (
                      <Link href={VERIFY_PATH} className="inline-flex items-center gap-1 text-forest-700 underline">
                        <ShieldCheck className="size-3.5" aria-hidden /> {certLevelName[p.status].replace("Avtryck ", "")}
                      </Link>
                    ) : (
                      <span className="whitespace-nowrap">{certLevelName[p.status].replace("Avtryck ", "")}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-ink-muted">
          Backaplanen är Verified Impact i den här skissen av 2031, efter uppföljningen. I dag, november 2027, är den Certified, se verifieringssidan.
        </p>
      </Section>

      <Section eyebrow="Geografi" title={`${s.areas} bostadsområden i Göteborg`}>
        <div className="grid gap-6 md:grid-cols-[1fr_1fr]">
          <ul className="grid grid-cols-2 gap-2 text-sm">
            {areas.map((a) => (
              <li key={a.area} className="flex items-center justify-between rounded-md border border-line bg-surface px-3 py-2">
                {a.area}
                <span className="tabular text-ink-muted">{a.n} projekt</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-5 text-sm">
            <h3 className="font-semibold">Årlig samlad effektrapport</h3>
            <p className="text-ink-muted">
              Företaget kan exportera en samlad rapport för alla projekt under ett år: belopp, mål, certifikat, uppskattad och verifierad nytta. Den bygger på samma
              underlag som varje projekts egen rapport, och ett projekts nytta räknas en gång även om flera företag har finansierat det.
            </p>
            <span className="flex items-center gap-2">
              <Badge tone="outline">Kommande</Badge>
              <Link href="/for-foretag/impact-report" className="text-forest-700 underline">
                Se rapporten för ett projekt
              </Link>
            </span>
          </div>
        </div>
      </Section>

      <Section tone="surface" eyebrow="Produktfamiljen" title="Samma underlag, fyra produkter">
        <ProductFamily current="/for-foretag/impact-profil" />
      </Section>
    </>
  );
}
