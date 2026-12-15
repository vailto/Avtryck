"use client";

import { ArrowLeft, ArrowRight, Check, Send } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { INDUSTRIES, ROLES } from "@/domain/interview/guide";
import { INTERVIEW_STEPS, activeSteps, clampStep, neighbourStep } from "@/domain/interview/steps";
import { FORM_INTRO } from "@/domain/interview/template";
import type { CompanyInfo } from "@/domain/interview/types";
import { cn } from "@/lib/cn";
import { formApi } from "./api";
import { Field, inputClass } from "./fields";
import { useInterviewDoc } from "./use-interview-doc";
import { ViewStep } from "./views";

/**
 * Intervjun som formulär, för den som fyller i själv via en länk.
 * Samma frågor och samma sparning som intervjun, men med egna texter och utan stöd till intervjuaren.
 */
export function FormRunner({ token }: { token: string }) {
  const { doc, state, loadError, update, setAnswers, flush } = useInterviewDoc(token, formApi);
  const [nameError, setNameError] = useState(false);
  const [sending, setSending] = useState(false);
  const step = doc ? clampStep(doc.step) : 0;
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step]);

  if (loadError) {
    return (
      <Shell>
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <h1 className="text-2xl">Länken fungerar inte</h1>
          <p className="max-w-md text-ink-muted">Kontrollera att hela länken kom med, eller be den som skickade den om en ny.</p>
        </div>
      </Shell>
    );
  }
  if (!doc) return <div className="flex min-h-dvh items-center justify-center text-ink-muted">Hämtar formuläret…</div>;

  if (doc.status === "completed") {
    return (
      <Shell>
        <div className="flex flex-col items-center gap-4 py-16 text-center">
          <span className="inline-flex size-14 items-center justify-center rounded-full bg-forest-800 text-white">
            <Check className="size-7" aria-hidden />
          </span>
          <h1 className="text-3xl">Tack för dina svar!</h1>
          <p className="max-w-md text-lg text-ink-muted">Svaren är inskickade. De hjälper oss att bygga något som verkligen är till nytta för företag som ert.</p>
        </div>
      </Shell>
    );
  }

  const active = activeSteps(doc.answers);
  const current = INTERVIEW_STEPS[step];
  const position = Math.max(0, active.indexOf(step));
  const isLast = current.kind === "summary";
  const companyName = doc.answers.company.name.trim();

  const goTo = (s: number) => {
    if (step === 0 && s > 0 && !companyName) {
      setNameError(true);
      return;
    }
    setNameError(false);
    update((d) => ({ ...d, step: clampStep(s) }), { immediate: true });
  };

  const submit = async () => {
    setSending(true);
    update((d) => ({ ...d, status: "completed" }), { immediate: true });
    await flush();
    setSending(false);
  };

  return (
    <Shell progress={(position + 1) / active.length} saving={state === "saving" || state === "dirty"} offline={state === "offline" || state === "error"}>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-6 pb-32 sm:px-6 sm:pt-10">
        {current.kind === "company" && <FormStart company={doc.answers.company} setCompany={(k, v) => setAnswers((a) => ({ ...a, company: { ...a.company, [k]: v } }))} nameError={nameError} />}
        {current.kind === "view" && <ViewStep key={current.view.id} view={current.view} answers={doc.answers} setAnswers={setAnswers} mode="form" />}
        {current.kind === "summary" && (
          <div className="flex flex-col gap-4 py-6">
            <h1 className="text-3xl">Klart att skicka in</h1>
            <p className="max-w-xl text-lg text-ink-muted">Tack för att du tog dig tid. Du kan gå tillbaka och ändra dina svar innan du skickar in dem.</p>
          </div>
        )}
      </main>
      <footer className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto flex w-full max-w-3xl items-center gap-3 px-4 py-3 sm:px-6">
          <Button variant="secondary" size="lg" className={cn("h-14 flex-1 sm:flex-none", step === 0 && "invisible")} disabled={step === 0} onClick={() => goTo(neighbourStep(doc.answers, step, -1))}>
            <ArrowLeft aria-hidden />
            Tillbaka
          </Button>
          <span className="hidden flex-1 sm:block" />
          {isLast ? (
            <Button size="lg" className="h-14 flex-[2] sm:flex-none" disabled={sending} onClick={() => void submit()}>
              <Send aria-hidden />
              {sending ? "Skickar…" : "Skicka in svaren"}
            </Button>
          ) : (
            <Button size="lg" className="h-14 flex-[2] sm:flex-none" onClick={() => goTo(neighbourStep(doc.answers, step, 1))}>
              {step === 0 ? "Börja" : "Nästa"}
              <ArrowRight aria-hidden />
            </Button>
          )}
        </div>
      </footer>
    </Shell>
  );
}

function Shell({ children, progress, saving, offline }: { children: React.ReactNode; progress?: number; saving?: boolean; offline?: boolean }) {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/95 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-3xl items-center justify-between gap-3 px-4 sm:px-6">
          <Logo className="inline-flex h-6 self-center" />
          {progress !== undefined && (
            <span className={cn("text-xs", offline ? "text-critical" : "text-ink-muted")} aria-live="polite">
              {offline ? "Ingen anslutning, försöker igen…" : saving ? "Sparar…" : "Sparat"}
            </span>
          )}
        </div>
        {progress !== undefined && (
          <div className="h-1 w-full bg-sand-200" aria-hidden>
            <div className="h-full bg-forest-700 transition-[width]" style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
        )}
      </header>
      {children}
    </div>
  );
}

function FormStart({ company, setCompany, nameError }: { company: CompanyInfo; setCompany: <K extends keyof CompanyInfo>(k: K, v: CompanyInfo[K]) => void; nameError: boolean }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl text-balance sm:text-4xl">{FORM_INTRO.title}</h1>
        {FORM_INTRO.text.map((t) => (
          <p key={t} className="max-w-2xl text-lg leading-relaxed text-ink-muted">
            {t}
          </p>
        ))}
      </header>
      <section className="grid gap-5 rounded-lg border border-line bg-surface p-5 sm:grid-cols-2 sm:p-6">
        <div className="sm:col-span-2">
          <Field label="Företagets namn *" htmlFor={`${id}-name`}>
            <input
              id={`${id}-name`}
              className={cn(inputClass, nameError && !company.name.trim() && "border-critical")}
              value={company.name}
              onChange={(e) => setCompany("name", e.target.value)}
              autoComplete="organization"
              aria-invalid={nameError && !company.name.trim()}
            />
          </Field>
          {nameError && !company.name.trim() && <p className="mt-1.5 text-sm text-critical">Skriv företagets namn för att börja.</p>}
        </div>
        <Field label="Ditt namn" htmlFor={`${id}-contact`}>
          <input id={`${id}-contact`} className={inputClass} value={company.contactPerson} onChange={(e) => setCompany("contactPerson", e.target.value)} autoComplete="name" />
        </Field>
        <Field label="Din roll" htmlFor={`${id}-title`}>
          <input id={`${id}-title`} className={inputClass} value={company.roleTitle} onChange={(e) => setCompany("roleTitle", e.target.value)} placeholder="t.ex. Marknadschef" autoComplete="organization-title" />
        </Field>
        <Field label="Vilken av de här passar bäst?" htmlFor={`${id}-role`}>
          <select id={`${id}-role`} className={inputClass} value={company.role} onChange={(e) => setCompany("role", e.target.value)}>
            <option value="">Välj</option>
            {ROLES.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </Field>
        <Field label="Bransch" htmlFor={`${id}-industry`}>
          <select id={`${id}-industry`} className={inputClass} value={company.industry} onChange={(e) => setCompany("industry", e.target.value)}>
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
            value={company.employees ?? ""}
            onChange={(e) => {
              const digits = e.target.value.replace(/[^\d]/g, "");
              setCompany("employees", digits ? Number(digits) : null);
            }}
            autoComplete="off"
          />
        </Field>
        <Field label="Ort" htmlFor={`${id}-loc`}>
          <input id={`${id}-loc`} className={inputClass} value={company.location} onChange={(e) => setCompany("location", e.target.value)} autoComplete="address-level2" />
        </Field>
      </section>
    </div>
  );
}
