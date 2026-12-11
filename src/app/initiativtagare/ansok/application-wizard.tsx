"use client";

import { FEE_BUDGET_LABEL } from "@/data/pitch";
import { Check, FlaskConical, Plus } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { RequirePersona } from "@/components/demo/require-persona";
import { Container } from "@/components/layout/container";
import { Button, ButtonLink } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { exampleApplication } from "@/data/application";
import { exampleInitiative } from "@/data/journey";
import { useDemo } from "@/data/store";
import { useDemoData } from "@/data/use-demo-data";
import {
  APPLICATION_LIMITS,
  emptyApplication,
  validateApplication,
  type ApplicationErrors,
  type ApplicationInput,
  type ApplicationLevel,
  type ApplicationStep,
} from "@/domain/application";
import { grossFromNet, kr, formatSek, platformFee } from "@/domain/money";
import { cn } from "@/lib/cn";

const steps: { id: ApplicationStep; title: string; intro: string }[] = [
  { id: "project", title: "Projektet", intro: "Beskriv vad ni vill göra och varför. Texterna visas på projektsidan och läses av företagen." },
  { id: "place", title: "Plats och ansvar", intro: "Var genomförs projektet, och vem ansvarar för det?" },
  {
    id: "funding",
    title: "Finansiering",
    intro:
      "Bygg projektet i nivåer. Grundnivån är allt eller inget: nås den inte blir projektet inte av och ingen betalar. Varje nivå ovanpå visar vad mer pengarna räcker till. Belopp anges netto. Granskning, spridning och rapporter läggs till i grundnivån.",
  },
  { id: "plan", title: "Skötsel och skicka in", intro: "Avtryck granskar alla projekt innan de publiceras. Det tar normalt en till två veckor." },
];

export function ApplicationWizard() {
  return (
    <RequirePersona role="initiator" fallback={{ role: "initiator", organizationId: "o-kvarnbacken" }} title="Ansökan görs av en förening">
      <Wizard />
    </RequirePersona>
  );
}

function Wizard() {
  const { dataset, persona } = useDemoData();
  const submit = useDemo((s) => s.submitApplication);
  // Från offerterna: budgeten följer med som grundnivå, tillsammans med idén.
  const fromQuotesKr = Number(useSearchParams().get("budget")) || 0;
  const [input, setInput] = useState<ApplicationInput>(() =>
    fromQuotesKr > 0
      ? {
          ...emptyApplication,
          name: exampleInitiative.name,
          description: exampleInitiative.pitch,
          goalKr: fromQuotesKr,
          baseDescription: "Allt i budgeten: de valda offerterna och föreningens egna poster",
        }
      : emptyApplication,
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [errors, setErrors] = useState<ApplicationErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedSlug, setSubmittedSlug] = useState<string | null>(null);
  if (persona.role !== "initiator") return null;
  const org = dataset.organizations.find((o) => o.id === persona.organizationId)!;
  const step = steps[stepIndex];

  const set = <K extends keyof ApplicationInput>(key: K, value: ApplicationInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const next = () => {
    const e = validateApplication(input, step.id);
    setErrors(e);
    if (Object.keys(e).length) return;
    if (stepIndex < steps.length - 1) {
      setStepIndex(stepIndex + 1);
      window.scrollTo({ top: 0 });
      return;
    }
    const res = submit(input);
    if (res.ok) setSubmittedSlug(res.slug ?? "");
    else setSubmitError(res.message);
  };

  if (submittedSlug !== null) {
    return (
      <Container className="flex max-w-2xl flex-col items-center gap-5 py-24 text-center">
        <span className="grid size-12 place-items-center rounded-full bg-forest-50 text-forest-700">
          <Check className="size-6" />
        </span>
        <h1 className="text-3xl tracking-tight">Ansökan är inskickad</h1>
        <p className="text-ink-muted">
          Avtryck granskar {input.name} och återkommer inom en till två veckor. Ni ser status och eventuella frågor i projektportalen.
        </p>
        <ButtonLink href="/initiativtagare">Till projektportalen</ButtonLink>
      </Container>
    );
  }

  return (
    <Container className="grid grid-cols-[minmax(0,1fr)] gap-10 py-12 lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <Link href="/initiativtagare" className="text-sm text-ink-muted hover:text-ink">
            {org.name} · Projektportal
          </Link>
          <h1 className="text-2xl tracking-tight">Ny ansökan</h1>
        </div>
        <ol className="flex gap-2 lg:flex-col lg:gap-1">
          {steps.map((s, i) => (
            <li key={s.id} className="min-w-0 flex-1 lg:flex-none">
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
        <button
          type="button"
          onClick={() => {
            setInput(exampleApplication);
            setErrors({});
          }}
          className="flex items-center gap-2 self-start rounded-md border border-dashed border-line-strong px-3 py-2 text-xs text-ink-muted hover:bg-sand-50"
        >
          <FlaskConical className="size-3.5" /> Demo: fyll i exempelansökan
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
        {fromQuotesKr > 0 && stepIndex === 0 && (
          <p className="rounded-md border-l-4 border-forest-800 bg-forest-50 p-4 text-sm leading-relaxed text-ink-muted">
            <span className="font-medium text-ink">Budgeten från offerterna är ifylld. </span>
            {formatSek(kr(fromQuotesKr))} blir grundnivån, och idén finns med som beskrivning. Komplettera det som saknas och skicka in för granskning.
          </p>
        )}
        <Panel title={`${stepIndex + 1}. ${step.title}`}>
          <p className="-mt-2 text-sm text-ink-muted">{step.intro}</p>
          {step.id === "project" && <ProjectStep input={input} set={set} errors={errors} />}
          {step.id === "place" && <PlaceStep input={input} set={set} errors={errors} categories={dataset.categories} />}
          {step.id === "funding" && <FundingStep input={input} set={set} errors={errors} />}
          {step.id === "plan" && <PlanStep input={input} set={set} errors={errors} />}
        </Panel>
        {submitError && <p className="text-sm text-critical">{submitError}</p>}
        <div className="flex items-center justify-between gap-3">
          {stepIndex > 0 ? (
            <Button type="button" variant="ghost" onClick={() => setStepIndex(stepIndex - 1)}>
              Tillbaka
            </Button>
          ) : (
            <span />
          )}
          <Button type="submit">{stepIndex === steps.length - 1 ? "Skicka in för granskning" : "Fortsätt"}</Button>
        </div>
      </form>
    </Container>
  );
}

type StepProps = {
  input: ApplicationInput;
  set: <K extends keyof ApplicationInput>(key: K, value: ApplicationInput[K]) => void;
  errors: ApplicationErrors;
};

const inputClass = "rounded-md border border-line-strong bg-surface px-3 text-sm aria-invalid:border-critical";

function Field({ label, hint, error, children, className }: { label: string; hint?: string; error?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn("flex flex-col gap-1.5 text-sm", className)}>
      <span className="font-medium">{label}</span>
      {hint && <span className="-mt-1 text-xs text-ink-subtle">{hint}</span>}
      {children}
      {error && <span className="text-xs text-critical">{error}</span>}
    </label>
  );
}

function Text({
  k,
  input,
  set,
  errors,
  ...rest
}: StepProps & { k: "name" | "shortDescription" | "municipality" | "area" | "projectLead"; placeholder?: string }) {
  return <input value={input[k]} onChange={(e) => set(k, e.target.value)} aria-invalid={Boolean(errors[k])} className={cn(inputClass, "h-10")} {...rest} />;
}

function Area({
  k,
  input,
  set,
  errors,
  rows = 4,
}: StepProps & { k: "description" | "problem" | "beneficiaries" | "maintenancePlan" | "surplusPlan"; rows?: number }) {
  return (
    <textarea value={input[k]} onChange={(e) => set(k, e.target.value)} rows={rows} aria-invalid={Boolean(errors[k])} className={cn(inputClass, "py-2")} />
  );
}

function Amount({ k, input, set, errors }: StepProps & { k: "goalKr" }) {
  return (
    <div className="relative">
      <input
        inputMode="numeric"
        value={input[k] ? input[k].toLocaleString("sv-SE") : ""}
        onChange={(e) => set(k, Number(e.target.value.replace(/\D/g, "")) || 0)}
        aria-invalid={Boolean(errors[k])}
        className={cn(inputClass, "tabular h-10 w-full pr-10")}
      />
      <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-ink-subtle">kr</span>
    </div>
  );
}

function ProjectStep(p: StepProps) {
  return (
    <div className="flex flex-col gap-5">
      <Field label="Projektets namn" error={p.errors.name}>
        <Text k="name" {...p} placeholder="Till exempel: Ny lekplats vid Kvarnbacksskolan" />
      </Field>
      <Field label="Kort beskrivning" hint="En mening som visas på projektkortet." error={p.errors.shortDescription}>
        <Text k="shortDescription" {...p} />
      </Field>
      <Field label="Vad ska göras?" error={p.errors.description}>
        <Area k="description" {...p} />
      </Field>
      <Field label="Vilket behov möter projektet?" error={p.errors.problem}>
        <Area k="problem" {...p} rows={3} />
      </Field>
      <Field label="Vem får nytta av projektet?" error={p.errors.beneficiaries}>
        <Area k="beneficiaries" {...p} rows={2} />
      </Field>
    </div>
  );
}

function PlaceStep(p: StepProps & { categories: { id: string; name: string }[] }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label="Kategori" error={p.errors.categoryId} className="sm:col-span-2">
        <select
          value={p.input.categoryId}
          onChange={(e) => p.set("categoryId", e.target.value as ApplicationInput["categoryId"])}
          aria-invalid={Boolean(p.errors.categoryId)}
          className={cn(inputClass, "h-10")}
        >
          <option value="">Välj kategori…</option>
          {p.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Kommun" error={p.errors.municipality}>
        <Text k="municipality" {...p} />
      </Field>
      <Field label="Område eller stadsdel" error={p.errors.area}>
        <Text k="area" {...p} />
      </Field>
      <Field label="Ansvarig projektledare" hint="Kontaktperson för Avtryck och sponsorerna." error={p.errors.projectLead} className="sm:col-span-2">
        <Text k="projectLead" {...p} />
      </Field>
    </div>
  );
}

function FundingStep(p: StepProps) {
  const { input, set, errors } = p;
  const levels = input.levels;
  const setLevel = (i: number, patch: Partial<ApplicationLevel>) =>
    set(
      "levels",
      levels.map((l, j) => (j === i ? { ...l, ...patch } : l)),
    );
  const topKr = Math.max(input.goalKr, ...levels.map((l) => l.totalKr));
  const topGross = topKr > 0 ? grossFromNet(kr(topKr)) : 0;
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 rounded-md border border-line p-4">
        <div className="flex items-baseline justify-between gap-3">
          <span className="font-medium">Grundnivå</span>
          <span className="text-xs text-ink-subtle">Allt eller inget</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_200px]">
          <Field label="Vad räcker grundnivån till?" error={errors.baseDescription}>
            <input
              value={input.baseDescription}
              onChange={(e) => set("baseDescription", e.target.value)}
              aria-invalid={Boolean(errors.baseDescription)}
              className={cn(inputClass, "h-10")}
              placeholder="Till exempel: Enklare fotbollsplan med mål"
            />
          </Field>
          <Field label="Kostnad, netto" hint={`Minst ${APPLICATION_LIMITS.minGoalKr.toLocaleString("sv-SE")} kr.`} error={errors.goalKr}>
            <Amount k="goalKr" {...p} />
          </Field>
        </div>
      </div>

      {levels.map((l, i) => (
        <div key={i} className="flex flex-col gap-4 rounded-md border border-line p-4">
          <div className="flex items-baseline justify-between gap-3">
            <span className="font-medium">Nivå {i + 2}</span>
            <button
              type="button"
              className="text-xs text-ink-muted hover:text-critical"
              onClick={() =>
                set(
                  "levels",
                  levels.filter((_, j) => j !== i),
                )
              }
            >
              Ta bort
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_200px]">
            <Field label="Namn">
              <input
                value={l.name}
                onChange={(e) => setLevel(i, { name: e.target.value })}
                className={cn(inputClass, "h-10")}
                placeholder="Till exempel: Utökad nivå"
              />
            </Field>
            <Field label="Totalt, netto" hint="Inklusive nivåerna under.">
              <div className="relative">
                <input
                  inputMode="numeric"
                  value={l.totalKr ? l.totalKr.toLocaleString("sv-SE") : ""}
                  onChange={(e) => setLevel(i, { totalKr: Number(e.target.value.replace(/\D/g, "")) || 0 })}
                  className={cn(inputClass, "tabular h-10 w-full pr-10")}
                />
                <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-ink-subtle">kr</span>
              </div>
            </Field>
            <Field label="Vad tillkommer?" className="sm:col-span-2">
              <input
                value={l.description}
                onChange={(e) => setLevel(i, { description: e.target.value })}
                className={cn(inputClass, "h-10")}
                placeholder="Till exempel: Basketkorgar och sittplatser"
              />
            </Field>
          </div>
        </div>
      ))}
      {errors.levels && <p className="-mt-3 text-xs text-critical">{errors.levels}</p>}
      {levels.length < 4 && (
        <Button type="button" variant="secondary" className="self-start" onClick={() => set("levels", [...levels, { name: "", totalKr: 0, description: "" }])}>
          <Plus className="size-4" /> Lägg till nivå
        </Button>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Insamlingens längd" error={errors.campaignWeeks}>
          <select value={input.campaignWeeks} onChange={(e) => set("campaignWeeks", Number(e.target.value))} className={cn(inputClass, "h-10")}>
            {[4, 6, 8, 10, 12, 16].map((w) => (
              <option key={w} value={w}>
                {w} veckor
              </option>
            ))}
          </select>
        </Field>
        <fieldset className="flex flex-col gap-1.5 text-sm">
          <legend className="mb-1.5 font-medium">Om grundnivån inte nås</legend>
          {(
            [
              ["refund", "Ingen betalar och inget betalas ut"],
              ["return_to_budget", "Pengarna går tillbaka till företagens samhällsbudget"],
            ] as const
          ).map(([value, label]) => (
            <label key={value} className="flex items-center gap-2">
              <input type="radio" name="underfunding" checked={input.underfundingPolicy === value} onChange={() => set("underfundingPolicy", value)} />
              {label}
            </label>
          ))}
        </fieldset>
        <Field
          label="Om ni får in mer än högsta nivån"
          hint="Valfritt. Ni kan också lägga till fler nivåer under insamlingen."
          error={errors.surplusPlan}
          className="sm:col-span-2"
        >
          <Area k="surplusPlan" {...p} rows={2} />
        </Field>
      </div>
      {topGross > 0 && (
        <dl className="grid grid-cols-[1fr_auto] gap-y-2 rounded-md bg-sand-50 p-4 text-sm">
          <dt className="text-ink-muted">Högsta nivån, netto</dt>
          <dd className="tabular text-right">{formatSek(kr(topKr))}</dd>
          <dt className="text-ink-muted">{FEE_BUDGET_LABEL}</dt>
          <dd className="tabular text-right">{formatSek(platformFee(topGross))}</dd>
          <dt className="font-medium">Finansieringsmål som företagen ser</dt>
          <dd className="tabular text-right font-medium">{formatSek(topGross)}</dd>
        </dl>
      )}
    </div>
  );
}

function PlanStep(p: StepProps) {
  const { input, set, errors } = p;
  return (
    <div className="flex flex-col gap-5">
      <Field label="Skötsel och underhåll" hint="Vem sköter anläggningen efter invigningen, och hur finansieras det?" error={errors.maintenancePlan}>
        <Area k="maintenancePlan" {...p} rows={3} />
      </Field>
      <label className="flex items-start gap-2.5 text-sm">
        <input type="checkbox" className="mt-0.5" checked={input.landownerApproved} onChange={(e) => set("landownerApproved", e.target.checked)} />
        <span>
          Markägaren har godkänt projektet skriftligt, och vi kan visa avtalet för Avtryck.
          {errors.landownerApproved && <span className="block text-xs text-critical">{errors.landownerApproved}</span>}
        </span>
      </label>
      <div className="rounded-md bg-sand-50 p-4 text-sm text-ink-muted">
        Sponsornivåer, budgetfördelning och mätpunkter för samhällsnyttan föreslås utifrån Avtrycks mallar för kategorin. Ni kan justera dem tillsammans med
        Avtryck under granskningen.
      </div>
    </div>
  );
}
