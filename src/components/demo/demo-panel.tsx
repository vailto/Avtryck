"use client";

import { ArrowLeft, ArrowRight, ChevronDown, Compass, MessageCircle, RotateCcw, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { brand } from "@/brand/brand";
import { Button } from "@/components/ui/button";
import { nordvikDeal } from "@/data/selectors";
import { tourStageOf, useDemo, useDemoHydration } from "@/data/store";
import { formatSek } from "@/domain/money";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";
import { personaName } from "./persona-label";
import { tours, type TourStep } from "./tours";
import { WelcomeDialog } from "./welcome-dialog";

/**
 * Guide: en enda rundtur, "Från idé till invigning", som följer fotbollsprojektet genom plattformen.
 * Varje steg har en huvudknapp. Guiden byter roll själv och ställer huvudprojektet i det läge steget kräver,
 * även när man hoppar direkt till ett steg eller går bakåt.
 */
export function DemoPanel() {
  const hydrated = useDemoHydration();
  const router = useRouter();
  const pathname = usePathname();
  const [notice, setNotice] = useState<string | null>(null);
  /** Steget vars händelse just spelades upp; då visas vad som ändrades. */
  const [justRan, setJustRan] = useState<number | null>(null);
  /** Efter Nordviks bidrag väntar Nästa en stund, så att besökaren hinner se stapeln fyllas. */
  const [holding, setHolding] = useState(false);
  const { dataset, persona, today, guideOpen, tourId, tourStep, setPersona, setGuideOpen, setTourId, setTourStep, ensureTourStage, reset } = useDemo();

  const tour = tours(dataset).find((t) => t.id === "pitch")!;
  const started = tourId === "pitch";
  const stepIndex = Math.min(tourStep, tour.steps.length - 1);
  const current = tour.steps[stepIndex];
  const isLast = stepIndex === tour.steps.length - 1;
  const stage = tourStageOf(dataset);
  const actionDone = (step: TourStep) => !step.action || (step.action.key === "nordvik" ? stage !== "start" : stage === "completed");
  const pending = current.action && !actionDone(current);

  useSpotlight(started && guideOpen ? (pending ? current.target : (current.targetDone ?? current.target)) : undefined, pathname, stepIndex, stage);

  if (!hydrated) return null;

  const flash = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 6000);
  };

  const goTo = (i: number) => {
    const step = tour.steps[i];
    setJustRan(null);
    setNotice(null);
    setTourId("pitch");
    setTourStep(i);
    if (step.stage) {
      const res = ensureTourStage(step.stage);
      if (!res.ok) flash(res.message);
      else if (res.changed === "backed" && i > stepIndex) flash("Guiden lät Nordvik backa projektet, så att det här steget visar rätt läge.");
      else if (res.changed === "completed" && i > stepIndex) flash("Guiden spolade fram till invigningen, så att det här steget visar rätt läge.");
    }
    if (step.persona) setPersona(step.persona);
    router.push(step.href);
  };

  const runAction = () => {
    if (!current.action) return;
    const res = ensureTourStage(current.action.key === "nordvik" ? "backed" : "completed");
    if (!res.ok) return flash(res.message);
    setJustRan(stepIndex);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setHolding(true);
      window.setTimeout(() => setHolding(false), 2600);
    }
  };

  /** Guide-knappen: startar kedjan från början, eller öppnar den där man är om den redan pågår. */
  const openGuide = () => {
    if (guideOpen) return setGuideOpen(false);
    setGuideOpen(true);
    if (!started) goTo(0);
  };

  const restart = () => {
    reset();
    goTo(0);
    setGuideOpen(true);
  };

  const primary = pending
    ? { label: current.action!.label, onClick: runAction }
    : isLast
      ? null
      : { label: "Nästa", onClick: () => goTo(stepIndex + 1) };

  return (
    <div className="fixed right-4 bottom-4 left-4 z-50 flex flex-col items-end gap-3 sm:left-auto print:hidden">
      {guideOpen && (
        <section
          aria-label="Guide"
          className="max-h-[46dvh] w-full overflow-x-hidden overflow-y-auto rounded-lg border border-line bg-surface p-5 text-sm text-ink shadow-soft sm:max-h-[50dvh] sm:w-[23rem]"
        >
          <header className="mb-3 flex items-center justify-between">
            <span className="eyebrow">Från idé till invigning</span>
            <button onClick={() => setGuideOpen(false)} aria-label="Stäng guiden" className="rounded p-1 text-ink-muted hover:bg-sand-100">
              <X className="size-4" />
            </button>
          </header>

          <div className="mb-3 flex flex-col gap-3 rounded-md bg-sand-100 p-4">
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

            {isLast ? (
              <Invitation onRestart={restart} />
            ) : (
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" disabled={stepIndex === 0} onClick={() => goTo(stepIndex - 1)}>
                  <ArrowLeft /> Föregående
                </Button>
                {primary && (
                  <Button size="sm" className="h-auto min-h-8 min-w-0 flex-1 py-1.5 whitespace-normal" disabled={holding} onClick={primary.onClick}>
                    {primary.label} {!pending && <ArrowRight />}
                  </Button>
                )}
              </div>
            )}
            {isLast && (
              <Button size="sm" variant="ghost" className="self-start" onClick={() => goTo(stepIndex - 1)}>
                <ArrowLeft /> Föregående
              </Button>
            )}
            {justRan === stepIndex && current.action?.key === "nordvik" && <NordvikChange />}
            {justRan === stepIndex && current.action?.key === "complete" && (
              <Changed>Planen är byggd och invigd, och föreningen har rapporterat resultaten. Nordviks material är klart i biblioteket.</Changed>
            )}

            {!isLast && !pending && <p className="hidden text-xs text-ink-muted sm:block">Härnäst: {tour.steps[stepIndex + 1].title}</p>}
          </div>

          <details className="group">
            <summary className="flex cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-ink-muted hover:text-ink">
              Alla steg och börja om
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
                    <span
                      className={cn(
                        "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border border-line text-xs tabular-nums",
                        i === stepIndex && "border-ink bg-ink text-white",
                      )}
                    >
                      {i + 1}
                    </span>
                    <span className="font-medium">{step.title}</span>
                  </button>
                </li>
              ))}
            </ol>
            <Button variant="secondary" size="sm" className="mt-3 w-full" onClick={restart}>
              <RotateCcw /> Börja om från början
            </Button>
            <p className="mt-3 text-xs text-ink-subtle">Datum i demon: {formatDate(today)}. Allt sparas bara i din webbläsare.</p>
          </details>

          {notice && (
            <p role="status" className="mt-3 text-xs">
              {notice}
            </p>
          )}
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
        {started && !guideOpen && primary && (
          <button
            onClick={primary.onClick}
            className="flex items-center gap-1.5 border-l border-line bg-forest-800 px-4 py-2.5 text-white hover:bg-forest-900"
          >
            {primary.label} {!pending && <ArrowRight className="size-4" aria-hidden />}
          </button>
        )}
      </div>
      <WelcomeDialog />
    </div>
  );
}

function Changed({ children }: { children: React.ReactNode }) {
  return (
    <div role="status" className="flex flex-col gap-1 rounded-md border border-forest-100 bg-surface p-3 text-xs leading-relaxed">
      <span className="font-semibold text-forest-800">Det här ändrades</span>
      {children}
    </div>
  );
}

/** Kort sammanfattning i guiden av vad Nordviks bidrag gjorde. Hela affären visas på projektsidan. */
function NordvikChange() {
  const { dataset, today } = useDemo();
  const deal = nordvikDeal(dataset, today);
  if (!deal) return null;
  return (
    <Changed>
      <span>
        Insamlat gick från <span className="tabular font-medium">{formatSek(deal.beforeOre)}</span> till{" "}
        <span className="tabular font-medium">{formatSek(deal.afterOre)}</span>. Grundnivån är passerad, så planen blir av.
      </span>
      <span>Om insamlingen stänger här blir Avtrycks projektavgift {formatSek(deal.feeIfClosedOre)}.</span>
      <span className="text-ink-muted">Hela affären finns under bilden på projektsidan.</span>
    </Changed>
  );
}

/** Slutet på rundturen: en inbjudan att vara med och bygga Avtryck. */
function Invitation({ onRestart }: { onRestart: () => void }) {
  const { href, label } = brand.contact;
  return (
    <div className="flex flex-col gap-3 rounded-md bg-forest-900 p-4 text-white">
      <p className="text-sm leading-relaxed">
        Vill du vara med och bygga Avtryck? Jag söker dig som vill investera, vara med och utveckla plattformen eller ta en aktiv roll i att få med de
        första föreningarna och företagen.
      </p>
      <a
        href={href}
        className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg bg-leaf px-3 py-1.5 text-center text-sm font-semibold text-white hover:bg-leaf-600"
      >
        <MessageCircle className="size-4 shrink-0" aria-hidden /> {label}
      </a>
      {brand.contact.placeholder && <span className="text-xs text-white/60">Platshållare: kontaktuppgiften är inte ifylld än.</span>}
      <button onClick={onRestart} className="self-start text-xs text-white/80 underline hover:text-white">
        Se guiden igen
      </button>
    </div>
  );
}

/**
 * Pekar ut en del av sidan: skrollar dit och ger den en tydlig ram. Väntar in sidbytet och letar några gånger,
 * eftersom sidan ritas om efter att demodatan laddats.
 */
function useSpotlight(target: string | undefined, pathname: string, step: number, stage: string) {
  useEffect(() => {
    if (!target) return;
    let el: Element | null = null;
    let tries = 0;
    const timer = window.setInterval(() => {
      el = document.querySelector(`[data-tour="${target}"]`);
      if (el || ++tries > 20) {
        window.clearInterval(timer);
        if (!el) return;
        el.classList.add("tour-spotlight");
        // Överst på sidan, så att guidepanelen nere till höger inte skymmer det som pekas ut.
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 150);
    return () => {
      window.clearInterval(timer);
      document.querySelectorAll(".tour-spotlight").forEach((n) => n.classList.remove("tour-spotlight"));
    };
  }, [target, pathname, step, stage]);
}
