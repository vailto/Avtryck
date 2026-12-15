"use client";

import { ArrowLeft, ArrowRight, Check, ChevronDown, FileSpreadsheet, Flag } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { Button, ButtonLink } from "@/components/ui/button";
import { INTERVIEW_STEPS, STEP_GROUPS, clampStep } from "@/domain/interview/steps";
import { cn } from "@/lib/cn";
import { exportUrl } from "./api";
import { AutoTextarea, Field } from "./fields";
import { SaveStatus } from "./save-status";
import { CompanyStep, InterviewSummary, PriorityStep, RatingsStep, ScenarioStep, SectionStep, WtpStep } from "./steps";
import { useInterviewDoc } from "./use-interview-doc";

/** Genomför en intervju steg för steg. Byggd för mobil och surfplatta. */
export function InterviewRunner({ id }: { id: string }) {
  const { doc, state, loadError, lastSavedAt, update, setAnswers, flush, resolveConflict, setMeta } = useInterviewDoc(id);
  const [menuOpen, setMenuOpen] = useState(false);
  const [nameError, setNameError] = useState(false);

  const step = doc ? clampStep(doc.step) : 0;
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step]);

  if (loadError) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="font-semibold">{loadError}</p>
        <ButtonLink href="/intervju" variant="secondary">
          Till översikten
        </ButtonLink>
      </div>
    );
  }
  if (!doc) {
    return <div className="flex min-h-dvh items-center justify-center text-ink-muted">Hämtar intervjun…</div>;
  }

  const current = INTERVIEW_STEPS[step];
  const groupIndex = STEP_GROUPS.findIndex((g) => step >= g.firstStep && step <= g.lastStep);
  const eyebrow = `Steg ${groupIndex + 1} av ${STEP_GROUPS.length}`;
  const isLast = step === INTERVIEW_STEPS.length - 1;
  const companyName = doc.answers.company.name.trim();

  const goTo = (s: number) => {
    if (step === 0 && s > 0 && !companyName) {
      setNameError(true);
      return;
    }
    setNameError(false);
    setMenuOpen(false);
    update((d) => ({ ...d, step: clampStep(s) }), { immediate: true });
  };

  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      {/* Toppen: tillbaka, företagets namn, sparstatus och progress. */}
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/95 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-4xl items-center gap-3 px-4 sm:px-6">
          <Link href="/intervju" onClick={() => void flush()} className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg hover:bg-sand-100" aria-label="Till översikten">
            <ArrowLeft className="size-5" aria-hidden />
          </Link>
          <Logo className="hidden h-6 self-center sm:inline-flex" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold sm:text-base">{companyName || "Ny intervju"}</p>
          </div>
          <SaveStatus state={state} lastSavedAt={lastSavedAt} onRetry={() => void flush()} />
        </div>
        <div className="mx-auto w-full max-w-4xl px-4 pb-3 sm:px-6">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            className="flex w-full flex-col gap-2 rounded-lg text-left"
            aria-label="Visa alla steg"
          >
            <div className="flex w-full gap-1" aria-hidden>
              {STEP_GROUPS.map((g, i) => (
                <span
                  key={g.title}
                  className={cn("h-1.5 flex-1 rounded-full", i < groupIndex ? "bg-forest-500" : i === groupIndex ? "bg-forest-800" : "bg-sand-200")}
                />
              ))}
            </div>
            <span className="flex items-center justify-between gap-2 text-xs font-medium text-ink-muted">
              <span className="truncate">
                {eyebrow} · <span className="text-ink">{current.group}</span>
                {current.kind === "ratings" ? ` (${current.part}/${current.parts})` : ""}
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 text-forest-700">
                Alla steg <ChevronDown className={cn("size-3.5 transition-transform", menuOpen && "rotate-180")} />
              </span>
            </span>
          </button>
        </div>
        {menuOpen && (
          <nav className="absolute inset-x-0 top-full border-b border-line bg-surface shadow-soft" aria-label="Intervjuns steg">
            <ol className="mx-auto grid max-h-[70dvh] w-full max-w-4xl gap-1 overflow-y-auto p-3 sm:grid-cols-2 sm:px-6">
              {STEP_GROUPS.map((g, i) => (
                <li key={g.title}>
                  <button
                    type="button"
                    onClick={() => goTo(g.firstStep)}
                    className={cn(
                      "flex min-h-12 w-full items-center gap-3 rounded-lg px-3 text-left text-[15px]",
                      i === groupIndex ? "bg-forest-50 font-semibold text-forest-800" : "hover:bg-sand-50",
                    )}
                  >
                    <span
                      className={cn(
                        "tabular inline-flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                        i < groupIndex ? "bg-forest-500 text-white" : i === groupIndex ? "bg-forest-800 text-white" : "bg-sand-100 text-ink-muted",
                      )}
                    >
                      {i < groupIndex ? <Check className="size-3.5" /> : i + 1}
                    </span>
                    {g.title}
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        )}
      </header>

      {state === "conflict" && (
        <div className="border-b border-[#e8c3bd] bg-[#f5e3e0]">
          <div className="mx-auto flex max-w-4xl flex-col gap-3 px-4 py-3 text-sm sm:flex-row sm:items-center sm:px-6">
            <p className="flex-1 text-critical">Intervjun har ändrats på en annan enhet sedan du öppnade den. Vilken version ska gälla?</p>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => resolveConflict("mine")}>
                Behåll mina ändringar
              </Button>
              <Button size="sm" variant="secondary" onClick={() => resolveConflict("server")}>
                Hämta den andra
              </Button>
            </div>
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pt-6 pb-32 sm:px-6 sm:pt-8">
        {current.kind === "company" && <CompanyStep answers={doc.answers} setAnswers={setAnswers} eyebrow={eyebrow} showNameError={nameError} />}
        {current.kind === "section" && <SectionStep key={current.section.id} section={current.section} answers={doc.answers} setAnswers={setAnswers} eyebrow={eyebrow} />}
        {current.kind === "ratings" && (
          <RatingsStep key={current.areaId} areaId={current.areaId} part={current.part} parts={current.parts} answers={doc.answers} setAnswers={setAnswers} eyebrow={eyebrow} />
        )}
        {current.kind === "priority" && <PriorityStep answers={doc.answers} setAnswers={setAnswers} eyebrow={eyebrow} />}
        {current.kind === "wtp" && <WtpStep section={current.section} answers={doc.answers} setAnswers={setAnswers} eyebrow={eyebrow} />}
        {current.kind === "scenarios" && <ScenarioStep section={current.section} answers={doc.answers} setAnswers={setAnswers} eyebrow={eyebrow} />}
        {current.kind === "summary" && (
          <div className="flex flex-col gap-6">
            <header className="flex flex-col gap-2">
              <p className="eyebrow">{eyebrow}</p>
              <h1 className="text-2xl sm:text-3xl">Sammanfattning · {companyName}</h1>
              <p className="text-base text-ink-muted">
                {[doc.answers.company.contactPerson, doc.answers.company.roleTitle, doc.answers.company.industry, doc.answers.company.date].filter(Boolean).join(" · ")}
              </p>
            </header>
            <InterviewSummary answers={doc.answers} />
            <section className="grid gap-5 rounded-lg border border-line bg-surface p-5 sm:p-6">
              <Field label="Samlad bedömning och nästa steg" htmlFor="final-notes">
                <AutoTextarea id="final-notes" value={doc.answers.finalNotes} onChange={(e) => setAnswers((a) => ({ ...a, finalNotes: e.target.value }))} />
              </Field>
              <Field label="Interna anteckningar" htmlFor="internal-notes" hint="Syns bara internt och sparas när du lämnar fältet.">
                <InternalNotes value={doc.internalNotes} onSave={(v) => void setMeta({ internalNotes: v })} />
              </Field>
              <button
                type="button"
                aria-pressed={doc.followUp}
                onClick={() => void setMeta({ followUp: !doc.followUp })}
                className={cn(
                  "inline-flex min-h-12 items-center gap-2 self-start rounded-lg border px-4 text-sm font-semibold",
                  doc.followUp ? "border-gold bg-[#f8f1dd] text-[#6d5414]" : "border-line-strong bg-surface hover:bg-sand-50",
                )}
              >
                <Flag className="size-4" aria-hidden />
                {doc.followUp ? "Markerad för uppföljning" : "Markera för uppföljning"}
              </button>
            </section>
            <div className="flex flex-wrap gap-2">
              <a href={exportUrl(doc.id)} className="inline-flex h-12 items-center gap-2 rounded-lg border border-line-strong bg-surface px-4 text-sm font-semibold hover:bg-sand-50">
                <FileSpreadsheet className="size-4" aria-hidden />
                Exportera intervjun till Excel
              </a>
            </div>
          </div>
        )}
      </main>

      {/* Navigering längst ner, inom räckhåll för tummen. */}
      <footer className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto flex w-full max-w-4xl items-center gap-3 px-4 py-3 sm:px-6">
          <Button variant="secondary" size="lg" className="h-14 flex-1 sm:flex-none" disabled={step === 0} onClick={() => goTo(step - 1)}>
            <ArrowLeft aria-hidden />
            Föregående
          </Button>
          <span className="hidden flex-1 sm:block" />
          {!isLast ? (
            <Button size="lg" className="h-14 flex-[2] sm:flex-none" onClick={() => goTo(step + 1)}>
              Nästa
              <ArrowRight aria-hidden />
            </Button>
          ) : doc.status === "completed" ? (
            <ButtonLink href="/intervju" size="lg" className="h-14 flex-[2] sm:flex-none" onClick={() => void flush()}>
              <Check aria-hidden />
              Till översikten
            </ButtonLink>
          ) : (
            <Button size="lg" className="h-14 flex-[2] sm:flex-none" onClick={() => update((d) => ({ ...d, status: "completed" }), { immediate: true })}>
              <Check aria-hidden />
              Markera som genomförd
            </Button>
          )}
        </div>
      </footer>
    </div>
  );
}

function InternalNotes({ value, onSave }: { value: string; onSave: (v: string) => void }) {
  const [text, setText] = useState(value);
  const [dirty, setDirty] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <AutoTextarea
        id="internal-notes"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setDirty(true);
        }}
        onBlur={() => {
          if (dirty) {
            onSave(text);
            setDirty(false);
          }
        }}
      />
    </div>
  );
}

