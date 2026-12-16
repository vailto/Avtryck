"use client";

import { Check, MessageSquareQuote, SkipForward, Undo2 } from "lucide-react";
import Image from "next/image";
import { useId, useState } from "react";
import type { Option } from "@/domain/interview/guide";
import {
  MUTED_OPTIONS,
  OPT_OUTS,
  OPT_OUT_OPTIONS,
  offerLabel,
  offersFor,
  versionOf,
  PART_TITLES,
  PROJECT_CARD,
  FORM_HINT,
  FORM_PROJECT_INTRO,
  FORM_ITEM_TEXT,
  FORM_QUESTION,
  contextOf,
  optionsOf,
  resolveAnswers,
  textOf,
  toggle,
  type Item,
  type View,
} from "@/domain/interview/template";
import type { InterviewAnswers } from "@/domain/interview/types";
import { cn } from "@/lib/cn";
import { AutoTextarea, inputClass } from "./fields";
import { KrInput, type SetAnswers } from "./steps";

/** Svarsknappar. Stora tryckytor; "Annat", "Vet ej" och liknande visas dämpat men är lika lätta att välja. */
export function Pills({ item, label, options, value, onChange }: { item: Pick<Item, "kind" | "max" | "exclusive">; label: string; options: Option[]; value: string[]; onChange: (v: string[]) => void }) {
  const isMulti = item.kind === "multi";
  const exclusive = item.exclusive ?? [];
  const regular = value.filter((v) => !exclusive.includes(v));
  return (
    <div role={isMulti ? "group" : "radiogroup"} aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value.includes(o.id);
        const muted = MUTED_OPTIONS.has(o.id) || exclusive.includes(o.id);
        const full = isMulti && !on && !exclusive.includes(o.id) && item.max !== undefined && regular.length >= item.max;
        return (
          <button
            key={o.id}
            type="button"
            role={isMulti ? undefined : "radio"}
            aria-checked={isMulti ? undefined : on}
            aria-pressed={isMulti ? on : undefined}
            disabled={full}
            onClick={() => onChange(toggle(item, value, o.id))}
            className={cn(
              "min-h-12 rounded-lg border px-4 text-left text-[15px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40",
              on
                ? muted
                  ? "border-ink-muted bg-ink-muted text-white"
                  : "border-forest-800 bg-forest-800 text-white"
                : muted
                  ? "border-dashed border-line-strong bg-surface text-ink-muted hover:bg-sand-50"
                  : "border-line-strong bg-surface hover:border-forest-500 hover:bg-forest-50",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** Det som läses upp, tydligt skilt från stödet till intervjuaren. */
function ReadAloud({ text, form }: { text: string; form?: boolean }) {
  if (form) return <h1 className="text-2xl leading-snug text-balance sm:text-3xl">{text}</h1>;
  return (
    <div className="rounded-lg bg-forest-50 px-5 py-4">
      <p className="text-xs font-semibold tracking-wide text-forest-800 uppercase">Läs upp</p>
      <p className="mt-1 text-xl leading-snug font-semibold text-balance sm:text-2xl">{text}</p>
    </div>
  );
}

function Probe({ text }: { text: string }) {
  return (
    <p className="border-l-2 border-gold pl-3 text-sm text-ink-muted">
      <span className="font-semibold text-ink">Vid behov: </span>
      {text}
    </p>
  );
}

/** "Deras egna ord": ett diskret fält för en formulering värd att fånga. */
function OwnWords({
  value,
  onChange,
  open: initiallyOpen = false,
  placeholder,
  label = "Deras egna ord",
}: {
  value: string;
  onChange: (v: string) => void;
  open?: boolean;
  placeholder?: string;
  label?: string;
}) {
  const [open, setOpen] = useState(initiallyOpen);
  const id = useId();
  if (!open && !value.trim()) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="inline-flex h-11 items-center gap-2 self-start rounded-lg px-2 text-sm font-semibold text-forest-700 hover:bg-forest-50">
        <MessageSquareQuote className="size-4" aria-hidden />
        {label}
      </button>
    );
  }
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <AutoTextarea id={id} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder ?? "Ett kort citat…"} />
    </div>
  );
}

function ItemBlock({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5">
      <p className="text-[15px] leading-snug font-semibold">{label}</p>
      {children}
    </div>
  );
}

function ProjectCard({ withRequest, form }: { withRequest: boolean; form?: boolean }) {
  return (
    <article className="overflow-hidden rounded-lg border border-line bg-surface">
      <div className="relative aspect-[16/8] bg-sand-100">
        <Image src={PROJECT_CARD.image.src} alt={PROJECT_CARD.image.alt} fill sizes="(min-width: 896px) 860px, 100vw" className="object-cover" priority />
      </div>
      <div className="flex flex-col gap-3 p-5 sm:p-6">
        <h2 className="text-xl sm:text-2xl">{PROJECT_CARD.title}</h2>
        {PROJECT_CARD.text.map((t) => (
          <p key={t} className="text-base leading-relaxed sm:text-lg">
            {t}
          </p>
        ))}
        <ul className="flex flex-wrap gap-2 pt-1">
          {PROJECT_CARD.facts.map((f) => (
            <li key={f} className="rounded-full bg-sand-100 px-3 py-1 text-sm text-ink-muted">
              {f}
            </li>
          ))}
        </ul>
        {withRequest && (
          <figure className="mt-2 rounded-lg border-l-4 border-forest-700 bg-forest-50 px-5 py-4">
            <figcaption className="text-xs font-semibold tracking-wide text-forest-800 uppercase">{form ? "Förfrågan från föreningen" : "Läs upp förfrågan från föreningen"}</figcaption>
            <blockquote className="mt-1.5 text-lg leading-relaxed">”{PROJECT_CARD.request}”</blockquote>
          </figure>
        )}
      </div>
    </article>
  );
}

/** De sex exemplen. Gjorda för att vända skärmen mot den som intervjuas; tryck på ett kort för att välja det. */
function OfferCards({ value, onChange, version }: { value: string[]; onChange: (v: string[]) => void; version: number }) {
  const item = { kind: "multi" as const, max: 2, exclusive: OPT_OUTS };
  const regular = value.filter((v) => !OPT_OUTS.includes(v));
  return (
    <div className="flex flex-col gap-4">
      <ul className="grid gap-3 sm:grid-cols-2" aria-label="Exempel på vad företaget kan få">
        {offersFor(version).map((o, i) => {
          const on = value.includes(o.id);
          const full = !on && regular.length >= 2;
          return (
            <li key={o.id}>
              <button
                type="button"
                aria-pressed={on}
                disabled={full}
                onClick={() => onChange(toggle(item, value, o.id))}
                className={cn(
                  "flex h-full w-full flex-col overflow-hidden rounded-lg border-2 bg-surface text-left transition-colors disabled:opacity-45",
                  on ? "border-forest-800 ring-2 ring-forest-100" : "border-line hover:border-forest-500",
                )}
              >
                <span className="relative block aspect-[16/9] w-full bg-sand-100">
                  <Image src={o.image.src} alt={o.image.alt} fill sizes="(min-width: 640px) 430px, 100vw" className={cn("object-cover", o.image.position === "top" && "object-top")} />
                  {o.mock && (
                    <span className="absolute right-3 bottom-3 left-3 rounded-lg bg-surface/95 p-3 shadow-soft sm:left-auto sm:w-72">
                      <span className="block text-[11px] font-semibold tracking-wide text-forest-800 uppercase">{o.mock.title}</span>
                      {o.mock.lines.map((l, j) => (
                        <span key={l} className={cn("block text-sm", j === 0 && "font-semibold")}>
                          {l}
                        </span>
                      ))}
                    </span>
                  )}
                  {on && (
                    <span className="absolute top-3 right-3 inline-flex size-9 items-center justify-center rounded-full bg-forest-800 text-white">
                      <Check className="size-5" aria-hidden />
                    </span>
                  )}
                </span>
                <span className="flex flex-col gap-1 p-4">
                  <span className="text-lg font-semibold">
                    <span className="tabular mr-2 text-ink-muted">{i + 1}</span>
                    {offerLabel(o.id, version)}
                  </span>
                  <span className="text-[15px] leading-snug text-ink-muted">{o.caption}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <Pills item={item} label="Andra svar" options={OPT_OUT_OPTIONS} value={value} onChange={onChange} />
    </div>
  );
}

/** En vy i intervjun: huvudfrågan, följdfrågorna som gäller och fältet för deras egna ord. */
export function ViewStep({ view, answers, setAnswers, mode = "interview" }: { view: View; answers: InterviewAnswers; setAnswers: SetAnswers; mode?: "interview" | "form" }) {
  const form = mode === "form";
  const skipped = answers.skipped.includes(view.id);
  // Synlighet och giltiga svar räknas som om vyn inte var överhoppad, så att Ångra visar samma läge som innan.
  const live = resolveAnswers({ ...answers, skipped: answers.skipped.filter((s) => s !== view.id) });
  const ctx = contextOf(answers, live.choices);
  const items = view.items.filter((i) => live.asked.has(i.id));
  const setItem = (id: string, v: string[]) => setAnswers((a) => ({ ...a, choices: { ...a.choices, [id]: v } }));
  const setNote = (key: string, v: string) => setAnswers((a) => ({ ...a, notes: { ...a.notes, [key]: v } }));
  const setSkip = (s: boolean) =>
    setAnswers((a) => ({ ...a, skipped: s ? [...a.skipped.filter((x) => x !== view.id), view.id] : a.skipped.filter((x) => x !== view.id) }), { immediate: true });
  const wantsSomethingElse = view.id === "first" && (live.choices.offers_picked ?? []).includes("something_else");

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <p className="eyebrow">
          {PART_TITLES[view.part]} · {view.title}
        </p>
      </header>
      {form && view.kind === "project" && <p className="text-lg leading-relaxed">{FORM_PROJECT_INTRO}</p>}
      {view.kind === "project" && <ProjectCard withRequest={versionOf(live.choices) >= 3} form={form} />}
      <ReadAloud text={textOf(form ? (FORM_QUESTION[view.id] ?? view.question) : view.question, ctx)} form={form} />
      {form ? FORM_HINT[view.id] && <p className="-mt-2 text-base text-ink-muted">{FORM_HINT[view.id]}</p> : view.probe && <Probe text={view.probe} />}

      {skipped ? (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-dashed border-line-strong bg-sand-50 p-4">
          <p className="text-sm text-ink-muted">{form ? "Du hoppade över frågan." : "Inte besvarat. Räknas inte i analysen."}</p>
          <button type="button" onClick={() => setSkip(false)} className="inline-flex h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-forest-700 hover:bg-forest-50">
            <Undo2 className="size-4" aria-hidden />
            Ångra
          </button>
        </div>
      ) : (
        <section className="flex flex-col gap-6 rounded-lg border border-line bg-surface p-5 sm:p-6">
          {view.id === "decision" && (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="decision-name" className="text-[15px] font-semibold">
                {form ? "Vad hette samarbetet?" : "Samarbetets namn"} <span className="font-normal text-ink-muted">(valfritt)</span>
              </label>
              <input
                id="decision-name"
                className={inputClass}
                value={answers.notes.decision_name ?? ""}
                onChange={(e) => setNote("decision_name", e.target.value)}
                placeholder="t.ex. Frölunda HC"
                autoComplete="off"
              />
            </div>
          )}
          {items.map((item) => {
            const label = form && FORM_ITEM_TEXT[item.id] ? FORM_ITEM_TEXT[item.id] : textOf(item.text, ctx);
            const value = live.choices[item.id] ?? [];
            if (item.id === "offers_picked") {
              return (
                <ItemBlock key={item.id} label="Välj högst två">
                  <OfferCards value={value} onChange={(v) => setItem(item.id, v)} version={versionOf(live.choices)} />
                </ItemBlock>
              );
            }
            return (
              <ItemBlock key={item.id} label={label}>
                <Pills item={item} label={label} options={optionsOf(item, live.choices)} value={value} onChange={(v) => setItem(item.id, v)} />
                {item.id === "amount" && (
                  <div className="flex max-w-xs flex-col gap-1.5">
                    <label htmlFor="exact-amount" className="text-sm text-ink-muted">
                      Exakt belopp per år (valfritt)
                    </label>
                    <KrInput
                      id="exact-amount"
                      ore={answers.company.annualBudgetOre}
                      onChange={(ore) => setAnswers((a) => ({ ...a, company: { ...a.company, annualBudgetOre: ore } }))}
                    />
                  </div>
                )}
              </ItemBlock>
            );
          })}
          {wantsSomethingElse && <p className="text-sm text-ink-muted">{form ? "Skriv kort vad ni skulle vilja ha i stället." : "Skriv kort vad de skulle vilja ha i stället."}</p>}
          <div className="flex flex-wrap items-end justify-between gap-2 border-t border-line pt-4">
            <div className="min-w-0 flex-1">
              <OwnWords
                key={wantsSomethingElse ? "open" : "closed"}
                value={answers.notes[view.id] ?? ""}
                onChange={(v) => setNote(view.id, v)}
                open={wantsSomethingElse}
                placeholder={wantsSomethingElse ? (form ? "Vad skulle ni vilja ha?" : "Vad skulle de vilja ha?") : form ? "Skriv gärna med egna ord…" : undefined}
                label={form ? "Vill du lägga till något?" : undefined}
              />
            </div>
            <button type="button" onClick={() => setSkip(true)} className="inline-flex h-11 items-center gap-1.5 rounded-lg px-3 text-sm text-ink-muted hover:bg-sand-100 hover:text-ink">
              <SkipForward className="size-4" aria-hidden />
              {form ? "Hoppa över frågan" : "Hoppa över"}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
