"use client";

import { ChevronDown, SkipForward, Undo2 } from "lucide-react";
import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import type { ChoiceSpec, GuideQuestion } from "@/domain/interview/guide";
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

/**
 * En huvudfråga: alltid synlig, med utfällbara följdfrågor, eventuella snabbval,
 * anteckningsfält och möjlighet att hoppa över.
 */
export function QuestionCard({
  question,
  index,
  note,
  choice,
  skipped,
  onNote,
  onChoice,
  onSkip,
}: {
  question: GuideQuestion;
  index: number;
  note: string;
  choice: string[];
  skipped: boolean;
  onNote: (v: string) => void;
  onChoice: (v: string[]) => void;
  onSkip: (skip: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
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
          {question.followUps.length > 0 && (
            <div>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`${id}-fu`}
                onClick={() => setOpen((o) => !o)}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg pr-2 text-sm font-semibold text-forest-700 hover:text-forest-900"
              >
                <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} aria-hidden />
                {open ? "Dölj följdfrågor" : `Följdfrågor (${question.followUps.length})`}
              </button>
              {open && (
                <ul id={`${id}-fu`} className="mt-1 flex flex-col gap-1.5 border-l-2 border-forest-100 pl-4">
                  {question.followUps.map((f) => (
                    <li key={f} className="text-[15px] leading-snug text-ink-muted">
                      {f}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
          {question.choice && (
            <div className="flex flex-col gap-2">
              <p className="eyebrow">{question.choice.multi ? "Snabbval · välj alla som nämns" : "Snabbval"}</p>
              <ChoiceChips spec={question.choice} value={choice} onChange={onChoice} label={question.text} />
            </div>
          )}
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${id}-note`} className="sr-only">
              Anteckning
            </label>
            <AutoTextarea id={`${id}-note`} value={note} onChange={(e) => onNote(e.target.value)} placeholder="Anteckna svaret…" />
          </div>
          <div className="flex justify-end">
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
