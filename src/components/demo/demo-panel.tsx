"use client";

import { ArrowLeft, ArrowRight, ChevronDown, Compass, RotateCcw, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MAIN_COMPANY_ID, MAIN_PROJECT_ID } from "@/data/seed/catalog";
import { useDemo, useDemoHydration } from "@/data/store";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";
import { personaName } from "./persona-label";
import { tours } from "./tours";
import { WelcomeDialog } from "./welcome-dialog";

/**
 * Guide: en enda rundtur, "Från idé till invigning", som följer fotbollsprojektet genom plattformen.
 * Guiden byter roll själv i varje steg och kan spela upp händelser där de behövs.
 */
export function DemoPanel() {
  const hydrated = useDemoHydration();
  const router = useRouter();
  const [notice, setNotice] = useState<string | null>(null);
  const { dataset, persona, today, guideOpen, tourId, tourStep, setPersona, setGuideOpen, setTourId, setTourStep, reset } = useDemo();
  const store = useDemo.getState;
  /** Händelser som guiden kan spela upp i rätt steg. */
  const actions = {
    nordvik: {
      done: "Nordvik Fastigheter backar fotbollsprojektet som Main Partner och tar det över grundnivån.",
      run: () => {
        setPersona({ role: "company", companyId: MAIN_COMPANY_ID });
        return store().sponsor(MAIN_PROJECT_ID, `${MAIN_PROJECT_ID}-main`);
      },
    },
    complete: {
      done: "Projektet är byggt, invigt och har rapporterat sina resultat. Materialet finns i Nordviks bibliotek.",
      run: () => store().fastForwardToCompleted(MAIN_PROJECT_ID),
    },
  };

  if (!hydrated) return null;

  const flash = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 4000);
  };

  const tour = tours(dataset).find((t) => t.id === "pitch")!;
  const started = tourId === "pitch";
  const stepIndex = Math.min(tourStep, tour.steps.length - 1);
  const current = tour.steps[stepIndex];
  const isLast = stepIndex === tour.steps.length - 1;

  const goTo = (i: number) => {
    const step = tour.steps[i];
    setTourId("pitch");
    setTourStep(i);
    if (step.persona) setPersona(step.persona);
    router.push(step.href);
  };
  /** Guide-knappen: startar kedjan från början, eller öppnar den där man är om den redan pågår. */
  const openGuide = () => {
    if (guideOpen) return setGuideOpen(false);
    setGuideOpen(true);
    if (!started) goTo(0);
  };

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3 print:hidden">
      {guideOpen && (
        <section aria-label="Guide" className="max-h-[calc(100dvh-6rem)] w-[22rem] overflow-x-hidden overflow-y-auto rounded-lg border border-line bg-surface p-5 text-sm text-ink shadow-soft">
          <header className="mb-4 flex items-center justify-between">
            <span className="eyebrow">Från idé till invigning</span>
            <button onClick={() => setGuideOpen(false)} aria-label="Stäng guiden" className="rounded p-1 text-ink-muted hover:bg-sand-100">
              <X className="size-4" />
            </button>
          </header>

          <div className="mb-4 flex flex-col gap-3 rounded-md bg-sand-100 p-4">
            <div className="flex items-center justify-between text-xs text-ink-muted">
              <span>
                Steg {stepIndex + 1} av {tour.steps.length}
              </span>
              <span>Visas som {personaName(dataset, persona)}</span>
            </div>
            <div className="h-1 overflow-hidden rounded-full bg-sand-200">
              <div className="h-full rounded-full bg-forest-700 transition-[width]" style={{ width: `${((stepIndex + 1) / tour.steps.length) * 100}%` }} />
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-semibold">{current.title}</span>
              <span className="text-xs leading-relaxed text-ink-muted">{current.text}</span>
            </div>
            {current.action && (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  const sc = actions[current.action!.key];
                  const res = sc.run();
                  flash(res.ok ? sc.done : res.message);
                }}
              >
                {current.action.label}
              </Button>
            )}
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" disabled={stepIndex === 0} onClick={() => goTo(stepIndex - 1)}>
                <ArrowLeft /> Föregående
              </Button>
              {isLast ? (
                <Button size="sm" className="flex-1" onClick={() => setGuideOpen(false)}>
                  Klart
                </Button>
              ) : (
                <Button size="sm" className="flex-1" onClick={() => goTo(stepIndex + 1)}>
                  Nästa <ArrowRight />
                </Button>
              )}
            </div>
            {!isLast && <p className="text-xs text-ink-muted">Härnäst: {tour.steps[stepIndex + 1].title}</p>}
            {isLast && <p className="text-xs leading-relaxed text-ink-muted">Det var hela kedjan. Börja om från början nedan inför nästa visning.</p>}
          </div>

          <details className="group mb-4">
            <summary className="flex cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-ink-muted hover:text-ink">
              Alla steg
              <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
            </summary>
            <ol className="mt-1 flex flex-col gap-0.5">
              {tour.steps.map((step, i) => (
                <li key={step.title}>
                  <button
                    onClick={() => goTo(i)}
                    aria-current={i === stepIndex ? "step" : undefined}
                    className={cn("flex w-full gap-3 rounded-md p-2 text-left hover:bg-sand-100", i === stepIndex && "bg-sand-100")}
                  >
                    <span className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border border-line text-xs tabular-nums", i === stepIndex && "border-ink bg-ink text-white")}>{i + 1}</span>
                    <span className="font-medium">{step.title}</span>
                  </button>
                </li>
              ))}
            </ol>
          </details>

          <Button
            variant="secondary"
            size="sm"
            className="w-full"
            onClick={() => {
              reset();
              goTo(0);
              flash("Allt är återställt. Guiden börjar om från steg 1.");
            }}
          >
            <RotateCcw /> Börja om från början
          </Button>
          {notice && <p role="status" className="mt-3 text-xs">{notice}</p>}
          <p className="mt-3 text-xs text-ink-subtle">Datum i demon: {formatDate(today)}. Allt sparas bara i din webbläsare.</p>
        </section>
      )}
      <div className="flex items-center overflow-hidden rounded-full border border-line bg-surface text-sm font-medium text-ink shadow-soft">
        <button onClick={openGuide} className="flex items-center gap-2 px-4 py-2.5 hover:bg-sand-100" aria-expanded={guideOpen}>
          <Compass className="size-4" aria-hidden /> Guide
          {started && (
            <span className="text-xs font-normal text-ink-muted tabular-nums">
              {stepIndex + 1}/{tour.steps.length}
            </span>
          )}
        </button>
        {started && !guideOpen && !isLast && (
          <button onClick={() => goTo(stepIndex + 1)} className="flex items-center gap-1.5 border-l border-line bg-forest-800 px-4 py-2.5 text-white hover:bg-forest-900">
            Nästa <ArrowRight className="size-4" aria-hidden />
          </button>
        )}
      </div>
      <WelcomeDialog />
    </div>
  );
}
