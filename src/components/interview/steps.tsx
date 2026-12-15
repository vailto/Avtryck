"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import { GEOGRAPHIES, INDUSTRIES, ROLES } from "@/domain/interview/guide";
import type { CompanyInfo, InterviewAnswers } from "@/domain/interview/types";
import { kr } from "@/domain/money";
import { cn } from "@/lib/cn";
import { AutoTextarea, Field, inputClass } from "./fields";

export type SetAnswers = (
  fn: (a: InterviewAnswers) => InterviewAnswers,
  opts?: { immediate?: boolean },
) => void;

/** Tolkar "10 000", "10000 kr" och "10 000,50" som hela kronor. */
export function parseKr(text: string): number | null {
  const digits = text.replace(/,\d*$/, "").replace(/[^\d]/g, "");
  if (!digits) return null;
  const n = Number(digits);
  return Number.isSafeInteger(n) ? n : null;
}

function krText(ore: number | null): string {
  return ore === null ? "" : Math.round(ore / 100).toLocaleString("sv-SE");
}

/** Beloppsfält i kronor som visar tusentalsavgränsning och lagrar öre. */
export function KrInput({
  id,
  ore,
  onChange,
  placeholder,
  className,
}: {
  id?: string;
  ore: number | null;
  onChange: (ore: number | null) => void;
  placeholder?: string;
  className?: string;
}) {
  const [text, setText] = useState<string | null>(null);
  return (
    <div className={cn("relative", className)}>
      <input
        id={id}
        inputMode="numeric"
        autoComplete="off"
        className={cn(inputClass, "tabular pr-12")}
        value={text ?? krText(ore)}
        placeholder={placeholder}
        onFocus={() => setText(krText(ore))}
        onBlur={() => setText(null)}
        onChange={(e) => {
          setText(e.target.value);
          const v = parseKr(e.target.value);
          onChange(v === null ? null : kr(v));
        }}
      />
      <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-sm text-ink-muted">
        kr
      </span>
    </div>
  );
}

export function StepHeader({
  eyebrow,
  title,
  lead,
}: {
  eyebrow: string;
  title: string;
  lead?: string;
}) {
  return (
    <header className="flex flex-col gap-2">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="text-2xl sm:text-3xl">{title}</h1>
      {lead && <p className="max-w-2xl text-base text-ink-muted">{lead}</p>}
    </header>
  );
}

function SelectChips({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly string[];
  value: string;
  onChange: (v: string) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value === o;
        return (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(on ? "" : o)}
            className={cn(
              "min-h-11 rounded-lg border px-3.5 text-sm font-medium transition-colors",
              on
                ? "border-forest-800 bg-forest-800 text-white"
                : "border-line-strong bg-surface hover:border-forest-500 hover:bg-forest-50",
            )}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Företagsuppgifter
// ---------------------------------------------------------------------------

export function CompanyStep({
  answers,
  setAnswers,
  eyebrow,
  showNameError,
}: {
  answers: InterviewAnswers;
  setAnswers: SetAnswers;
  eyebrow: string;
  showNameError: boolean;
}) {
  const c = answers.company;
  const id = useId();
  const [more, setMore] = useState(false);
  const set = <K extends keyof CompanyInfo>(k: K, v: CompanyInfo[K]) =>
    setAnswers((a) => ({ ...a, company: { ...a.company, [k]: v } }));
  return (
    <div className="flex flex-col gap-6">
      <StepHeader
        eyebrow={eyebrow}
        title="Företagsuppgifter"
        lead="Fyll i före mötet. Resten kan kompletteras efteråt."
      />
      <section className="grid gap-5 rounded-lg border border-line bg-surface p-5 sm:grid-cols-2 sm:p-6">
        <div className="sm:col-span-2">
          <Field label="Företagsnamn *" htmlFor={`${id}-name`}>
            <input
              id={`${id}-name`}
              className={cn(
                inputClass,
                "text-lg font-semibold",
                showNameError && !c.name.trim() && "border-critical",
              )}
              value={c.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="t.ex. Nordviks Bygg AB"
              autoComplete="off"
              aria-invalid={showNameError && !c.name.trim()}
            />
          </Field>
          {showNameError && !c.name.trim() && (
            <p className="mt-1.5 text-sm text-critical">
              Ange företagets namn för att gå vidare.
            </p>
          )}
        </div>
        <Field label="Kontaktperson" htmlFor={`${id}-contact`}>
          <input
            id={`${id}-contact`}
            className={inputClass}
            value={c.contactPerson}
            onChange={(e) => set("contactPerson", e.target.value)}
            autoComplete="off"
          />
        </Field>
        <Field label="Befattning" htmlFor={`${id}-title`}>
          <input
            id={`${id}-title`}
            className={inputClass}
            value={c.roleTitle}
            onChange={(e) => set("roleTitle", e.target.value)}
            placeholder="t.ex. Marknadschef"
            autoComplete="off"
          />
        </Field>
        <div className="sm:col-span-2">
          <Field
            label="Rollkategori"
            hint="Används för att jämföra svar mellan olika roller i analysen."
          >
            <SelectChips
              options={ROLES}
              value={c.role}
              onChange={(v) => set("role", v)}
              label="Rollkategori"
            />
          </Field>
        </div>
        <Field label="Bransch" htmlFor={`${id}-industry`}>
          <select
            id={`${id}-industry`}
            className={inputClass}
            value={c.industry}
            onChange={(e) => set("industry", e.target.value)}
          >
            <option value="">Välj bransch</option>
            {INDUSTRIES.map((i) => (
              <option key={i}>{i}</option>
            ))}
          </select>
        </Field>
      </section>
      <section className="rounded-lg border border-line bg-surface">
        <button
          type="button"
          aria-expanded={more}
          onClick={() => setMore((m) => !m)}
          className="flex min-h-14 w-full items-center justify-between gap-3 px-5 text-left text-[15px] font-semibold sm:px-6"
        >
          Kan kompletteras efteråt
          <ChevronDown
            className={cn(
              "size-5 text-ink-muted transition-transform",
              more && "rotate-180",
            )}
            aria-hidden
          />
        </button>
        {more && (
          <div className="grid gap-5 border-t border-line p-5 sm:grid-cols-2 sm:p-6">
            <Field label="Antal anställda" htmlFor={`${id}-emp`}>
              <input
                id={`${id}-emp`}
                inputMode="numeric"
                className={cn(inputClass, "tabular")}
                value={c.employees ?? ""}
                onChange={(e) => {
                  const v = parseKr(e.target.value);
                  set("employees", v);
                }}
                autoComplete="off"
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Geografisk verksamhet">
                <SelectChips
                  options={GEOGRAPHIES}
                  value={c.geography}
                  onChange={(v) => set("geography", v)}
                  label="Geografisk verksamhet"
                />
              </Field>
            </div>
            <Field label="Ort eller region" htmlFor={`${id}-loc`}>
              <input
                id={`${id}-loc`}
                className={inputClass}
                value={c.location}
                onChange={(e) => set("location", e.target.value)}
                placeholder="t.ex. Göteborg"
                autoComplete="off"
              />
            </Field>
            <Field label="Datum" htmlFor={`${id}-date`}>
              <input
                id={`${id}-date`}
                type="date"
                className={inputClass}
                value={c.date}
                onChange={(e) => set("date", e.target.value)}
              />
            </Field>
            <Field label="Intervjuare" htmlFor={`${id}-interviewer`}>
              <input
                id={`${id}-interviewer`}
                className={inputClass}
                value={c.interviewer}
                onChange={(e) => set("interviewer", e.target.value)}
                autoComplete="name"
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Övriga uppgifter" htmlFor={`${id}-bg`}>
                <AutoTextarea
                  id={`${id}-bg`}
                  value={c.background}
                  onChange={(e) => set("background", e.target.value)}
                  placeholder="Bakgrund, hur kontakten kom till, sådant som är bra att veta…"
                />
              </Field>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
