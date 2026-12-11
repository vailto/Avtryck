"use client";

import { ArrowLeft, ArrowRight, ListOrdered, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useDemo, useDemoHydration } from "@/data/store";
import { cn } from "@/lib/cn";
import { flowSteps } from "./flow-steps";

/** Startar demoflödet, eller går till ett visst steg: rätt roll, rätt läge i Backa och rätt sida. */
export function useFlow() {
  const router = useRouter();
  const { setFlowStep, setPersona, ensureTourStage } = useDemo();
  const goTo = (i: number): string | null => {
    const step = flowSteps[i];
    setFlowStep(i);
    const res = ensureTourStage(step.stage);
    setPersona(step.persona);
    router.push(step.href);
    return res.ok ? null : res.message;
  };
  return { goTo, start: () => goTo(0), stop: () => setFlowStep(null) };
}

/** Knappen som startar demoflödet. Flödet börjar alltid från idén. */
export function StartFlowButton({
  className,
  variant = "primary",
  size = "md",
  label = "Se hela flödet",
}: {
  className?: string;
  variant?: "primary" | "secondary" | "inverted" | "accent";
  size?: "sm" | "md" | "lg";
  label?: string;
}) {
  const { start } = useFlow();
  return (
    <Button variant={variant} size={size} className={className} onClick={() => start()}>
      {label} <ArrowRight aria-hidden />
    </Button>
  );
}

/**
 * Demoflödet visas som ett smalt band längst ner på sidan, inte som en ruta över sidan.
 * Bandet säger var i flödet man är och vad sidan visar, och har knapparna Föregående och Nästa.
 * Man kan när som helst gå vidare i menyn; bandet finns kvar tills man avslutar flödet.
 */
export function FlowBar() {
  const hydrated = useDemoHydration();
  const pathname = usePathname();
  const flowStep = useDemo((s) => s.flowStep);
  const setPersona = useDemo((s) => s.setPersona);
  const { goTo, stop } = useFlow();
  const [notice, setNotice] = useState<string | null>(null);
  const [listOpen, setListOpen] = useState(false);

  const active = hydrated && flowStep !== null;
  const index = Math.min(flowStep ?? 0, flowSteps.length - 1);
  const step = flowSteps[index];
  const onStepPage = active && pathname === step.href.split("#")[0];

  useSpotlight(onStepPage ? step.target : undefined, pathname, index);

  if (!active) return null;

  const go = (i: number) => {
    setListOpen(false);
    setNotice(goTo(i));
  };
  const isFirst = index === 0;
  const isLast = index === flowSteps.length - 1;

  return (
    <>
      {/* Plats för bandet, så att sidfoten inte hamnar under det. */}
      <div aria-hidden className="h-44 sm:h-32 print:hidden" />
      <section
        aria-label="Demoflöde"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-forest-900 bg-forest-900 text-white shadow-soft print:hidden"
      >
        {listOpen && (
          <ol className="mx-auto grid max-w-6xl gap-1 border-b border-white/15 px-4 py-3 text-sm sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
            {flowSteps.map((s, i) => (
              <li key={s.title}>
                <button
                  onClick={() => go(i)}
                  aria-current={i === index ? "step" : undefined}
                  className={cn("flex w-full gap-2.5 rounded-md px-2 py-1.5 text-left hover:bg-white/10", i === index && "bg-white/15 font-semibold")}
                >
                  <span className="w-5 shrink-0 text-right text-white/60 tabular-nums">{i + 1}</span>
                  {s.title}
                </button>
              </li>
            ))}
          </ol>
        )}
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:gap-6 sm:px-6 sm:py-4">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex items-center gap-2 text-xs text-forest-300">
              <button onClick={() => setListOpen((o) => !o)} aria-expanded={listOpen} className="flex items-center gap-1.5 hover:text-white">
                <ListOrdered className="size-3.5" aria-hidden />
                Demoflöde · steg {index + 1} av {flowSteps.length}
              </button>
            </div>
            <p className="text-base leading-snug font-semibold">{step.title}</p>
            <p className="line-clamp-2 text-sm leading-relaxed text-white/80 sm:line-clamp-none">{step.text}</p>
            {(step.links?.length || !onStepPage || notice) && (
              <div className="flex flex-wrap gap-x-4 gap-y-1 pt-0.5 text-sm">
                {!onStepPage && (
                  <button onClick={() => go(index)} className="font-medium text-forest-300 underline underline-offset-4 hover:text-white">
                    Tillbaka till steget
                  </button>
                )}
                {step.links?.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={() => l.persona && setPersona(l.persona)}
                    className="text-white/90 underline decoration-white/40 underline-offset-4 hover:text-white"
                  >
                    {l.label}
                  </Link>
                ))}
                {notice && <span role="status">{notice}</span>}
              </div>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Button variant="inverted" size="sm" className="border border-white/30 bg-transparent text-white hover:bg-white/10" disabled={isFirst} onClick={() => go(index - 1)}>
              <ArrowLeft aria-hidden /> Föregående
            </Button>
            {isLast ? (
              <Button variant="accent" size="sm" onClick={stop}>
                Avsluta flödet
              </Button>
            ) : (
              <Button variant="accent" size="sm" onClick={() => go(index + 1)}>
                Nästa <ArrowRight aria-hidden />
              </Button>
            )}
            <button onClick={stop} aria-label="Avsluta demoflödet" className="ml-auto grid size-9 place-items-center rounded-full text-white/70 hover:bg-white/10 hover:text-white sm:ml-1">
              <X className="size-4" aria-hidden />
            </button>
          </div>
        </div>
      </section>
    </>
  );
}

/**
 * Skrollar till det steget handlar om och ramar in det. Väntar in sidbytet och letar några gånger,
 * eftersom sidan ritas om efter att demodatan laddats. Lämnar plats för sidhuvudet och sidans egna flikar.
 */
function useSpotlight(target: string | undefined, pathname: string, step: number) {
  useEffect(() => {
    if (!target) return;
    let tries = 0;
    let found: Element | null = null;
    const timer = window.setInterval(() => {
      found = document.querySelector(`[data-tour="${target}"]`);
      if (found || ++tries > 25) {
        window.clearInterval(timer);
        if (!found) return;
        found.classList.add("tour-spotlight");
        const top = found.getBoundingClientRect().top + window.scrollY - 136;
        const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: Math.max(0, top), behavior: smooth ? "smooth" : "auto" });
      }
    }, 150);
    return () => {
      window.clearInterval(timer);
      document.querySelectorAll(".tour-spotlight").forEach((n) => n.classList.remove("tour-spotlight"));
    };
  }, [target, pathname, step]);
}
