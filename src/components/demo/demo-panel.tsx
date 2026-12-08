"use client";

import { ArrowLeft, ArrowRight, ChevronDown, Compass, RotateCcw, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { exampleApplication } from "@/data/application";
import { MAIN_COMPANY_ID, MAIN_PROJECT_ID } from "@/data/seed/catalog";
import { useDemo, useDemoHydration, type Persona } from "@/data/store";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";
import { personaName } from "./persona-label";
import { tours } from "./tours";
import { WelcomeDialog } from "./welcome-dialog";

/**
 * Guide: rundtur för vald roll, rollbyte och händelser som spelar upp tiden.
 * Diskret så att plattformen känns som den riktiga tjänsten.
 */
export function DemoPanel() {
  const hydrated = useDemoHydration();
  const pathname = usePathname();
  const router = useRouter();
  const [notice, setNotice] = useState<string | null>(null);
  const { dataset, persona, today, guideOpen, tourId, tourStep, setPersona, setGuideOpen, setWelcomed, setTourId, setTourStep, reset } = useDemo();
  const store = useDemo.getState;
  const scenarios = [
    {
      label: "Nordvik backar som Main Partner",
      done: "Nordvik Fastigheter backar fotbollsprojektet som Main Partner och tar det över grundnivån.",
      run: () => {
        setPersona({ role: "company", companyId: MAIN_COMPANY_ID });
        return store().sponsor(MAIN_PROJECT_ID, `${MAIN_PROJECT_ID}-main`);
      },
    },
    {
      label: "Fler företag ansluter",
      done: "Fler företag har anslutit och projektet har nått nivån Belysning.",
      run: () => store().fillToGoal(MAIN_PROJECT_ID, 1.1),
    },
    {
      label: "Kvarnbacken lägger till en nivå",
      done: "Nivån Läktare syns nu på projektsidan och sponsorerna har fått en uppdatering.",
      run: () => store().addStretchGoal(MAIN_PROJECT_ID, "Läktare", "En läktare med 150 sittplatser längs ena långsidan.", 1_650_000),
    },
    {
      label: "Snabbspola till färdigställt",
      done: "Projektet är byggt, invigt och har rapporterat sina resultat. Materialet finns i Nordviks bibliotek.",
      run: () => store().fastForwardToCompleted(MAIN_PROJECT_ID),
    },
  ];
  const moreScenarios = [
    {
      label: "Kvarnbacken skickar in en ansökan",
      done: "En ny ansökan väntar på granskning. Byt till Administratör för att granska den.",
      run: () => {
        setPersona({ role: "initiator", organizationId: "o-kvarnbacken" });
        const res = store().submitApplication(exampleApplication);
        return res.ok ? res : { ok: false as const, message: res.message };
      },
    },
    {
      label: "Underfinansiering: Råslätt stängs",
      done: "Insamlingen för Grönare skolgård på Råslätt stängdes under målet. Utfästelserna har hävts.",
      run: () => store().expireCampaign("p-skolgard-raslatt"),
    },
  ];

  if (!hydrated) return null;

  const personas: Persona[] = [
    { role: "visitor" },
    { role: "company", companyId: MAIN_COMPANY_ID },
    { role: "initiator", organizationId: "o-kvarnbacken" },
    { role: "admin" },
  ];
  const otherCompanies = dataset.companies.filter((c) => c.id !== MAIN_COMPANY_ID);

  const flash = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 4000);
  };

  const allTours = tours(dataset);
  const tour = allTours.find((t) => t.id === tourId) ?? allTours.find((t) => t.id === persona.role);
  /** Kedjade rundturer byter roll själva och har en egen stegräknare. */
  const chained = tour?.id === "pitch" || tour?.id === "investor";
  const stepIndex = tour ? (chained ? Math.min(tourStep, tour.steps.length - 1) : tour.steps.findIndex((s) => pathname === s.href.split("#")[0])) : -1;
  const current = tour && stepIndex >= 0 ? tour.steps[stepIndex] : undefined;
  const isLast = !!tour && stepIndex === tour.steps.length - 1;
  const actions = { nordvik: scenarios[0], complete: scenarios[3] };
  const toggle = () => setGuideOpen(!guideOpen);

  const goTo = (i: number) => {
    if (!tour) return;
    const step = tour.steps[i];
    setTourStep(i);
    if (step.persona) setPersona(step.persona);
    router.push(step.href);
  };
  const startTour = (id: string) => {
    const t = allTours.find((x) => x.id === id)!;
    setTourId(t.id);
    setPersona(t.steps[0].persona ?? t.persona);
    router.push(t.steps[0].href);
  };

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3 print:hidden">
      {guideOpen && (
        <section aria-label="Guide" className="max-h-[calc(100dvh-6rem)] w-[22rem] overflow-x-hidden overflow-y-auto rounded-lg border border-line bg-surface p-5 text-sm text-ink shadow-soft">
          <header className="mb-4 flex items-center justify-between">
            <span className="eyebrow">Guide</span>
            <button onClick={() => setGuideOpen(false)} aria-label="Stäng guiden" className="rounded p-1 text-ink-muted hover:bg-sand-100">
              <X className="size-4" />
            </button>
          </header>

          <label className="mb-5 flex flex-col gap-1.5">
            <span className="text-xs text-ink-muted">Rundtur</span>
            <select
              className="rounded-md border border-line bg-surface px-2.5 py-2"
              value={chained ? `tour:${tour!.id}` : JSON.stringify(persona)}
              onChange={(e) => {
                if (e.target.value.startsWith("tour:")) return startTour(e.target.value.slice(5));
                setTourId(null);
                setPersona(JSON.parse(e.target.value) as Persona);
              }}
            >
              <option value="tour:pitch">Från idé till invigning (hela kedjan)</option>
              <option value="tour:investor">Investerare</option>
              <optgroup label="Utforska som">
                {personas.map((p) => (
                  <option key={JSON.stringify(p)} value={JSON.stringify(p)}>
                    {personaName(dataset, p)}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Andra företag">
                {otherCompanies.map((c) => {
                  const p: Persona = { role: "company", companyId: c.id };
                  return (
                    <option key={c.id} value={JSON.stringify(p)}>
                      {c.name}
                    </option>
                  );
                })}
              </optgroup>
            </select>
          </label>

          {chained && current && (
            <div className="mb-5 flex flex-col gap-3 rounded-md bg-sand-100 p-4">
              <div className="flex items-center justify-between text-xs text-ink-muted">
                <span>
                  Steg {stepIndex + 1} av {tour!.steps.length}
                </span>
                <span>Visas som {personaName(dataset, persona)}</span>
              </div>
              <div className="h-1 overflow-hidden rounded-full bg-sand-200">
                <div className="h-full rounded-full bg-forest-700 transition-[width]" style={{ width: `${((stepIndex + 1) / tour!.steps.length) * 100}%` }} />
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
              {!isLast && <p className="text-xs text-ink-muted">Härnäst: {tour!.steps[stepIndex + 1].title}</p>}
              {isLast && (
                <p className="text-xs leading-relaxed text-ink-muted">
                  Det var hela kedjan. Vill du visa den igen öppnar du Spela upp händelser nedan och väljer Börja om från början.
                </p>
              )}
            </div>
          )}

          {tour && !chained && (
            <ol className="mb-5 flex flex-col gap-1">
              {tour.steps.map((step, i) => {
                const here = i === stepIndex;
                return (
                  <li key={step.title}>
                    <Link
                      href={step.href}
                      onClick={() => {
                        setTourStep(i);
                        if (step.persona) setPersona(step.persona);
                      }}
                      aria-current={here ? "step" : undefined}
                      className={cn("flex gap-3 rounded-md p-2 hover:bg-sand-100", here && "bg-sand-100")}
                    >
                      <span className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border border-line text-xs tabular-nums", here && "border-ink bg-ink text-white")}>{i + 1}</span>
                      <span className="flex flex-col gap-0.5">
                        <span className="font-medium">{step.title}</span>
                        {!chained && <span className="text-xs leading-relaxed text-ink-muted">{step.text}</span>}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          )}
          {tour && chained && (
            <details className="group mb-5">
              <summary className="flex cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-ink-muted hover:text-ink">
                Alla steg
                <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
              </summary>
            <ol className="mb-5 flex flex-col gap-1">
              {tour.steps.map((step, i) => {
                const here = i === stepIndex;
                return (
                  <li key={step.title}>
                    <Link
                      href={step.href}
                      onClick={() => {
                        setTourStep(i);
                        if (step.persona) setPersona(step.persona);
                      }}
                      aria-current={here ? "step" : undefined}
                      className={cn("flex gap-3 rounded-md p-2 hover:bg-sand-100", here && "bg-sand-100")}
                    >
                      <span className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border border-line text-xs tabular-nums", here && "border-ink bg-ink text-white")}>{i + 1}</span>
                      <span className="flex flex-col gap-0.5">
                        <span className="font-medium">{step.title}</span>
                        {!chained && <span className="text-xs leading-relaxed text-ink-muted">{step.text}</span>}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
            </details>
          )}

          <details className="group rounded-md border border-line">
            <summary className="flex cursor-pointer items-center justify-between px-3 py-2 text-ink-muted hover:text-ink">
              Spela upp händelser
              <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
            </summary>
            <div className="flex flex-col gap-4 border-t border-line p-3">
              <p className="text-xs leading-relaxed text-ink-muted">Låt tiden gå och se hur plattformen reagerar. Händelserna sparas bara i din webbläsare.</p>
              {[
                { title: "Fotbollsprojektet", list: scenarios },
                { title: "Fler händelser", list: moreScenarios },
              ].map((group) => (
                <div key={group.title} className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-ink-muted">{group.title}</span>
                  {group.list.map((sc) => (
                    <button
                      key={sc.label}
                      className="rounded-md border border-line px-2.5 py-2 text-left hover:bg-sand-100"
                      onClick={() => {
                        const res = sc.run();
                        flash(res.ok ? sc.done : res.message);
                      }}
                    >
                      {sc.label}
                    </button>
                  ))}
                </div>
              ))}
              <p className="text-xs text-ink-muted">Datum i demon: {formatDate(today)}</p>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  reset();
                  flash("Allt är återställt till ursprungsläget.");
                }}
              >
                <RotateCcw /> Börja om från början
              </Button>
            </div>
          </details>
          {notice && <p role="status" className="mt-3 text-xs">{notice}</p>}
          <button onClick={() => setWelcomed(false)} className="mt-4 text-xs text-ink-muted underline hover:text-ink">
            Visa välkomstvyn igen
          </button>
        </section>
      )}
      <div className="flex items-center overflow-hidden rounded-full border border-line bg-surface text-sm font-medium text-ink shadow-soft">
        <button onClick={toggle} className="flex items-center gap-2 px-4 py-2.5 hover:bg-sand-100" aria-expanded={guideOpen}>
          <Compass className="size-4" aria-hidden /> Guide
          {chained && stepIndex >= 0 && (
            <span className="text-xs font-normal text-ink-muted tabular-nums">
              {stepIndex + 1}/{tour!.steps.length}
            </span>
          )}
        </button>
        {chained && !guideOpen && !isLast && (
          <button onClick={() => goTo(stepIndex + 1)} className="flex items-center gap-1.5 border-l border-line bg-forest-800 px-4 py-2.5 text-white hover:bg-forest-900">
            Nästa <ArrowRight className="size-4" aria-hidden />
          </button>
        )}
      </div>
      <WelcomeDialog />
    </div>
  );
}
