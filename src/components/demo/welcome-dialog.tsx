"use client";

import { ArrowRight, Route } from "lucide-react";
import { useRouter } from "next/navigation";
import { Dialog } from "@/components/ui/dialog";
import { useDemo, useDemoHydration } from "@/data/store";
import { tours, type Tour } from "./tours";

/** Visas vid första besöket: förklarar Avtryck och låter besökaren välja perspektiv. */
export function WelcomeDialog() {
  const hydrated = useDemoHydration();
  const router = useRouter();
  const { dataset, welcomed, setWelcomed, setPersona, setGuideOpen, setTourId, setTourStep } = useDemo();
  if (!hydrated) return null;

  const start = (tour: Tour) => {
    setPersona(tour.persona);
    setTourId(tour.id);
    setTourStep(0);
    setWelcomed(true);
    setGuideOpen(true);
    router.push(tour.steps[0].href);
  };

  const chain = tours(dataset).find((t) => t.id === "pitch");

  return (
    <Dialog open={!welcomed} onClose={() => setWelcomed(true)} title="Välkommen till Avtryck" className="max-w-xl">
      <p className="-mt-2 leading-relaxed text-ink-muted">
        Avtryck kopplar ihop företag som vill göra skillnad lokalt med föreningar som har konkreta projekt. Allt här fungerar på riktigt, men
        projekt, företag och belopp är påhittade.
      </p>
      {chain && (
        <button
          onClick={() => start(chain)}
          className="group flex w-full items-center gap-4 rounded-lg bg-forest-800 p-5 text-left text-white transition-colors hover:bg-forest-900"
        >
          <Route className="size-6 shrink-0" aria-hidden />
          <span className="flex flex-1 flex-col gap-1">
            <span className="font-semibold">{chain.label}</span>
            <span className="text-sm text-white/80">{chain.pitch}</span>
          </span>
          <ArrowRight className="size-5 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </button>
      )}
      <button onClick={() => setWelcomed(true)} className="self-start text-sm text-ink-muted underline hover:text-ink">
        Titta runt på egen hand
      </button>
      <p className="text-xs text-ink-muted">Knappen Guide längst ner till höger startar rundturen när du vill, och du kan gå fram och tillbaka.</p>
    </Dialog>
  );
}
