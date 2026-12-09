"use client";

import { Check, Copy } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { RequirePersona } from "@/components/demo/require-persona";
import { Container } from "@/components/layout/container";
import { Button, ButtonLink } from "@/components/ui/button";
import { employerBranding } from "@/data/reporting";
import { MAIN_COMPANY_ID } from "@/data/seed/catalog";
import { companyPath } from "@/data/selectors";
import { useDemoData } from "@/data/use-demo-data";
import { formatSekCompact } from "@/domain/money";

export function EmployerBranding() {
  return (
    <RequirePersona role="company" fallback={{ role: "company", companyId: MAIN_COMPANY_ID }} title="Employer branding är till för företag">
      <Content />
    </RequirePersona>
  );
}

function Content() {
  const { dataset, today, persona } = useDemoData();
  if (persona.role !== "company") return null;
  const { insights: i, texts } = employerBranding(dataset, persona.companyId, today);

  return (
    <Container className="flex flex-col gap-12 py-12">
      <div className="flex flex-col gap-2">
        <Link href="/foretag" className="text-sm text-ink-muted hover:text-ink">
          {i.company.name} · Översikt
        </Link>
        <span className="eyebrow">Employer branding</span>
        <h1 className="text-4xl tracking-tight">Berätta om ert engagemang</h1>
        <p className="max-w-2xl text-ink-muted">
          Medarbetare och kandidater vill veta vad företaget står för. Här är texter och bilder om er del i {i.projectCount} lokala projekt, klara att använda.
          Siffrorna uppdateras när projekten rapporterar.
        </p>
      </div>

      <section className="grid grid-cols-2 gap-8 rounded-lg bg-forest-900 p-8 text-white md:grid-cols-4">
        {[
          { v: i.projectCount, l: "lokala projekt" },
          { v: i.municipalities, l: "kommuner" },
          { v: i.organizationCount, l: "föreningar" },
          { v: formatSekCompact(i.totalOre), l: "till samhällsprojekt" },
        ].map((s) => (
          <div key={s.l} className="flex flex-col gap-1">
            <span className="display-number text-5xl">{s.v}</span>
            <span className="text-sm text-white/70">{s.l}</span>
          </div>
        ))}
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        {texts.map((t) => (
          <TextCard key={t.id} channel={t.channel} title={t.title} body={t.body} />
        ))}
      </section>

      <section className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl">Bilder att använda</h2>
          <p className="text-sm text-ink-muted">Exempelbilder. I tjänsten kommer bilderna från era egna projekt och invigningar.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              src: "/images/material/film.webp",
              alt: "Glada barn i västar springer på en fotbollsplan i kvällssol medan ledare applåderar",
              caption: "Film från invigningen",
            },
            { src: "/images/material/some.webp", alt: "LinkedIn-inlägg, affisch och tackkort för ett projekt", caption: "SoMe-paket" },
            { src: "/images/material/plakett.webp", alt: "Plakett vid en färdig fotbollsplan med partnernas namn", caption: "Plakett på plats" },
          ].map((img) => (
            <figure key={img.src} className="flex flex-col gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.src} alt={img.alt} loading="lazy" className="aspect-[4/3] w-full rounded-lg border border-line object-cover" />
              <figcaption className="text-sm text-ink-muted">{img.caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-line bg-sand-50 p-6">
        <div className="flex flex-col gap-1">
          <span className="font-semibold">Länka till er offentliga profil</span>
          <span className="text-sm text-ink-muted">Profilen visar alla era projekt och resultat. Lägg länken på karriärsidan.</span>
        </div>
        <ButtonLink href={companyPath(i.company.id)} variant="secondary">
          Öppna profilen
        </ButtonLink>
      </section>
    </Container>
  );
}

function TextCard({ channel, title, body }: { channel: string; title: string; body: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <article className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-6">
      <span className="eyebrow">{channel}</span>
      <h3 className="font-display font-semibold text-xl">{title}</h3>
      <p className="flex-1 leading-relaxed text-ink-muted">{body}</p>
      <Button
        variant="ghost"
        size="sm"
        className="self-start"
        onClick={() => {
          void navigator.clipboard?.writeText(`${title}\n\n${body}`);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2500);
        }}
      >
        {copied ? <Check aria-hidden /> : <Copy aria-hidden />} {copied ? "Kopierat" : "Kopiera"}
      </Button>
    </article>
  );
}
