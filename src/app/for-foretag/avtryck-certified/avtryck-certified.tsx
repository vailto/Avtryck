"use client";

import { Check, Download, ShieldCheck, X } from "lucide-react";
import { useMemo } from "react";
import { BrandSymbol } from "@/components/brand/symbol";
import { CertBadgeSvg, FramedImpactCertificate } from "@/components/impact/certified";
import { Container } from "@/components/layout/container";
import { useOrigin } from "@/components/material/use-origin";
import { Section } from "@/components/marketing/blocks";
import { Button, ButtonLink } from "@/components/ui/button";
import { agreement, CERTIFICATE_ID, certLevelName, certLevels, company, impactReport, sources, VERIFY_PATH } from "@/data/impact-report";
import { generateDataset } from "@/data/seed/generate";
import { ProductFamily } from "../impact-report/impact-report";

const is = [
  "Ett bevis på att företaget har finansierat ett specifikt, granskat samhällsprojekt",
  "Byggt på kriterier: verifierad betalning, genomfört projekt, dokumenterat resultat och uppföljning",
  "Öppet: varje certifikat har en publik sida som visar vad det bygger på",
  "Tidsbundet: statusen omprövas varje år och kan också gå ner",
];
const isNot = [
  "En ackrediterad eller oberoende hållbarhetscertifiering",
  "Ett omdöme om företagets hållbarhetsarbete i stort",
  "Något som går att köpa: nivån beror inte på beloppet",
  "Ett bevis på att företaget ensamt har orsakat projektets resultat",
];
const rules = [
  "Märket nämner alltid projektet och året.",
  "Märket länkar alltid till certifikatets verifieringssida.",
  "Märket används inte på produkter eller förpackningar, och inte som omdöme om hela företaget.",
  "Avtryck tar tillbaka märket om villkoren inte följs eller om projektet inte längre uppfyller kriterierna.",
];
const roadmap = [
  ["Nu", "Metoden och kriterierna publiceras öppet. Varje certifikat har en verifieringssida."],
  ["Nästa steg", "En extern part granskar metoden och gör stickprov på certifikat och underlag."],
  ["På sikt", "Om Avtryck Certified ska visas för konsumenter som en hållbarhetsmärkning behöver det bli ett certifieringssystem med oberoende tredjepartskontroll."],
];

function downloadSvg(id: string, filename: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const blob = new Blob([`<?xml version="1.0" encoding="UTF-8"?>\n${el.outerHTML}`], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function AvtryckCertified() {
  const x = useMemo(() => impactReport(generateDataset()), []);
  const origin = useOrigin();
  if (!x) return null;
  const verifyText = `Verifiera certifikat ${CERTIFICATE_ID}`;

  return (
    <>
      <section className="bg-forest-900 text-white">
        <Container className="grid items-center gap-10 py-14 md:grid-cols-[1fr_1.1fr] md:py-20">
          <div className="flex flex-col gap-5">
            <span className="eyebrow text-white/60!">Avtryck Certified · konceptexempel</span>
            <h1 className="text-4xl leading-[1.1] md:text-5xl">Ett bevis som står för något</h1>
            <p className="text-lg leading-relaxed text-white/80">
              När ett företag finansierar ett samhällsprojekt genom Avtryck kan det få ett digitalt och fysiskt certifikat. Det visar att medverkan är verifierad, att
              projektet är genomfört och att resultatet följs upp. Inte hur mycket företaget har betalat.
            </p>
            <div className="flex flex-wrap gap-2">
              <ButtonLink href={VERIFY_PATH} variant="accent">
                <ShieldCheck /> Se ett certifikat verifieras
              </ButtonLink>
              <ButtonLink href="/for-foretag/impact-report" variant="inverted">
                Läs effektrapporten
              </ButtonLink>
              <ButtonLink href="/for-foretag/impact-profil" variant="inverted" className="border border-white/40 bg-transparent text-white hover:bg-white/10">
                Se företagets Impact Profile
              </ButtonLink>
            </div>
            <p className="text-sm text-white/60">Exemplet gäller det påhittade företaget {company.name} och Backaplanen. Märket och namnet är preliminära.</p>
          </div>
          <FramedImpactCertificate
            level={x.level ?? "partner"}
            projectName={x.r.projectName}
            organizationName={x.r.organizationName}
            location={x.r.location}
            amountOre={agreement.sponsorshipOre}
            share={x.r.companyShare}
            goals={[3, 10, 11, 17]}
            verifyUrl={origin + VERIFY_PATH}
          />
        </Container>
      </section>

      <Section
        eyebrow="Tre nivåer"
        title="Nivån beror på dokumentation, genomförande och uppföljning"
        intro="Det finns inga guld-, silver- eller bronsnivåer efter belopp. Finansieringsnivåerna i projekten hanteras separat. Ett företag som bidrar med 20 000 kr kan nå samma nivå som ett som bidrar med 400 000 kr."
      >
        <ol className="grid gap-4 md:grid-cols-3">
          {certLevels.map((l, i) => (
            <li key={l.level} className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-6">
              <div className="flex items-center gap-3">
                <span className="display-number grid size-10 place-items-center rounded-full bg-forest-800 text-white">{i + 1}</span>
                <div className="flex flex-col">
                  <span className="text-lg font-semibold">{certLevelName[l.level]}</span>
                  <span className="text-sm text-ink-muted">{l.when}</span>
                </div>
              </div>
              <ul className="flex flex-col gap-2 text-sm">
                {i > 0 && <li className="text-ink-muted">Allt på föregående nivå, och:</li>}
                {l.criteria.map((c) => (
                  <li key={c.key} className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-forest-700" aria-hidden />
                    {c.label}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="sand" eyebrow="Digitalt märke" title="För hemsidan, LinkedIn, e-postsignaturen och presentationer" intro="Märket säger vilket projekt och vilket år det gäller, och leder alltid till verifieringssidan. Det gör det svårt att använda fel och lätt att lita på.">
        <div className="grid gap-6 md:grid-cols-2">
          {(["light", "dark"] as const).map((v) => (
            <div key={v} className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-5">
              <div className={v === "dark" ? "rounded-md bg-sand-100 p-4" : "rounded-md bg-canvas p-4"}>
                <CertBadgeSvg id={`badge-${v}`} level={x.level ?? "partner"} project={x.r.projectName} year={2027} verifyText={verifyText} variant={v} />
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-ink-muted">{v === "light" ? "Ljus bakgrund" : "Mörk bakgrund"} · SVG</span>
                <Button variant="secondary" size="sm" onClick={() => downloadSvg(`badge-${v}`, `avtryck-certified-${CERTIFICATE_ID}-${v}.svg`)}>
                  <Download /> Ladda ner
                </Button>
              </div>
            </div>
          ))}
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-5 text-sm">
            <span className="font-semibold">I e-postsignaturen</span>
            <div className="border-t border-line pt-3 text-ink-muted">
              <p className="font-medium text-ink">Johanna Ek</p>
              <p>Marknadschef, {company.name}</p>
              <div className="mt-3 w-56">
                <CertBadgeSvg level={x.level ?? "partner"} project={x.r.projectName} year={2027} verifyText={verifyText} />
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-5 text-sm">
            <span className="font-semibold">Villkor för märket</span>
            <ul className="flex flex-col gap-1.5">
              {rules.map((r) => (
                <li key={r} className="flex gap-2">
                  <BrandSymbol className="mt-0.5 size-4 shrink-0 text-forest-700" />
                  {r}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section eyebrow="Trovärdighet" title="Vad certifieringen är, och vad den inte är">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-lg border border-line bg-surface p-6">
            <h3 className="mb-3 font-semibold">Avtryck Certified är</h3>
            <ul className="flex flex-col gap-2.5">
              {is.map((t) => (
                <li key={t} className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-forest-700" aria-hidden />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-lg border border-line bg-surface p-6">
            <h3 className="mb-3 font-semibold">Avtryck Certified är inte</h3>
            <ul className="flex flex-col gap-2.5">
              {isNot.map((t) => (
                <li key={t} className="flex gap-2">
                  <X className="mt-0.5 size-4 shrink-0 text-critical" aria-hidden />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {roadmap.map(([when, text]) => (
            <div key={when} className="flex flex-col gap-1 border-t-2 border-forest-800 pt-3">
              <span className="font-semibold">{when}</span>
              <span className="text-sm text-ink-muted">{text}</span>
            </div>
          ))}
        </div>
        <p className="max-w-3xl text-sm text-ink-muted">
          Sedan den 27 september 2026 gäller EU:s regler mot otydliga hållbarhetspåståenden (direktiv 2024/825). En hållbarhetsmärkning som riktar sig till
          konsumenter ska bygga på ett certifieringssystem med oberoende kontroll eller vara fastställd av myndigheter. Hur Avtryck Certified får användas mot
          konsumenter behöver därför bedömas juridiskt innan märket lanseras.{" "}
          <a href={sources.eu2024825} target="_blank" rel="noreferrer" className="text-forest-700 underline">
            Direktivet på EUR-Lex
          </a>
        </p>
      </Section>

      <Section tone="surface" eyebrow="Produktfamiljen" title="Samma underlag, fyra produkter">
        <ProductFamily current="/for-foretag/avtryck-certified" />
      </Section>
    </>
  );
}
