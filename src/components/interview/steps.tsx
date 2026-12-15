"use client";

import { Check, Plus, Trash2 } from "lucide-react";
import { useEffect, useId, useState } from "react";
import {
  AGREEMENT_FORMS,
  AGREEMENT_LENGTHS,
  AMOUNT_RANGES,
  GEOGRAPHIES,
  INDUSTRIES,
  ITEM_IDS,
  REASONS,
  RETURNS,
  RETURN_BY_ID,
  ORIGINS,
  RENEW,
  ROLES,
  SATISFACTION_OPTIONS,
  OUTCOMES,
  OUTCOMES_INTRO,
  OFFERS,
  OFFERS_INTRO,
  offerItemId,
  outcomeItemId,
  SPONSOR_TYPES,
  SURVEY_PURPOSE,
  conditionMet,
  itemAnswerText,
  optionLabel,
  returnItems,
  type FollowUp,
  type GuideSection,
} from "@/domain/interview/guide";
import { activeSponsorships, returnAnswer, returnsInUse, sponsorshipAmount, totalAmount } from "@/domain/interview/sponsorships";
import { newSponsorship, type CompanyInfo, type InterviewAnswers, type Sponsorship } from "@/domain/interview/types";
import { formatSek, kr } from "@/domain/money";
import { cn } from "@/lib/cn";
import { AutoTextarea, Field, inputClass, ItemAnswer, QuestionCard } from "./fields";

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
      <QuestionList section={section} answers={answers} setAnswers={setAnswers} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Scenario
// ---------------------------------------------------------------------------

function IntroStep({ section, intro, answers, setAnswers, eyebrow }: { section: GuideSection; intro: string; answers: InterviewAnswers; setAnswers: SetAnswers; eyebrow: string }) {
  return (
    <div className="flex flex-col gap-6">
      <StepHeader eyebrow={eyebrow} title={section.title} />
      <p className="rounded-lg bg-forest-50 px-4 py-3 text-[15px] leading-relaxed text-forest-900">
        <span className="font-semibold">Läs upp: </span>
        {intro}
      </p>
      <QuestionList section={section} answers={answers} setAnswers={setAnswers} />
    </div>
  );
}

export function OutcomesStep(props: { section: GuideSection; answers: InterviewAnswers; setAnswers: SetAnswers; eyebrow: string }) {
  return <IntroStep {...props} intro={OUTCOMES_INTRO} />;
}

export function OffersStep(props: { section: GuideSection; answers: InterviewAnswers; setAnswers: SetAnswers; eyebrow: string }) {
  return <IntroStep {...props} intro={OFFERS_INTRO} />;
}

// ---------------------------------------------------------------------------
// Grafisk sammanfattning efter intervjun
// ---------------------------------------------------------------------------


// ---------------------------------------------------------------------------
// Nuläge: ett kort per sponsorskap
// ---------------------------------------------------------------------------

const field = (text: string, kind: FollowUp["kind"], options?: FollowUp["options"]): FollowUp => ({ text, kind, options });
const F = {
  type: field("Typ", "single", SPONSOR_TYPES),
  amount: field("Belopp per år", "single", AMOUNT_RANGES),
  agreement: field("Avtal", "single", AGREEMENT_FORMS),
  length: field("Hur länge", "single", AGREEMENT_LENGTHS),
  reasons: field("Varför just den?", "multi", REASONS),
  returns: field("Vad får ni tillbaka?", "multi", RETURNS),
  origin: field("Hur kom det till?", "single", ORIGINS),
  satisfaction: field("Var det värt pengarna?", "scale5", SATISFACTION_OPTIONS),
  renew: field("Tänker ni förnya?", "single", RENEW),
};

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2 px-4 py-3">
      <p className="text-[15px] leading-snug font-medium">{label}</p>
      {children}
    </div>
  );
}

function SponsorshipCard({
  s,
  index,
  onChange,
  onRemove,
}: {
  s: Sponsorship;
  index: number;
  onChange: (patch: Partial<Sponsorship>, immediate?: boolean) => void;
  onRemove: () => void;
}) {
  const id = useId();
  const [confirm, setConfirm] = useState(false);
  const [exact, setExact] = useState(s.amountOre !== null);
  const one = (v: string[]) => v[0] ?? null;
  const title = s.name.trim() || `Sponsorskap ${index}`;
  return (
    <article aria-label={`Sponsorskap ${index}`} className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg leading-snug font-semibold sm:text-xl">{title}</h3>
        {confirm ? (
          <span className="flex shrink-0 gap-1">
            <button type="button" onClick={onRemove} className="h-10 rounded-lg bg-critical px-3 text-sm font-semibold text-white">
              Ta bort
            </button>
            <button type="button" onClick={() => setConfirm(false)} className="h-10 rounded-lg px-3 text-sm font-semibold text-ink-muted hover:bg-sand-50">
              Avbryt
            </button>
          </span>
        ) : (
          <button type="button" onClick={() => setConfirm(true)} aria-label={`Ta bort ${title}`} className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-ink-muted hover:bg-sand-50">
            <Trash2 className="size-4" aria-hidden />
          </button>
        )}
      </div>
      <div className="flex flex-col divide-y divide-line rounded-lg border border-line">
        <Row label="Typ">
          <ItemAnswer item={F.type} value={s.type ? [s.type] : []} onChange={(v) => onChange({ type: one(v) }, true)} />
        </Row>
        <Row label="Namn">
          <input
            id={`${id}-name`}
            aria-label="Namn"
            className={inputClass}
            value={s.name}
            onChange={(e) => onChange({ name: e.target.value })}
            placeholder="t.ex. Frölunda HC (valfritt)"
            autoComplete="off"
          />
        </Row>
        <Row label="Belopp per år">
          <ItemAnswer item={F.amount} value={s.amountRange ? [s.amountRange] : []} onChange={(v) => onChange({ amountRange: one(v) }, true)} />
          {exact ? (
            <KrInput ore={s.amountOre} onChange={(v) => onChange({ amountOre: v })} placeholder="Exakt belopp per år" className="sm:max-w-xs" />
          ) : (
            <button type="button" onClick={() => setExact(true)} className="self-start text-sm font-semibold text-forest-700 hover:underline">
              + Ange exakt belopp
            </button>
          )}
        </Row>
        <Row label={F.origin.text}>
          <ItemAnswer item={F.origin} value={s.origin ? [s.origin] : []} onChange={(v) => onChange({ origin: one(v) }, true)} />
        </Row>
        <Row label="Avtal">
          <ItemAnswer item={F.agreement} value={s.agreement ? [s.agreement] : []} onChange={(v) => onChange({ agreement: one(v) }, true)} />
          <ItemAnswer item={F.length} value={s.length ? [s.length] : []} onChange={(v) => onChange({ length: one(v) }, true)} />
        </Row>
        <Row label={F.reasons.text}>
          <ItemAnswer item={F.reasons} value={s.reasons} onChange={(v) => onChange({ reasons: v }, true)} />
        </Row>
        <Row label={F.returns.text}>
          <ItemAnswer item={F.returns} value={s.returns} onChange={(v) => onChange({ returns: v }, true)} />
        </Row>
        <Row label={F.satisfaction.text}>
          <ItemAnswer item={F.satisfaction} value={s.satisfaction ? [String(s.satisfaction)] : []} onChange={(v) => onChange({ satisfaction: v[0] ? Number(v[0]) : null }, true)} />
        </Row>
        <Row label={F.renew.text}>
          <ItemAnswer item={F.renew} value={s.renew ? [s.renew] : []} onChange={(v) => onChange({ renew: one(v) }, true)} />
        </Row>
      </div>
    </article>
  );
}

export function TodayStep({ section, answers, setAnswers, eyebrow }: { section: GuideSection; answers: InterviewAnswers; setAnswers: SetAnswers; eyebrow: string }) {
  const sponsors = answers.choices[ITEM_IDS.sponsorsToday]?.[0] === "yes";
  const total = totalAmount(answers);
  const add = () =>
    setAnswers((a) => ({ ...a, sponsorships: [...a.sponsorships, newSponsorship(`s${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`)] }), { immediate: true });
  const patch = (sid: string, p: Partial<Sponsorship>, immediate?: boolean) =>
    setAnswers((a) => ({ ...a, sponsorships: a.sponsorships.map((x) => (x.id === sid ? { ...x, ...p } : x)) }), { immediate });

  // Första kortet läggs till direkt när de svarat Ja.
  useEffect(() => {
    if (sponsors && answers.sponsorships.length === 0) add();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sponsors]);

  return (
    <div className="flex flex-col gap-6">
      <StepHeader eyebrow={eyebrow} title={section.title} lead={section.lead} />
      <p className="rounded-lg bg-forest-50 px-4 py-3 text-[15px] leading-relaxed text-forest-900">
        <span className="font-semibold">Syftet att berätta för företaget: </span>
        {SURVEY_PURPOSE}
      </p>
      <QuestionList section={section} answers={answers} setAnswers={setAnswers} />
      {sponsors && (
        <>
          {answers.sponsorships.map((s, i) => (
            <SponsorshipCard
              key={s.id}
              s={s}
              index={i + 1}
              onChange={(p, immediate) => patch(s.id, p, immediate)}
              onRemove={() => setAnswers((a) => ({ ...a, sponsorships: a.sponsorships.filter((x) => x.id !== s.id) }), { immediate: true })}
            />
          ))}
          <button
            type="button"
            onClick={add}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-dashed border-forest-500 bg-surface px-4 font-semibold text-forest-800 hover:bg-forest-50"
          >
            <Plus className="size-4" aria-hidden />
            Lägg till sponsorskap
          </button>
          {total && (
            <p className="text-sm text-ink-muted">
              Totalt {total.exact ? "" : "cirka "}
              <strong className="tabular text-ink">{formatSek(total.ore)}</strong> per år i {answers.sponsorships.length}{" "}
              {answers.sponsorships.length === 1 ? "sponsorskap" : "sponsorskap"}
              {total.exact ? "" : " (mitten av spannen där exakt belopp saknas)"}.
            </p>
          )}
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Vad fungerar? Frågor om varje motprestation de får
// ---------------------------------------------------------------------------

export function ReturnsStep({ section, answers, setAnswers, eyebrow }: { section: GuideSection; answers: InterviewAnswers; setAnswers: SetAnswers; eyebrow: string }) {
  const used = returnsInUse(answers);
  const active = activeSponsorships(answers);
  return (
    <div className="flex flex-col gap-6">
      <StepHeader eyebrow={eyebrow} title="Vad fungerar?" lead="Några korta frågor om varje sak de får tillbaka i dag." />
      {used.length === 0 ? (
        <p className="rounded-lg border border-dashed border-line-strong p-5 text-ink-muted">
          Inget att fråga om här. Klicka i vad de får tillbaka på sponsorskapen i nuläget, eller gå vidare.
        </p>
      ) : (
        used.map((rid) => {
          const from = active.filter((s) => s.returns.includes(rid)).map((s, i) => s.name.trim() || optionLabel(SPONSOR_TYPES, s.type) || `Sponsorskap ${i + 1}`);
          return (
            <article key={rid} aria-label={RETURN_BY_ID.get(rid)?.label} className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4 sm:p-6">
              <div>
                <h3 className="text-lg leading-snug font-semibold sm:text-xl">{RETURN_BY_ID.get(rid)?.label}</h3>
                {from.length > 0 && <p className="text-sm text-ink-muted">Från {from.join(", ")}</p>}
              </div>
              <ul className="flex flex-col divide-y divide-line rounded-lg border border-line">
                {returnItems(rid).map((it) => (
                  <li key={it.id} className="flex flex-col gap-2 px-4 py-3">
                    <p className="text-[15px] leading-snug font-medium">{it.text}</p>
                    <ItemAnswer
                      item={it}
                      value={answers.choices[it.id] ?? []}
                      onChange={(v) => setAnswers((a) => ({ ...a, choices: { ...a.choices, [it.id]: v } }), { immediate: true })}
                    />
                  </li>
                ))}
              </ul>
            </article>
          );
        })
      )}
      <QuestionList section={section} answers={answers} setAnswers={setAnswers} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Grafisk sammanfattning efter intervjun
// ---------------------------------------------------------------------------

function SummaryCard({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("flex flex-col gap-3 rounded-lg border border-line bg-surface p-5 sm:p-6", className)}>
      <h2 className="text-lg">{title}</h2>
      {children}
    </section>
  );
}

export function InterviewSummary({ answers }: { answers: InterviewAnswers }) {
  const active = activeSponsorships(answers);
  const total = totalAmount(answers);
  const used = returnsInUse(answers);
  const t = (id: string) => itemAnswerText(answers.choices, id);
  const top3 = answers.choices[ITEM_IDS.top3] ?? [];
  const offerTop3 = answers.choices[ITEM_IDS.offerTop3] ?? [];
  const scoreAt = (itemId: string) => {
    const v = Number(answers.choices[itemId]?.[0]);
    return Number.isInteger(v) && v >= 1 && v <= 5 ? v : null;
  };
  const offersRated = OFFERS.filter((o) => scoreAt(offerItemId(o.id)) !== null || offerTop3.includes(o.id)).sort(
    (x, y) => (scoreAt(offerItemId(y.id)) ?? 0) - (scoreAt(offerItemId(x.id)) ?? 0),
  );
  const offerValue = (id: string) => {
    const v = Number(answers.choices[outcomeItemId(id)]?.[0]);
    return Number.isInteger(v) && v >= 1 && v <= 5 ? v : null;
  };
  const rated = OUTCOMES.filter((o) => offerValue(o.id) !== null || top3.includes(o.id)).sort((x, y) => (offerValue(y.id) ?? 0) - (offerValue(x.id) ?? 0));
  const clicked = Object.values(answers.choices).filter((v) => v.length > 0).length;
  const notes = Object.values(answers.notes).filter((n) => n.trim()).length;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <SummaryCard title="Nuläge" className="lg:col-span-2">
        {answers.choices[ITEM_IDS.sponsorsToday]?.[0] === "no" ? (
          <p className="text-[15px]">Sponsrar inget i dag{t(ITEM_IDS.whyNot) ? `: ${t(ITEM_IDS.whyNot)}` : "."}</p>
        ) : active.length === 0 ? (
          <p className="text-sm text-ink-subtle">Inga sponsorskap ifyllda.</p>
        ) : (
          <>
            <ul className="flex flex-col divide-y divide-line">
              {active.map((s, i) => {
                const amt = sponsorshipAmount(s);
                return (
                  <li key={s.id} className="flex flex-col gap-1 py-2.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-semibold">
                        {s.name.trim() || `Sponsorskap ${i + 1}`}
                        {s.type && <span className="font-normal text-ink-muted"> · {optionLabel(SPONSOR_TYPES, s.type)}</span>}
                      </span>
                      <span className="tabular shrink-0 text-sm font-semibold">
                        {s.amountOre !== null ? formatSek(s.amountOre) : s.amountRange ? optionLabel(AMOUNT_RANGES, s.amountRange) : amt ? formatSek(amt.ore) : "–"}
                      </span>
                    </div>
                    <p className="text-sm text-ink-muted">
                      {[s.returns.map((r) => optionLabel(RETURNS, r)).join(", "), s.satisfaction ? `värt pengarna ${s.satisfaction}/5` : "", s.renew ? `förnyar: ${optionLabel(RENEW, s.renew).toLowerCase()}` : ""].filter(Boolean).join(" · ") || "Inget ifyllt om vad de får"}
                    </p>
                  </li>
                );
              })}
            </ul>
            {total && (
              <p className="text-sm text-ink-muted">
                Totalt {total.exact ? "" : "cirka "}
                <strong className="tabular text-ink">{formatSek(total.ore)}</strong> per år
              </p>
            )}
          </>
        )}
      </SummaryCard>

      <SummaryCard title="Vad de får och hur värdefullt det är">
        {used.length === 0 ? (
          <p className="text-sm text-ink-subtle">Inget ifyllt.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {used.map((rid) => {
              const v = Number(returnAnswer(answers, rid, "value")[0]);
              const val = Number.isFinite(v) && v >= 1 ? v : null;
              return (
                <li key={rid} className="flex flex-col gap-1">
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span>{RETURN_BY_ID.get(rid)?.label}</span>
                    <span className="tabular font-semibold">{val === null ? "–" : `${val} / 5`}</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-sand-100">
                    {val !== null && <div className="h-full rounded-full bg-forest-700" style={{ width: `${(val / 5) * 100}%` }} />}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {t(ITEM_IDS.missing) && <p className="border-t border-line pt-3 text-sm"><span className="text-ink-muted">Saknar: </span>{t(ITEM_IDS.missing)}</p>}
      </SummaryCard>

      <SummaryCard title="Det som går att få">
        {offersRated.length === 0 ? (
          <p className="text-sm text-ink-subtle">Inget värderat.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {offersRated.map((o) => {
              const v = scoreAt(offerItemId(o.id));
              return (
                <li key={o.id} className="flex flex-col gap-1">
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="flex items-center gap-2">
                      {o.label}
                      {offerTop3.includes(o.id) && <span className="rounded-sm bg-forest-800 px-1.5 py-0.5 text-[11px] font-semibold text-white">Topp 3</span>}
                    </span>
                    <span className="tabular font-semibold">{v === null ? "–" : `${v} / 5`}</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-sand-100">
                    {v !== null && <div className="h-full rounded-full bg-forest-700" style={{ width: `${(v / 5) * 100}%` }} />}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </SummaryCard>

      <SummaryCard title="Vad de vill få ut">
        {rated.length === 0 ? (
          <p className="text-sm text-ink-subtle">Inget värderat.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {rated.map((o) => {
              const v = offerValue(o.id);
              return (
                <li key={o.id} className="flex flex-col gap-1">
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="flex items-center gap-2">
                      {o.label}
                      {top3.includes(o.id) && <span className="rounded-sm bg-forest-800 px-1.5 py-0.5 text-[11px] font-semibold text-white">Topp 3</span>}
                    </span>
                    <span className="tabular font-semibold">{v === null ? "–" : `${v} / 5`}</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-sand-100">
                    {v !== null && <div className="h-full rounded-full bg-gold" style={{ width: `${(v / 5) * 100}%` }} />}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {t(ITEM_IDS.least) && <p className="border-t border-line pt-3 text-sm"><span className="text-ink-muted">Spelar minst roll: </span>{t(ITEM_IDS.least)}</p>}
        {t(ITEM_IDS.hinders) && <p className="text-sm"><span className="text-ink-muted">Hindrar mer: </span>{t(ITEM_IDS.hinders)}</p>}
        {t(ITEM_IDS.challenges) && <p className="text-sm"><span className="text-ink-muted">Krångligt i dag: </span>{t(ITEM_IDS.challenges)}</p>}
      </SummaryCard>

      <p className="flex items-center gap-2 text-sm text-ink-muted lg:col-span-2">
        <Check className="size-4 text-forest-700" aria-hidden />
        {clicked} besvarade delfrågor · {notes} {notes === 1 ? "anteckning" : "anteckningar"} · {answers.skipped.length} överhoppade
      </p>
    </div>
  );
}
