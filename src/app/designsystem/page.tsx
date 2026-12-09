import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { FundingBar } from "@/components/project/funding-bar";
import { ProjectVisual } from "@/components/project/project-visual";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Stat } from "@/components/ui/stat";
import { TierMark } from "@/components/ui/tier-mark";
import { DEMO_TODAY } from "@/data/seed/catalog";
import { generateDataset } from "@/data/seed/generate";
import { fundingSnapshot } from "@/domain/funding";
import { formatSek, kr } from "@/domain/money";

export const metadata: Metadata = { title: "Designsystem" };

const colors = [
  ["canvas", "Bakgrund", "bg-canvas"],
  ["surface", "Yta", "bg-surface"],
  ["sand-100", "Sand", "bg-sand-100"],
  ["sand-300", "Sand mörk", "bg-sand-300"],
  ["line", "Linje", "bg-line"],
  ["ink", "Text", "bg-ink"],
  ["ink-muted", "Text dämpad", "bg-ink-muted"],
  ["forest-50", "Skog ljus", "bg-forest-50"],
  ["forest-500", "Skog", "bg-forest-500"],
  ["forest-800", "Accent", "bg-forest-800"],
] as const;

const tiers = [
  ["bronze", "Bronze Partner"],
  ["silver", "Silver Partner"],
  ["gold", "Gold Partner"],
  ["platinum", "Platinum Partner"],
  ["main", "Main Partner"],
] as const;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-6 border-t border-line pt-10">
      <h2 className="eyebrow">{title}</h2>
      {children}
    </section>
  );
}

export default function DesignSystemPage() {
  const d = generateDataset();
  const examples = ["p-skolgard-raslatt", "p-spontanidrott-goteborg", "p-skatepark-angered"].map((id) => d.projects.find((p) => p.id === id)!);

  return (
    <Container className="flex flex-col gap-14 py-16">
      <div className="flex max-w-2xl flex-col gap-3">
        <span className="eyebrow">Internt</span>
        <h1 className="text-4xl tracking-tight">Designsystem</h1>
        <p className="text-ink-muted">Färger, typografi och grundkomponenter som hela Avtryck bygger på.</p>
      </div>

      <Section title="Färger">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {colors.map(([token, label, cls]) => (
            <div key={token} className="flex flex-col gap-2">
              <div className={`h-16 rounded-md border border-line ${cls}`} />
              <span className="text-sm font-medium">{label}</span>
              <code className="text-xs text-ink-subtle">{token}</code>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-6">
          {tiers.map(([tone, name]) => (
            <TierMark key={tone} tone={tone} name={name} />
          ))}
        </div>
      </Section>

      <Section title="Typografi">
        <div className="flex flex-col gap-4">
          <p className="text-6xl font-semibold tracking-tight">Gör skillnad.</p>
          <p className="text-3xl font-semibold tracking-tight">Rubrik för sektion</p>
          <p className="text-lg">Ingress som förklarar något viktigt i en eller två meningar.</p>
          <p className="max-w-xl text-sm leading-relaxed text-ink-muted">
            Brödtext i dämpad ton. Inter med tabellsiffror gör att belopp som {formatSek(kr(1_578_948))} står rakt i tabeller.
          </p>
          <p className="font-serif text-4xl italic">Diplom och plaketter använder Newsreader</p>
        </div>
      </Section>

      <Section title="Knappar och etiketter">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Backa projektet</Button>
          <Button variant="secondary">Läs mer</Button>
          <Button variant="ghost">Avbryt</Button>
          <Button variant="link">Visa alla sponsorer</Button>
          <Button size="sm">Liten</Button>
          <Button size="lg">Stor</Button>
          <Button disabled>Inaktiv</Button>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge>Insamling pågår</Badge>
          <Badge tone="positive">Projektet blir av</Badge>
          <Badge tone="forest">Granskat av Avtryck</Badge>
          <Badge tone="warning">Försenat</Badge>
          <Badge tone="critical">Målet nåddes inte</Badge>
          <Badge tone="outline">Demodata</Badge>
        </div>
      </Section>

      <Section title="Nyckeltal">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <Stat size="lg" value="12" label="Backade projekt" />
          <Stat size="lg" value="782 tkr" label="Total finansiering" />
          <Stat size="lg" value="4 350 m²" label="Ny idrottsyta" hint="Din andel, rapporterad" />
          <Stat size="lg" value="96 %" label="Levererat enligt plan" />
        </div>
      </Section>

      <Section title="Finansieringsstapel">
        <div className="grid gap-10 md:grid-cols-3">
          {examples.map((p) => (
            <div key={p.id} className="flex flex-col gap-4">
              <ProjectVisual image={p.image} categoryId={p.categoryId} className="aspect-[16/10] rounded-md" />
              <span className="text-sm font-medium">{p.name}</span>
              <FundingBar project={p} funding={fundingSnapshot(p, d.transactions, DEMO_TODAY)} />
            </div>
          ))}
        </div>
      </Section>
    </Container>
  );
}
