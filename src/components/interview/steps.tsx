"use client";

import { Check, MessageSquarePlus, Minus, Plus, RotateCcw } from "lucide-react";
import { useId, useState } from "react";
import {
  ALL_OFFERINGS,
  AREA_BY_ID,
  GEOGRAPHIES,
  INDUSTRIES,
  OFFERING_AREAS,
  OFFERING_BY_ID,
  RATING_LABELS,
  ROLES,
  SCENARIO_TEXT,
  WTP_BASE_KR,
  WTP_SERVICES,
  ALL_ITEMS,
  DRIVERS_SECTION,
  ITEM_IDS,
  SURVEY_PURPOSE,
  conditionMet,
  itemAnswerText,
  type AreaId,
  type GuideSection,
} from "@/domain/interview/guide";
import { interviewAreaMeans, pointsTotal } from "@/domain/interview/analysis";
import type { CompanyInfo, InterviewAnswers, Rating, WtpAnswer } from "@/domain/interview/types";
import { formatSek, kr } from "@/domain/money";
import { cn } from "@/lib/cn";
import { AREA_COLORS, fmtScore, PointsStack } from "./charts";
import { AutoTextarea, Field, inputClass, QuestionCard } from "./fields";

type SetAnswers = (fn: (a: InterviewAnswers) => InterviewAnswers, opts?: { immediate?: boolean }) => void;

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
function KrInput({ id, ore, onChange, placeholder, className }: { id?: string; ore: number | null; onChange: (ore: number | null) => void; placeholder?: string; className?: string }) {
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
      <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-sm text-ink-muted">kr</span>
    </div>
  );
}

function StepHeader({ eyebrow, title, lead }: { eyebrow: string; title: string; lead?: string }) {
  return (
    <header className="flex flex-col gap-2">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="text-2xl sm:text-3xl">{title}</h1>
      {lead && <p className="max-w-2xl text-base text-ink-muted">{lead}</p>}
    </header>
  );
}

function SelectChips({ options, value, onChange, label }: { options: readonly string[]; value: string; onChange: (v: string) => void; label: string }) {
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
              on ? "border-forest-800 bg-forest-800 text-white" : "border-line-strong bg-surface hover:border-forest-500 hover:bg-forest-50",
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

export function CompanyStep({ answers, setAnswers, eyebrow, showNameError }: { answers: InterviewAnswers; setAnswers: SetAnswers; eyebrow: string; showNameError: boolean }) {
  const c = answers.company;
  const id = useId();
  const set = <K extends keyof CompanyInfo>(k: K, v: CompanyInfo[K]) => setAnswers((a) => ({ ...a, company: { ...a.company, [k]: v } }));
  return (
    <div className="flex flex-col gap-6">
      <StepHeader eyebrow={eyebrow} title="Företagsuppgifter" lead="Fyll i det du vet redan nu. Resten kan kompletteras under eller efter samtalet." />
      <section className="grid gap-5 rounded-lg border border-line bg-surface p-5 sm:grid-cols-2 sm:p-6">
        <div className="sm:col-span-2">
          <Field label="Företagsnamn *" htmlFor={`${id}-name`}>
            <input
              id={`${id}-name`}
              className={cn(inputClass, "text-lg font-semibold", showNameError && !c.name.trim() && "border-critical")}
              value={c.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="t.ex. Nordviks Bygg AB"
              autoComplete="off"
              aria-invalid={showNameError && !c.name.trim()}
            />
          </Field>
          {showNameError && !c.name.trim() && <p className="mt-1.5 text-sm text-critical">Ange företagets namn för att gå vidare.</p>}
        </div>
        <Field label="Kontaktperson" htmlFor={`${id}-contact`}>
          <input id={`${id}-contact`} className={inputClass} value={c.contactPerson} onChange={(e) => set("contactPerson", e.target.value)} autoComplete="off" />
        </Field>
        <Field label="Befattning" htmlFor={`${id}-title`}>
          <input id={`${id}-title`} className={inputClass} value={c.roleTitle} onChange={(e) => set("roleTitle", e.target.value)} placeholder="t.ex. Marknadschef" autoComplete="off" />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Rollkategori" hint="Används för att jämföra svar mellan olika roller i analysen.">
            <SelectChips options={ROLES} value={c.role} onChange={(v) => set("role", v)} label="Rollkategori" />
          </Field>
        </div>
        <Field label="Bransch" htmlFor={`${id}-industry`}>
          <select id={`${id}-industry`} className={inputClass} value={c.industry} onChange={(e) => set("industry", e.target.value)}>
            <option value="">Välj bransch</option>
            {INDUSTRIES.map((i) => (
              <option key={i}>{i}</option>
            ))}
          </select>
        </Field>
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
            <SelectChips options={GEOGRAPHIES} value={c.geography} onChange={(v) => set("geography", v)} label="Geografisk verksamhet" />
          </Field>
        </div>
        <Field label="Ort eller region" htmlFor={`${id}-loc`}>
          <input id={`${id}-loc`} className={inputClass} value={c.location} onChange={(e) => set("location", e.target.value)} placeholder="t.ex. Göteborg" autoComplete="off" />
        </Field>
        <Field label="Uppskattad årlig sponsringsbudget" htmlFor={`${id}-budget`}>
          <KrInput id={`${id}-budget`} ore={c.annualBudgetOre} onChange={(v) => set("annualBudgetOre", v)} placeholder="Lämna tomt om okänt" />
        </Field>
        <Field label="Datum" htmlFor={`${id}-date`}>
          <input id={`${id}-date`} type="date" className={inputClass} value={c.date} onChange={(e) => set("date", e.target.value)} />
        </Field>
        <Field label="Intervjuare" htmlFor={`${id}-interviewer`}>
          <input id={`${id}-interviewer`} className={inputClass} value={c.interviewer} onChange={(e) => set("interviewer", e.target.value)} autoComplete="name" />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Övriga uppgifter" htmlFor={`${id}-bg`}>
            <AutoTextarea id={`${id}-bg`} value={c.background} onChange={(e) => set("background", e.target.value)} placeholder="Bakgrund, hur kontakten kom till, sådant som är bra att veta…" />
          </Field>
        </div>
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Samtalsområden med huvudfrågor
// ---------------------------------------------------------------------------

export function QuestionList({ section, answers, setAnswers }: { section: GuideSection; answers: InterviewAnswers; setAnswers: SetAnswers }) {
  const visible = section.questions.filter((q) => conditionMet(answers.choices, q.showIf));
  if (visible.length === 0) {
    return <p className="rounded-lg border border-dashed border-line-strong p-5 text-ink-muted">Inga frågor här för de svar som getts hittills. Gå vidare.</p>;
  }
  return (
    <div className="flex flex-col gap-4">
      {visible.map((q, i) => (
        <QuestionCard
          key={q.id}
          question={q}
          index={i + 1}
          note={answers.notes[q.id] ?? ""}
          choices={answers.choices}
          skipped={answers.skipped.includes(q.id)}
          onNote={(v) => setAnswers((a) => ({ ...a, notes: { ...a.notes, [q.id]: v } }))}
          onItem={(itemId, v) => setAnswers((a) => ({ ...a, choices: { ...a.choices, [itemId]: v } }), { immediate: true })}
          onSkip={(skip) =>
            setAnswers((a) => ({ ...a, skipped: skip ? [...new Set([...a.skipped, q.id])] : a.skipped.filter((s) => s !== q.id) }), { immediate: true })
          }
        />
      ))}
    </div>
  );
}

export function SectionStep({ section, answers, setAnswers, eyebrow }: { section: GuideSection; answers: InterviewAnswers; setAnswers: SetAnswers; eyebrow: string }) {
  return (
    <div className="flex flex-col gap-6">
      <StepHeader eyebrow={eyebrow} title={section.title} lead={section.lead} />
      {section.id === DRIVERS_SECTION.id && (
        <p className="rounded-lg bg-forest-50 px-4 py-3 text-[15px] leading-relaxed text-forest-900">
          <span className="font-semibold">Syftet att berätta för företaget: </span>
          {SURVEY_PURPOSE}
        </p>
      )}
      <QuestionList section={section} answers={answers} setAnswers={setAnswers} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Poängsättning av motprestationer
// ---------------------------------------------------------------------------

const RATING_OPTIONS: Rating[] = [1, 2, 3, 4, 5, "na"];

function RatingRow({ offering, value, comment, onRate, onComment }: { offering: { id: string; label: string }; value: Rating | undefined; comment: string; onRate: (v: Rating | undefined) => void; onComment: (v: string) => void }) {
  const [showComment, setShowComment] = useState(comment.length > 0);
  return (
    <li className="flex flex-col gap-3 border-b border-line py-4 last:border-b-0">
      <div className="flex items-start justify-between gap-3">
        <span className="text-base leading-snug font-semibold">{offering.label}</span>
        <button
          type="button"
          onClick={() => setShowComment((s) => !s)}
          className={cn("-mt-1 inline-flex size-10 shrink-0 items-center justify-center rounded-lg hover:bg-sand-100", comment ? "text-forest-700" : "text-ink-subtle")}
          aria-label={`Kommentar till ${offering.label}`}
          aria-expanded={showComment}
        >
          <MessageSquarePlus className="size-5" aria-hidden />
        </button>
      </div>
      <div role="radiogroup" aria-label={offering.label} className="grid grid-cols-6 gap-1.5 sm:gap-2">
        {RATING_OPTIONS.map((r) => {
          const on = value === r;
          return (
            <button
              key={r}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={r === "na" ? "Ej relevant" : `${r} – ${RATING_LABELS[r]}`}
              onClick={() => onRate(on ? undefined : r)}
              className={cn(
                "flex h-14 flex-col items-center justify-center rounded-lg border font-semibold transition-colors sm:h-16",
                r === "na" ? "text-xs leading-tight" : "tabular text-xl",
                on
                  ? r === "na"
                    ? "border-ink-muted bg-ink-muted text-white"
                    : "border-forest-800 bg-forest-800 text-white"
                  : "border-line-strong bg-surface text-ink hover:border-forest-500 hover:bg-forest-50",
              )}
            >
              {r === "na" ? (
                <>
                  Ej
                  <br />
                  relevant
                </>
              ) : (
                r
              )}
            </button>
          );
        })}
      </div>
      {showComment && (
        <AutoTextarea value={comment} onChange={(e) => onComment(e.target.value)} placeholder="Varför? Citat eller kommentar…" className="min-h-0 text-[15px]" />
      )}
    </li>
  );
}

export function RatingsStep({ areaId, answers, setAnswers, eyebrow, part, parts }: { areaId: AreaId; answers: InterviewAnswers; setAnswers: SetAnswers; eyebrow: string; part: number; parts: number }) {
  const area = AREA_BY_ID.get(areaId)!;
  const scores = area.offerings.map((o) => answers.ratings[o.id]).filter((v): v is 1 | 2 | 3 | 4 | 5 => typeof v === "number");
  const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null;
  const answered = area.offerings.filter((o) => answers.ratings[o.id] !== undefined).length;
  return (
    <div className="flex flex-col gap-5">
      <StepHeader eyebrow={`${eyebrow} · Område ${part} av ${parts}`} title={area.title} />
      <div className="flex flex-wrap gap-x-4 gap-y-1 rounded-lg bg-sand-50 px-4 py-3 text-sm text-ink-muted">
        {([1, 2, 3, 4, 5] as const).map((r) => (
          <span key={r}>
            <span className="tabular font-semibold text-ink">{r}</span> {RATING_LABELS[r]}
          </span>
        ))}
        <span>
          <span className="font-semibold text-ink">Ej relevant</span> räknas inte i snittet
        </span>
      </div>
      <p className="text-sm text-ink-muted">Fråga efter spontana svar innan du visar alternativen. Tryck igen på ett valt alternativ för att ta bort det.</p>
      <ul className="rounded-lg border border-line bg-surface px-5 sm:px-6">
        {area.offerings.map((o) => (
          <RatingRow
            key={o.id}
            offering={o}
            value={answers.ratings[o.id]}
            comment={answers.ratingComments[o.id] ?? ""}
            onRate={(v) =>
              setAnswers(
                (a) => {
                  const ratings = { ...a.ratings };
                  if (v === undefined) delete ratings[o.id];
                  else ratings[o.id] = v;
                  return { ...a, ratings };
                },
                { immediate: true },
              )
            }
            onComment={(v) => setAnswers((a) => ({ ...a, ratingComments: { ...a.ratingComments, [o.id]: v } }))}
          />
        ))}
      </ul>
      <div className="flex items-center justify-between rounded-lg border border-line bg-surface px-5 py-4">
        <span className="text-sm text-ink-muted">
          Genomsnittligt kundvärde · {answered} av {area.offerings.length} besvarade
        </span>
        <span className="display-number text-2xl">
          {fmtScore(avg)} <span className="text-base font-medium text-ink-muted">/ 5</span>
        </span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Prioritering
// ---------------------------------------------------------------------------

function ratingSuffix(r: Rating | undefined): string {
  if (r === undefined) return "";
  return r === "na" ? " (ej relevant)" : ` (${r})`;
}

export function PriorityStep({ answers, setAnswers, eyebrow }: { answers: InterviewAnswers; setAnswers: SetAnswers; eyebrow: string }) {
  const id = useId();
  const total = pointsTotal(answers.areaPoints);
  const remaining = 100 - total;
  const anyPoints = Object.values(answers.areaPoints).some((v) => v !== undefined);
  const setPoints = (areaId: AreaId, v: number | undefined) =>
    setAnswers((a) => {
      const pts = { ...a.areaPoints };
      if (v === undefined) delete pts[areaId];
      else pts[areaId] = Math.max(0, Math.min(100, Math.round(v)));
      return { ...a, areaPoints: pts };
    });

  return (
    <div className="flex flex-col gap-6">
      <StepHeader eyebrow={eyebrow} title="Prioritering av kundvärde" lead="Det är lätt att ge höga poäng till allt. Här får företaget välja." />

      <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-5 sm:p-6">
        <h2 className="text-lg">De tre viktigaste motprestationerna</h2>
        <p className="-mt-2 text-sm text-ink-muted">I prioritetsordning. Siffran inom parentes är poängen företaget gav tidigare.</p>
        <div className="grid gap-3 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Field key={i} label={`${i + 1}. viktigast`} htmlFor={`${id}-top${i}`}>
              <select
                id={`${id}-top${i}`}
                className={cn(inputClass, answers.top3[i] && "border-forest-500 bg-forest-50 font-semibold")}
                value={answers.top3[i] ?? ""}
                onChange={(e) =>
                  setAnswers(
                    (a) => {
                      const top = [...a.top3] as InterviewAnswers["top3"];
                      top[i] = e.target.value || null;
                      return { ...a, top3: top };
                    },
                    { immediate: true },
                  )
                }
              >
                <option value="">Välj motprestation</option>
                {OFFERING_AREAS.map((area) => (
                  <optgroup key={area.id} label={area.title}>
                    {area.offerings.map((o) => (
                      <option key={o.id} value={o.id} disabled={answers.top3.includes(o.id) && answers.top3[i] !== o.id}>
                        {o.label}
                        {ratingSuffix(answers.ratings[o.id])}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </Field>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="text-lg">Fördela 100 poäng</h2>
          <span
            className={cn(
              "tabular rounded-full px-3 py-1 text-sm font-semibold",
              total === 100 ? "bg-forest-50 text-forest-800" : total > 100 ? "bg-[#f5e3e0] text-critical" : "bg-[#f6ecdc] text-warning",
            )}
            role="status"
          >
            {total} / 100{total === 100 ? " ✓" : total > 100 ? ` · ${total - 100} för mycket` : ` · ${remaining} kvar`}
          </span>
        </div>
        <p className="-mt-2 text-sm text-ink-muted">Hur fördelar företaget värdet mellan huvudområdena? Fördelningen räknas i analysen först när summan är exakt 100.</p>
        <ul className="flex flex-col gap-3">
          {OFFERING_AREAS.map((area, i) => {
            const v = answers.areaPoints[area.id];
            return (
              <li key={area.id} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 sm:grid-cols-[minmax(0,1fr)_auto]">
                <span className="flex items-center gap-2 text-[15px] font-medium">
                  <span className="size-3 shrink-0 rounded-sm" style={{ background: AREA_COLORS[i] }} />
                  {area.title}
                </span>
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={() => setPoints(area.id, (v ?? 0) - 5)} className="inline-flex size-12 items-center justify-center rounded-lg border border-line-strong bg-surface hover:bg-sand-50" aria-label={`Minska ${area.title} med 5`}>
                    <Minus className="size-5" aria-hidden />
                  </button>
                  <input
                    inputMode="numeric"
                    aria-label={`Poäng för ${area.title}`}
                    className="tabular h-12 w-16 rounded-lg border border-line-strong bg-surface text-center text-lg font-semibold focus:border-forest-500 focus:outline-none focus:ring-2 focus:ring-forest-100"
                    value={v ?? ""}
                    onChange={(e) => {
                      const n = parseKr(e.target.value);
                      setPoints(area.id, n === null ? undefined : n);
                    }}
                  />
                  <button type="button" onClick={() => setPoints(area.id, (v ?? 0) + 5)} className="inline-flex size-12 items-center justify-center rounded-lg border border-line-strong bg-surface hover:bg-sand-50" aria-label={`Öka ${area.title} med 5`}>
                    <Plus className="size-5" aria-hidden />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
        <PointsStack items={OFFERING_AREAS.map((a) => ({ id: a.id, title: a.title, value: answers.areaPoints[a.id] ?? null }))} />
        {anyPoints && (
          <div className="flex flex-wrap gap-2">
            {remaining > 0 && (
              <button
                type="button"
                onClick={() => {
                  // Lägg resten på det område som har flest poäng, ett vanligt sätt att avsluta fördelningen.
                  const top = [...OFFERING_AREAS].sort((a, b) => (answers.areaPoints[b.id] ?? 0) - (answers.areaPoints[a.id] ?? 0))[0];
                  setPoints(top.id, (answers.areaPoints[top.id] ?? 0) + remaining);
                }}
                className="inline-flex h-10 items-center rounded-lg border border-line-strong px-3 text-sm hover:bg-sand-50"
              >
                Lägg resterande {remaining} på största området
              </button>
            )}
            <button type="button" onClick={() => setAnswers((a) => ({ ...a, areaPoints: {} }), { immediate: true })} className="inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm text-ink-muted hover:bg-sand-100">
              <RotateCcw className="size-4" aria-hidden />
              Nollställ
            </button>
          </div>
        )}
      </section>

      <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-5 sm:p-6">
        <h2 className="text-lg">Vilka motprestationer skulle ni kunna vara utan?</h2>
        <div className="flex flex-col gap-4">
          {OFFERING_AREAS.map((area) => (
            <div key={area.id} className="flex flex-col gap-2">
              <p className="eyebrow">{area.title}</p>
              <div className="flex flex-wrap gap-2">
                {area.offerings.map((o) => {
                  const on = answers.canDoWithout.includes(o.id);
                  return (
                    <button
                      key={o.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() =>
                        setAnswers((a) => ({ ...a, canDoWithout: on ? a.canDoWithout.filter((x) => x !== o.id) : [...a.canDoWithout, o.id] }), { immediate: true })
                      }
                      className={cn(
                        "min-h-11 rounded-lg border px-3 text-left text-sm font-medium transition-colors",
                        on ? "border-ink-muted bg-ink-muted text-white line-through decoration-white/60" : "border-line-strong bg-surface hover:bg-sand-50",
                      )}
                    >
                      {o.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-5 rounded-lg border border-line bg-surface p-5 sm:p-6">
        <Field label="Finns det någon motprestation som saknas?" htmlFor={`${id}-missing`}>
          <AutoTextarea id={`${id}-missing`} value={answers.missingOfferings} onChange={(e) => setAnswers((a) => ({ ...a, missingOfferings: e.target.value }))} placeholder="Sådant företaget efterfrågar men som inte finns i listan…" />
        </Field>
        <Field label="Kommentar till prioriteringen" htmlFor={`${id}-pnotes`}>
          <AutoTextarea id={`${id}-pnotes`} value={answers.priorityNotes} onChange={(e) => setAnswers((a) => ({ ...a, priorityNotes: e.target.value }))} />
        </Field>
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Betalningsvilja
// ---------------------------------------------------------------------------

const QUICK_AMOUNTS = [5_000, 10_000, 20_000, 50_000];

function WtpRow({ service, value, onChange }: { service: (typeof WTP_SERVICES)[number]; value: WtpAnswer | undefined; onChange: (v: WtpAnswer | undefined) => void }) {
  const id = useId();
  const mode = value?.kind;
  const pill = (on: boolean) =>
    cn("h-12 rounded-lg border px-4 text-sm font-semibold transition-colors", on ? "border-forest-800 bg-forest-800 text-white" : "border-line-strong bg-surface hover:bg-sand-50");
  return (
    <li className="flex flex-col gap-3 border-b border-line py-5 last:border-b-0">
      <div>
        <p className="text-base font-semibold">{service.label}</p>
        <p className="text-sm text-ink-muted">{service.description}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <KrInput
          id={id}
          className="w-44"
          ore={value?.kind === "amount" ? value.ore : null}
          placeholder="Belopp"
          onChange={(ore) => onChange(ore === null ? undefined : ore === 0 ? { kind: "zero" } : { kind: "amount", ore })}
        />
        <button type="button" aria-pressed={mode === "zero"} onClick={() => onChange(mode === "zero" ? undefined : { kind: "zero" })} className={pill(mode === "zero")}>
          0 kr
        </button>
        <button type="button" aria-pressed={mode === "unknown"} onClick={() => onChange(mode === "unknown" ? undefined : { kind: "unknown" })} className={pill(mode === "unknown")}>
          Vet ej
        </button>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {QUICK_AMOUNTS.map((a) => {
          const on = value?.kind === "amount" && value.ore === kr(a);
          return (
            <button
              key={a}
              type="button"
              onClick={() => onChange(on ? undefined : { kind: "amount", ore: kr(a) })}
              className={cn("tabular h-10 rounded-lg border px-3 text-sm", on ? "border-forest-500 bg-forest-50 font-semibold text-forest-800" : "border-line text-ink-muted hover:bg-sand-50")}
            >
              {formatSek(kr(a))}
            </button>
          );
        })}
      </div>
    </li>
  );
}

export function WtpStep({ section, answers, setAnswers, eyebrow }: { section: GuideSection; answers: InterviewAnswers; setAnswers: SetAnswers; eyebrow: string }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-6">
      <StepHeader eyebrow={eyebrow} title={section.title} lead={section.lead} />
      <QuestionList section={section} answers={answers} setAnswers={setAnswers} />
      <section className="flex flex-col rounded-lg border border-line bg-surface p-5 sm:p-6">
        <h2 className="text-lg">Betalningsvilja i kronor</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Utgå från ett sponsringsbelopp på <strong className="text-ink">{formatSek(kr(WTP_BASE_KR))}</strong>. Hur mycket <em>extra</em> skulle företaget betala för tjänsten? Ange 0 kr om inget, eller Vet ej. Lämna tomt om frågan inte ställdes.
        </p>
        <ul className="mt-2">
          {WTP_SERVICES.map((s) => (
            <WtpRow
              key={s.id}
              service={s}
              value={answers.wtp[s.id]}
              onChange={(v) =>
                setAnswers((a) => {
                  const wtp = { ...a.wtp };
                  if (v === undefined) delete wtp[s.id];
                  else wtp[s.id] = v;
                  return { ...a, wtp };
                })
              }
            />
          ))}
        </ul>
        <div className="mt-2">
          <Field label="Kommentar till betalningsviljan" htmlFor={`${id}-wtpn`}>
            <AutoTextarea id={`${id}-wtpn`} value={answers.wtpNotes} onChange={(e) => setAnswers((a) => ({ ...a, wtpNotes: e.target.value }))} />
          </Field>
        </div>
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Scenario
// ---------------------------------------------------------------------------

export function ScenarioStep({ section, answers, setAnswers, eyebrow }: { section: GuideSection; answers: InterviewAnswers; setAnswers: SetAnswers; eyebrow: string }) {
  return (
    <div className="flex flex-col gap-6">
      <StepHeader eyebrow={eyebrow} title={section.title} lead={section.lead} />
      <div className="grid gap-3 md:grid-cols-2">
        {[SCENARIO_TEXT.a, SCENARIO_TEXT.b].map((s, i) => (
          <div key={s.title} className={cn("flex flex-col gap-2 rounded-lg border p-5", i === 1 ? "border-forest-300 bg-forest-50" : "border-line bg-surface")}>
            <p className="font-semibold">{s.title}</p>
            <p className="text-[15px] leading-relaxed text-ink-muted">{s.body}</p>
          </div>
        ))}
      </div>
      <QuestionList section={section} answers={answers} setAnswers={setAnswers} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Grafisk sammanfattning efter intervjun
// ---------------------------------------------------------------------------

export function InterviewSummary({ answers }: { answers: InterviewAnswers }) {
  const fake = { answers } as Parameters<typeof interviewAreaMeans>[0];
  const areas = interviewAreaMeans(fake);
  const rated = ALL_OFFERINGS.filter((o) => typeof answers.ratings[o.id] === "number").length;
  const na = ALL_OFFERINGS.filter((o) => answers.ratings[o.id] === "na").length;
  const topRated = ALL_OFFERINGS.filter((o) => answers.ratings[o.id] === 5).map((o) => o.label);
  const total = pointsTotal(answers.areaPoints);
  const answeredQuestions = Object.values(answers.notes).filter((n) => n.trim()).length;
  const clicked = ALL_ITEMS.filter((it) => itemAnswerText(answers.choices, it.id)).length;
  const t = (id: string) => itemAnswerText(answers.choices, id);
  const nowRows: [string, string][] = [
    ["Sponsrar i dag", t(ITEM_IDS.sponsorsToday)],
    ["Vad", t("today_what")],
    ["Varför inte", t("why_not")],
    ["Skäl", t(ITEM_IDS.reasons)],
    ["Viktigaste skälet", t(ITEM_IDS.mainReason)],
    ["Kan öka vid större mervärde", t(ITEM_IDS.increaseWilling)],
    ["Mervärde behövs inom", t(ITEM_IDS.increaseAreas)],
    ["Hur mycket", t(ITEM_IDS.increaseSize)],
  ];

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-5 sm:p-6 lg:col-span-2">
        <h2 className="text-lg">Nuläge</h2>
        <dl className="grid gap-x-8 sm:grid-cols-2">
          {nowRows
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-3 border-b border-line py-2 text-sm">
                <dt className="text-ink-muted">{k}</dt>
                <dd className="text-right font-semibold">{v}</dd>
              </div>
            ))}
        </dl>
        {nowRows.every(([, v]) => !v) && <p className="text-sm text-ink-subtle">Inget ifyllt om nuläget ännu.</p>}
      </section>

      <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-5 sm:p-6">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-lg">Kundvärde per område</h2>
          <span className="text-xs text-ink-muted">
            {rated} av {ALL_OFFERINGS.length} poängsatta{na ? ` · ${na} ej relevanta` : ""}
          </span>
        </div>
        <ul className="flex flex-col gap-3">
          {areas.map((a, i) => (
            <li key={a.id} className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span>{a.title}</span>
                <span className="tabular font-semibold">{fmtScore(a.mean)} / 5</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-sand-100">
                {a.mean !== null && <div className="h-full rounded-full" style={{ width: `${(a.mean / 5) * 100}%`, background: AREA_COLORS[i] }} />}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-5 sm:p-6">
        <h2 className="text-lg">Viktigast för företaget</h2>
        <ol className="flex flex-col gap-2">
          {answers.top3.map((id, i) => (
            <li key={i} className="flex items-center gap-3">
              <span className="tabular inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-forest-800 text-sm font-semibold text-white">{i + 1}</span>
              <span className={cn("text-[15px]", !id && "text-ink-subtle")}>{id ? OFFERING_BY_ID.get(id)?.label : "Ej valt"}</span>
            </li>
          ))}
        </ol>
        {topRated.length > 0 && (
          <div>
            <p className="eyebrow mb-1.5">Gav 5 av 5</p>
            <p className="text-sm text-ink-muted">{topRated.join(" · ")}</p>
          </div>
        )}
      </section>

      <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-5 sm:p-6">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-lg">Fördelning av 100 poäng</h2>
          <span className={cn("tabular text-sm font-semibold", total === 100 ? "text-forest-800" : "text-warning")}>{total} / 100</span>
        </div>
        <PointsStack items={OFFERING_AREAS.map((a) => ({ id: a.id, title: a.title, value: answers.areaPoints[a.id] ?? null }))} />
      </section>

      <section className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-5 sm:p-6">
        <h2 className="text-lg">Betalningsvilja utöver {formatSek(kr(WTP_BASE_KR))}</h2>
        <ul className="flex flex-col">
          {WTP_SERVICES.map((s) => {
            const w = answers.wtp[s.id];
            return (
              <li key={s.id} className="flex items-baseline justify-between gap-3 border-b border-line py-2 text-sm last:border-b-0">
                <span>{s.label}</span>
                <span className={cn("tabular shrink-0 font-semibold", !w && "font-normal text-ink-subtle")}>
                  {!w ? "–" : w.kind === "unknown" ? "Vet ej" : w.kind === "zero" ? "0 kr" : formatSek(w.ore)}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <p className="flex items-center gap-2 text-sm text-ink-muted lg:col-span-2">
        <Check className="size-4 text-forest-700" aria-hidden />
        {clicked} {clicked === 1 ? "klickat svar" : "klickade svar"} · {answeredQuestions} {answeredQuestions === 1 ? "fråga" : "frågor"} med anteckningar · {answers.skipped.length} överhoppade
        {answers.canDoWithout.length ? ` · kan vara utan ${answers.canDoWithout.length} ${answers.canDoWithout.length === 1 ? "motprestation" : "motprestationer"}` : ""}
      </p>
    </div>
  );
}
