"use client";

import { ChevronDown, PencilLine, SkipForward, Undo2 } from "lucide-react";
import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { answerOptions, conditionMet, visibleOptions, type ChoiceSpec, type FollowUp, type GuideQuestion, type Option } from "@/domain/interview/guide";
import { cn } from "@/lib/cn";

/** Textfält som växer med innehållet, så att anteckningar inte gömmer sig bakom en scrollist. */
export function AutoTextarea({ className, value, ...props }: ComponentProps<"textarea"> & { value: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.max(el.scrollHeight, 88)}px`;
  }, [value]);
  return (
    <textarea
      ref={ref}
      value={value}
      rows={3}
      className={cn(
        "w-full resize-none rounded-lg border border-line-strong bg-surface px-4 py-3 text-base leading-relaxed text-ink placeholder:text-ink-subtle focus:border-forest-500 focus:outline-none focus:ring-2 focus:ring-forest-100",
        className,
      )}
      {...props}
    />
  );
}

export const inputClass =
  "h-12 w-full rounded-lg border border-line-strong bg-surface px-4 text-base text-ink placeholder:text-ink-subtle focus:border-forest-500 focus:outline-none focus:ring-2 focus:ring-forest-100";

export function Field({ label, hint, children, htmlFor }: { label: string; hint?: string; children: ReactNode; htmlFor?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-semibold text-ink">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-ink-muted">{hint}</p>}
    </div>
  );
}

/** Stora val-knappar (chips). Ett eller flera val; tryck igen för att avmarkera. */
export function ChoiceChips({
  spec,
  value,
  onChange,
  label,
  size = "md",
}: {
  spec: ChoiceSpec;
  value: string[];
  onChange: (v: string[]) => void;
  label: string;
  size?: "md" | "lg";
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {spec.options.map((o) => {
        const on = value.includes(o.id);
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={on}
            onClick={() => {
              if (spec.multi) onChange(on ? value.filter((v) => v !== o.id) : [...value, o.id]);
              else onChange(on ? [] : [o.id]);
            }}
            className={cn(
              "rounded-lg border px-4 text-left font-medium transition-colors",
              size === "lg" ? "min-h-12 text-base" : "min-h-11 text-sm",
              on ? "border-forest-800 bg-forest-800 text-white" : "border-line-strong bg-surface text-ink hover:border-forest-500 hover:bg-forest-50",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** Svarsknappar för en delfråga. Tryck igen på ett valt alternativ för att ta bort det. */
export function ItemAnswer({ item, value, onChange, options }: { item: FollowUp; value: string[]; onChange: (v: string[]) => void; options?: Option[] }) {
  const opts = options ?? answerOptions(item);
  if (item.kind === "agree5" || item.kind === "scale5") {
    const scale = opts.filter((o) => o.id !== "unknown");
    const unknown = opts.find((o) => o.id === "unknown");
    return (
      <div className="flex flex-col gap-1">
        <div role="radiogroup" aria-label={item.text} className="flex gap-1.5">
          {scale.map((o) => {
            const on = value[0] === o.id;
            return (
              <button
                key={o.id}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={`${o.id} – ${o.label}`}
                title={o.label}
                onClick={() => onChange(on ? [] : [o.id])}
                className={cn(
                  "tabular h-12 min-w-0 flex-1 rounded-lg border text-lg font-semibold transition-colors sm:max-w-16",
                  on ? "border-forest-800 bg-forest-800 text-white" : "border-line-strong bg-surface hover:border-forest-500 hover:bg-forest-50",
                )}
              >
                {o.id}
              </button>
            );
          })}
          {unknown && (
            <button
              type="button"
              role="radio"
              aria-checked={value[0] === unknown.id}
              onClick={() => onChange(value[0] === unknown.id ? [] : [unknown.id])}
              className={cn(
                "h-12 shrink-0 rounded-lg border px-3 text-xs font-semibold transition-colors",
                value[0] === unknown.id ? "border-ink-muted bg-ink-muted text-white" : "border-line-strong bg-surface hover:bg-sand-50",
              )}
            >
              {unknown.label}
            </button>
          )}
        </div>
        <div className="flex justify-between text-[11px] text-ink-muted sm:max-w-[21rem]">
          <span>{scale[0]?.label}</span>
          <span>{scale[scale.length - 1]?.label}</span>
        </div>
      </div>
    );
  }
  const isMulti = item.kind === "multi";
  return (
    <div role={isMulti ? "group" : "radiogroup"} aria-label={item.text} className="flex flex-wrap gap-1.5">
      {opts.map((o) => {
        const on = value.includes(o.id);
        return (
          <button
            key={o.id}
            type="button"
            role={isMulti ? undefined : "radio"}
            aria-checked={isMulti ? undefined : on}
            aria-pressed={isMulti ? on : undefined}
            disabled={isMulti && !on && item.max !== undefined && value.length >= item.max}
            onClick={() => {
              if (isMulti) onChange(on ? value.filter((v) => v !== o.id) : [...value, o.id]);
              else onChange(on ? [] : [o.id]);
            }}
            className={cn(
              "min-h-11 rounded-lg border px-3.5 text-left text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40",
              on ? "border-forest-800 bg-forest-800 text-white" : "border-line-strong bg-surface hover:border-forest-500 hover:bg-forest-50",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/**
 * En huvudfråga: alltid synlig, med delfrågor som klickas i, samtalsstöd som kan fällas ut,
 * anteckningsfält och möjlighet att hoppa över.
 */
export function QuestionCard({
  question,
  index,
  note,
  choices,
  skipped,
  onNote,
  onItem,
  onSkip,
}: {
  question: GuideQuestion;
  index: number;
  note: string;
  choices: Record<string, string[]>;
  skipped: boolean;
  onNote: (v: string) => void;
  onItem: (itemId: string, v: string[]) => void;
  onSkip: (skip: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  // Anteckningar är frivilliga: fältet visas först när man ber om det eller redan skrivit något.
  const [noteOpen, setNoteOpen] = useState(false);
  const showNote = noteOpen || note.trim().length > 0;
  const id = useId();
  // En fråga som väljs bland svaren på en annan (t.ex. viktigaste området) visas först när fler än ett valts.
  const items = question.followUps.filter(
    (fu): fu is FollowUp & { id: string } =>
      !!fu.id && conditionMet(choices, fu.showIf) && (!fu.pickFrom || (choices[fu.pickFrom]?.length ?? 0) > 1),
  );
  const prompts = question.followUps.filter((fu) => !fu.id);
  const optionsFor = (fu: FollowUp & { id: string }): Option[] | undefined => (fu.pickFrom ? visibleOptions(fu, choices) : undefined);
  // En delfråga med samma text som huvudfrågan behöver ingen egen rubrik.
  const ownLabel = (fu: FollowUp) => fu.text !== question.text;

  return (
    <article className={cn("flex flex-col gap-4 rounded-lg border bg-surface p-5 sm:p-6", skipped ? "border-dashed border-line-strong bg-sand-50" : "border-line")}>
      <div className="flex items-start gap-3">
        <span className="tabular mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-forest-50 text-sm font-semibold text-forest-800">
          {index}
        </span>
        <h3 className={cn("flex-1 text-lg leading-snug font-semibold sm:text-xl", skipped && "text-ink-muted")}>{question.text}</h3>
      </div>

      {skipped ? (
        <div className="flex items-center justify-between gap-3 pl-10">
          <p className="text-sm text-ink-muted">Hoppades över. Räknas inte i analysen.</p>
          <button type="button" onClick={() => onSkip(false)} className="inline-flex h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-forest-700 hover:bg-forest-50">
            <Undo2 className="size-4" aria-hidden />
            Ångra
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4 sm:pl-10">
          {items.length > 0 && (
            <ul className="flex flex-col divide-y divide-line rounded-lg border border-line">
              {items.map((fu) => (
                <li key={fu.id} className="flex flex-col gap-2 px-4 py-3">
                  {ownLabel(fu) && <p className="text-[15px] leading-snug font-medium">{fu.text}</p>}
                  <ItemAnswer item={fu} value={choices[fu.id] ?? []} onChange={(v) => onItem(fu.id, v)} options={optionsFor(fu)} />
                </li>
              ))}
            </ul>
          )}
          {prompts.length > 0 && (
            <div>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`${id}-fu`}
                onClick={() => setOpen((o) => !o)}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg pr-2 text-sm font-semibold text-forest-700 hover:text-forest-900"
              >
                <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} aria-hidden />
                {open ? "Dölj samtalsstöd" : `Samtalsstöd (${prompts.length})`}
              </button>
              {open && (
                <ul id={`${id}-fu`} className="mt-1 flex flex-col gap-1.5 border-l-2 border-forest-100 pl-4">
                  {prompts.map((f) => (
                    <li key={f.text} className="text-[15px] leading-snug text-ink-muted">
                      {f.text}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
          {showNote && (
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`${id}-note`} className="sr-only">
                Anteckning
              </label>
              <AutoTextarea id={`${id}-note`} value={note} onChange={(e) => onNote(e.target.value)} placeholder="Anteckna svaret…" autoFocus={noteOpen && !note} />
            </div>
          )}
          <div className="flex justify-end gap-1">
            {!showNote && (
              <button type="button" onClick={() => setNoteOpen(true)} className="inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm text-ink-muted hover:bg-sand-100 hover:text-ink">
                <PencilLine className="size-4" aria-hidden />
                Anteckning
              </button>
            )}
            <button type="button" onClick={() => onSkip(true)} className="inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm text-ink-muted hover:bg-sand-100 hover:text-ink">
              <SkipForward className="size-4" aria-hidden />
              Hoppa över frågan
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
