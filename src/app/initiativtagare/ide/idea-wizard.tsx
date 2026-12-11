"use client";

import { ArrowRight, Check, FlaskConical, Lightbulb, Plus, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { RequirePersona } from "@/components/demo/require-persona";
import { IdeaMatches } from "@/components/initiative/idea-matches";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { exampleInitiative as ex } from "@/data/journey";
import { useDemoData } from "@/data/use-demo-data";
import { needApproachHint, needApproachLabel, type NeedApproach, type NeedPart } from "@/domain/quotes";
import { cn } from "@/lib/cn";

interface Idea {
  name: string;
  text: string;
  place: string;
  who: string;
  parts: NeedPart[];
  wholeProject: boolean;
  byPart: boolean;
}

const empty: Idea = { name: "", text: "", place: "", who: "", parts: [], wholeProject: true, byPart: true };

const backa: Idea = { name: ex.name, text: ex.pitch, place: ex.idea.place, who: ex.idea.who, parts: ex.parts, wholeProject: true, byPart: true };

/** Vanliga delar som Avtryck föreslår. I demon är förslagen fasta; senare utgår de från idétexten och liknande projekt. */
const suggestions = ["Markarbete", "Material", "Montering", "Belysning", "Skyltar", "Projektledning"];

const steps = [
  { title: "Idén", intro: "Skriv idén med egna ord. Ingen budget behövs, det här är en intresseanmälan." },
  { title: "Vad behöver ni?", intro: "Dela upp idén i delar och välj hur mycket hjälp ni vill ha med varje. Avtryck hjälper er att tänka på allt." },
  { title: "Publicera för offerter", intro: "Så här ser offertförfrågan ut för företagen. De kan lämna offert på hela projektet eller på delar." },
];

const approaches: NeedApproach[] = ["material", "install", "turnkey"];

export function IdeaWizard() {
  return (
    <RequirePersona role="initiator" fallback={{ role: "initiator", organizationId: "o-kvarnbacken" }}>
      <Wizard />
    </RequirePersona>
  );
}

function Wizard() {
  const { dataset, persona } = useDemoData();
  const [idea, setIdea] = useState<Idea>(empty);
  const [stepIndex, setStepIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [published, setPublished] = useState(false);
  if (persona.role !== "initiator") return null;
  const org = dataset.organizations.find((o) => o.id === persona.organizationId)!;

  const set = (patch: Partial<Idea>) => {
    setIdea((prev) => ({ ...prev, ...patch }));
    setError(null);
  };
  const setPart = (id: string, patch: Partial<NeedPart>) => set({ parts: idea.parts.map((p) => (p.id === id ? { ...p, ...patch } : p)) });
  const addPart = (label = "") => set({ parts: [...idea.parts, { id: `del-${Date.now()}-${idea.parts.length}`, label, approach: "install" }] });

  const check = (): string | null => {
    if (stepIndex === 0 && (!idea.name.trim() || !idea.text.trim())) return "Skriv ett namn och vad ni vill göra.";
    if (stepIndex === 1 && !idea.parts.some((p) => p.label.trim())) return "Lägg till minst en del, till exempel det som ska köpas in.";
    if (stepIndex === 1 && !idea.wholeProject && !idea.byPart) return "Välj om företagen får lämna offert på hela projektet, på delar eller båda.";
    return null;
  };

  const next = () => {
    const e = check();
    if (e) return setError(e);
    if (stepIndex === 1) set({ parts: idea.parts.filter((p) => p.label.trim()) });
    if (stepIndex < steps.length - 1) {
      setStepIndex(stepIndex + 1);
      window.scrollTo({ top: 0 });
    } else {
      setPublished(true);
      window.scrollTo({ top: 0 });
    }
  };

  if (published) {
    return (
      <Container className="flex max-w-2xl flex-col items-center gap-5 py-24 text-center">
        <span className="grid size-12 place-items-center rounded-full bg-forest-50 text-forest-700">
          <Check className="size-6" />
        </span>
        <h1 className="text-3xl tracking-tight">Idén är publicerad för offerter</h1>
        <p className="text-ink-muted">
          Företag i närheten kan nu lämna offert på {offerScope(idea)}. När offerterna kommer in väljer ni dem ni vill gå vidare med och lägger till egna
          poster. Då har ni er budget.
        </p>
        <p className="text-xs text-ink-subtle">Demo: idén sparas inte. Se hur det blev när grusplanen i Backa fick sina offerter.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <ButtonLink href="/initiativtagare/offerter">
            Se offerterna för grusplanen <ArrowRight className="size-4" />
          </ButtonLink>
          <ButtonLink href="/initiativtagare" variant="secondary">
            Till projektportalen
          </ButtonLink>
        </div>
      </Container>
    );
  }

  const step = steps[stepIndex];
  return (
    <Container className="grid grid-cols-[minmax(0,1fr)] gap-10 py-12 lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <Link href="/initiativtagare" className="text-sm text-ink-muted hover:text-ink">
            {org.name} · Projektportal
          </Link>
          <h1 className="text-2xl tracking-tight">Ny idé</h1>
        </div>
        <ol className="flex gap-2 lg:flex-col lg:gap-1">
          {steps.map((s, i) => (
            <li key={s.title} className="min-w-0 flex-1 lg:flex-none">
              <button
                type="button"
                disabled={i > stepIndex}
                onClick={() => setStepIndex(i)}
                aria-current={i === stepIndex ? "step" : undefined}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-md py-2 text-left text-sm lg:px-2.5",
                  i === stepIndex ? "font-medium text-ink lg:bg-sand-100" : "text-ink-muted",
                  i > stepIndex && "opacity-60",
                )}
              >
                <span
                  className={cn(
                    "grid size-6 shrink-0 place-items-center rounded-full border text-xs",
                    i < stepIndex ? "border-forest-700 bg-forest-700 text-white" : i === stepIndex ? "border-ink" : "border-line-strong",
                  )}
                >
                  {i < stepIndex ? <Check className="size-3.5" /> : i + 1}
                </span>
                <span className="hidden truncate sm:inline">{s.title}</span>
              </button>
            </li>
          ))}
        </ol>
        <p className="hidden text-xs leading-relaxed text-ink-subtle lg:block">
          Sedan: företagen lämnar offerter, ni väljer offerter och lägger till egna poster, och budgeten blir grunden när ni söker sponsorer och backare.
        </p>
        <button
          type="button"
          onClick={() => {
            setIdea(backa);
            setError(null);
          }}
          className="flex items-center gap-2 self-start rounded-md border border-dashed border-line-strong px-3 py-2 text-xs text-ink-muted hover:bg-sand-50"
        >
          <FlaskConical className="size-3.5" /> Demo: fyll i grusplanen i Backa
        </button>
      </aside>

      <form
        className="flex min-w-0 flex-col gap-6"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          next();
        }}
      >
        <Panel title={`${stepIndex + 1}. ${step.title}`} tour="ny-ide">
          <p className="-mt-2 text-sm text-ink-muted">{step.intro}</p>
          {stepIndex === 0 && <IdeaStep idea={idea} set={set} />}
          {stepIndex === 1 && <NeedStep idea={idea} set={set} setPart={setPart} addPart={addPart} />}
          {stepIndex === 2 && <PublishStep idea={idea} />}
        </Panel>
        {error && <p className="text-sm text-critical">{error}</p>}
        <div className="flex items-center justify-between gap-3">
          {stepIndex > 0 ? (
            <Button type="button" variant="ghost" onClick={() => setStepIndex(stepIndex - 1)}>
              Tillbaka
            </Button>
          ) : (
            <span />
          )}
          <Button type="submit">{stepIndex === steps.length - 1 ? "Publicera för offerter" : "Fortsätt"}</Button>
        </div>
      </form>
    </Container>
  );
}

function offerScope(idea: Idea): string {
  if (idea.wholeProject && idea.byPart) return "hela projektet eller på delar";
  return idea.wholeProject ? "hela projektet" : "enskilda delar";
}

const inputClass = "rounded-md border border-line-strong bg-surface px-3 text-sm";

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium">{label}</span>
      {hint && <span className="-mt-1 text-xs text-ink-subtle">{hint}</span>}
      {children}
    </label>
  );
}

function IdeaStep({ idea, set }: { idea: Idea; set: (p: Partial<Idea>) => void }) {
  return (
    <div className="flex flex-col gap-5">
      <Field label="Vad kallar ni idén?">
        <input value={idea.name} onChange={(e) => set({ name: e.target.value })} className={cn(inputClass, "h-10")} placeholder="Till exempel: Konstgräs på grusplanen" />
      </Field>
      <Field label="Vad vill ni göra, och varför?" hint="Skriv som ni skulle berätta för en granne.">
        <textarea value={idea.text} onChange={(e) => set({ text: e.target.value })} rows={5} className={cn(inputClass, "py-2")} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Var?">
          <input value={idea.place} onChange={(e) => set({ place: e.target.value })} className={cn(inputClass, "h-10")} />
        </Field>
        <Field label="Vem får nytta av det?">
          <input value={idea.who} onChange={(e) => set({ who: e.target.value })} className={cn(inputClass, "h-10")} />
        </Field>
      </div>
      <p className="rounded-md bg-sand-50 p-3 text-xs leading-relaxed text-ink-muted">
        Ni behöver inte veta vad det kostar. Det tar offerterna reda på. När idén är publicerad kan grannar, medlemmar och företag visa att de vill vara med.
      </p>
    </div>
  );
}

function NeedStep({
  idea,
  set,
  setPart,
  addPart,
}: {
  idea: Idea;
  set: (p: Partial<Idea>) => void;
  setPart: (id: string, p: Partial<NeedPart>) => void;
  addPart: (label?: string) => void;
}) {
  const unused = suggestions.filter((s) => !idea.parts.some((p) => p.label.toLowerCase().includes(s.toLowerCase())));
  return (
    <div className="flex flex-col gap-6">
      <div className="flex gap-3 rounded-md border-l-4 border-forest-800 bg-forest-50 p-4 text-sm leading-relaxed">
        <Lightbulb className="mt-0.5 size-4 shrink-0 text-forest-700" aria-hidden />
        <span className="text-ink-muted">
          <span className="font-medium text-ink">Avtryck hjälper er. </span>
          Tänk på allt som ska till för att idén blir klar: mark, material, montering, och vem som gör jobbet. Kan ni bygga själva räcker det med pengar
          till material. Vill ni slippa ansvaret kan en firma ta hela åtagandet.
        </span>
      </div>

      {idea.parts.length === 0 && <p className="text-sm text-ink-muted">Inga delar ännu. Lägg till den första nedan.</p>}
      <ul className="flex flex-col gap-4">
        {idea.parts.map((p, i) => (
          <li key={p.id} className="flex flex-col gap-3 rounded-md border border-line p-4">
            <div className="flex items-center gap-3">
              <span className="text-xs text-ink-subtle">Del {i + 1}</span>
              <input
                value={p.label}
                onChange={(e) => setPart(p.id, { label: e.target.value })}
                aria-label={`Del ${i + 1}`}
                placeholder="Vad behövs?"
                className={cn(inputClass, "h-10 min-w-0 flex-1")}
              />
              <button
                type="button"
                aria-label="Ta bort delen"
                className="text-ink-muted hover:text-critical"
                onClick={() => set({ parts: idea.parts.filter((x) => x.id !== p.id) })}
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label={`Hur mycket hjälp med del ${i + 1}`}>
              {approaches.map((a) => (
                <button
                  key={a}
                  type="button"
                  role="radio"
                  aria-checked={p.approach === a}
                  onClick={() => setPart(p.id, { approach: a })}
                  className={cn(
                    "flex flex-col gap-1 rounded-md border p-3 text-left text-sm",
                    p.approach === a ? "border-forest-700 bg-forest-50" : "border-line hover:bg-sand-50",
                  )}
                >
                  <span className="font-medium">{needApproachLabel[a]}</span>
                  <span className="hidden text-xs leading-relaxed text-ink-muted sm:block">{needApproachHint[a]}</span>
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={() => addPart()}>
          <Plus className="size-4" /> Lägg till del
        </Button>
        {unused.map((s) => (
          <button key={s} type="button" onClick={() => addPart(s)} className="rounded-full border border-line-strong px-3 py-1 text-xs text-ink-muted hover:bg-sand-50">
            + {s}
          </button>
        ))}
      </div>

      <fieldset className="flex flex-col gap-2 border-t border-line pt-4 text-sm">
        <legend className="mb-2 font-medium">Företagen får lämna offert på</legend>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={idea.wholeProject} onChange={(e) => set({ wholeProject: e.target.checked })} className="size-4 accent-forest-700" />
          Hela projektet
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={idea.byPart} onChange={(e) => set({ byPart: e.target.checked })} className="size-4 accent-forest-700" />
          Enskilda delar
        </label>
      </fieldset>
    </div>
  );
}

function PublishStep({ idea }: { idea: Idea }) {
  return (
    <div className="flex flex-col gap-6">
      <article className="flex flex-col gap-4 rounded-lg border border-line p-5 shadow-soft">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="forest">Offertförfrågan</Badge>
          <Badge tone="outline">Ingen budget ännu</Badge>
        </div>
        <div className="flex flex-col gap-1">
          <h3 className="text-xl font-semibold tracking-tight">{idea.name}</h3>
          {idea.place && <span className="text-sm text-ink-muted">{idea.place}</span>}
        </div>
        <p className="text-sm leading-relaxed whitespace-pre-line">{idea.text}</p>
        {idea.who && (
          <p className="text-sm text-ink-muted">
            <span className="font-medium text-ink">För: </span>
            {idea.who}
          </p>
        )}
        <div className="flex flex-col gap-2 border-t border-line pt-4">
          <span className="text-sm font-medium">Det här behövs</span>
          <ul className="flex flex-col divide-y divide-line text-sm">
            {idea.parts.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <span>{p.label}</span>
                <Badge>{needApproachLabel[p.approach]}</Badge>
              </li>
            ))}
          </ul>
        </div>
        <p className="rounded-md bg-sand-50 p-3 text-sm text-ink-muted">
          Offerter tas emot på {offerScope(idea)}. Föreningen väljer själv vilka offerter den går vidare med.
        </p>
      </article>
      <IdeaMatches />
    </div>
  );
}
