"use client";

import { Check, Circle, Clock, ExternalLink, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { GoalTile } from "@/components/impact/impact-ui";
import { LevelSeal } from "@/components/impact/certified";
import { Container } from "@/components/layout/container";
import { EvidenceBadge } from "@/components/report/report-ui";
import {
  agreement,
  CERTIFICATE_ID,
  CERTIFIED_AT,
  certLevelName,
  certLevels,
  company,
  COMPLETED_AT,
  criterionBasis,
  evidence,
  globalGoals,
  IMPACT_REPORT_ID,
  impactReport,
  NEXT_FOLLOW_UP,
} from "@/data/impact-report";
import { generateDataset } from "@/data/seed/generate";
import { formatPercent, formatSek } from "@/domain/money";
import { cn } from "@/lib/cn";
import { formatDate, formatNumber } from "@/lib/format";

const history = [
  { at: "2026-12-18", text: "Avtryck Partner: finansieringen avtalad och projektet godkänt" },
  { at: "2027-03-28", text: "Betalningen verifierad mot faktura" },
  { at: COMPLETED_AT, text: "Projektet invigt efter slutbesiktning" },
  { at: CERTIFIED_AT, text: "Avtryck Certified: resultat dokumenterat och effektrapport sammanställd" },
];

export function Verification() {
  const x = useMemo(() => impactReport(generateDataset()), []);
  if (!x) return null;
  const level = x.level ?? "partner";

  return (
    <div className="bg-canvas">
      <Container className="flex max-w-4xl flex-col gap-8 py-10 md:py-14">
        <div className="flex flex-col gap-1 text-sm text-ink-muted">
          <span className="eyebrow">Avtryck · Verifiering av certifikat</span>
          <span className="tabular">Certifikat nr {CERTIFICATE_ID}</span>
        </div>

        <section className="flex flex-col gap-6 rounded-lg border border-line bg-surface p-6 shadow-soft md:flex-row md:items-center md:p-8">
          <LevelSeal level={level} className="w-28 shrink-0" />
          <div className="flex flex-col gap-2">
            <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-forest-50 px-3 py-1 text-sm font-semibold text-forest-800">
              <ShieldCheck className="size-4" aria-hidden /> Giltigt · {certLevelName[level]}
            </span>
            <h1 className="text-2xl leading-tight md:text-3xl">{company.name}</h1>
            <p className="text-ink-muted">
              har verifierad medverkan i <span className="font-medium text-ink">{x.r.projectName}</span>, {x.r.location}, tillsammans med {x.r.organizationName}.
            </p>
            <dl className="mt-2 grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-4">
              {[
                ["Utfärdat", formatDate(CERTIFIED_AT)],
                ["Nästa uppföljning", formatDate(NEXT_FOLLOW_UP)],
                ["Finansiering", formatSek(agreement.sponsorshipOre)],
                ["Andel av projektet", formatPercent(x.r.companyShare, 1)],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs text-ink-muted">{k}</dt>
                  <dd className="tabular font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-line bg-surface p-5">
            <h2 className="mb-2 text-lg">Vad certifikatet omfattar</h2>
            <p className="text-sm text-ink-muted">
              Att företaget har finansierat projektet, att betalningen är verifierad, att projektet är genomfört och att resultatet är dokumenterat. Certifikatet gäller
              bara medverkan i det här projektet.
            </p>
          </div>
          <div className="rounded-lg border border-line bg-surface p-5">
            <h2 className="mb-2 text-lg">Vad det inte omfattar</h2>
            <p className="text-sm text-ink-muted">
              Företagets hållbarhetsarbete i övrigt. Det är Avtrycks egen verifieringsmodell, inte en ackrediterad eller oberoende hållbarhetscertifiering, och det
              säger inte att företaget ensamt har orsakat projektets resultat.
            </p>
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-xl">Kriterier och underlag</h2>
          <div className="overflow-hidden rounded-lg border border-line bg-surface">
            {certLevels.map((l) => (
              <div key={l.level} className="border-b border-line last:border-0">
                <div className="bg-sand-50 px-4 py-2 text-sm font-semibold">{certLevelName[l.level]}</div>
                <ul className="divide-y divide-line">
                  {l.criteria.map((c) => {
                    const ok = evidence[c.key];
                    return (
                      <li key={c.key} className="grid gap-1 px-4 py-2.5 text-sm sm:grid-cols-[1fr_260px]">
                        <span className="flex gap-2">
                          {ok ? <Check className="mt-0.5 size-4 shrink-0 text-forest-700" aria-label="Uppfyllt" /> : <Circle className="mt-0.5 size-4 shrink-0 text-ink-subtle" aria-label="Inte uppfyllt än" />}
                          <span className={cn(!ok && "text-ink-muted")}>{c.label}</span>
                        </span>
                        <span className="pl-6 text-xs text-ink-muted sm:pl-0">{criterionBasis[c.key]}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-[1.3fr_1fr]">
          <div className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-5">
            <h2 className="text-lg">Projektets resultat</h2>
            <ul className="divide-y divide-line text-sm">
              {x.figures
                .filter((f) => f.level !== "planned")
                .map((f) => (
                  <li key={f.label} className="flex items-center justify-between gap-3 py-2">
                    <span>{f.label}</span>
                    <span className="flex items-center gap-2">
                      <span className="tabular font-medium">{f.year1}</span>
                      <EvidenceBadge level={f.level} />
                    </span>
                  </li>
                ))}
            </ul>
            <p className="text-xs text-ink-muted">Gäller hela projektet, som flera företag har finansierat. Aktivitetstimmar: cirka {formatNumber(x.hours)} per år, uppskattat.</p>
          </div>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-5">
              <h2 className="text-lg">Bidrar till</h2>
              {globalGoals.map((g) => (
                <GoalTile key={g.code} n={Number(g.code.split(".")[0])} size="sm" label={`Delmål ${g.code}, ${g.title.replace(/^Mål \d+ /, "").toLowerCase()}`} />
              ))}
              <p className="text-xs text-ink-muted">Bidrag, inte måluppfyllelse. FN har inte granskat projektet.</p>
            </div>
            <div className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-5 text-sm">
              <h2 className="text-lg">Historik</h2>
              <ol className="flex flex-col gap-2">
                {history.map((h) => (
                  <li key={h.at} className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-forest-700" aria-hidden />
                    <span>
                      <span className="tabular text-xs text-ink-muted">{formatDate(h.at)}</span>
                      <span className="block">{h.text}</span>
                    </span>
                  </li>
                ))}
                <li className="flex gap-2 text-ink-muted">
                  <Clock className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <span>
                    <span className="tabular text-xs">{formatDate(NEXT_FOLLOW_UP)}</span>
                    <span className="block">Uppföljning efter tolv månader</span>
                  </span>
                </li>
              </ol>
            </div>
          </div>
        </section>

        <section className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-forest-900 p-5 text-sm text-white">
          <span className="text-white/80">
            Underlag: effektrapport {IMPACT_REPORT_ID}, avtal {agreement.ref}. Detta är ett demoexempel med ett påhittat företag.
          </span>
          <span className="flex flex-wrap gap-4">
            <Link href={`/projekt/${x.r.projectSlug}`} className="inline-flex items-center gap-1 underline">
              Projektets sida <ExternalLink className="size-3.5" aria-hidden />
            </Link>
            <Link href="/for-foretag/avtryck-certified" className="inline-flex items-center gap-1 underline">
              Om Avtryck Certified
            </Link>
          </span>
        </section>
      </Container>
    </div>
  );
}
