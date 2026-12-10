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
  const { dataset, welcomed, setWelcomed, setPersona, setGuideOpen, setTourId, setTourStep, ensureTourStage } = useDemo();
  if (!hydrated) return null;

  const start = (tour: Tour) => {
    ensureTourStage("start");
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
      <p className="-mt-2 text-lg leading-relaxed">
        Först vad Avtryck är och varför det behövs. Sedan följer du Kvarnbackens IF och de boende i Backa när grusplanen mellan husen blir en
        konstgräsplan, och ser hur föreningen får hjälp, varför ett företag vill betala och vad som förändrades för barnen.
      </p>
      {chain && (
        <button
          onClick={() => start(chain)}
          className="group flex w-full items-center justify-center gap-3 rounded-lg bg-forest-800 px-5 py-4 text-base font-semibold text-white transition-colors hover:bg-forest-900"
        >
          <Route className="size-5 shrink-0" aria-hidden />
          Starta guiden
          <ArrowRight className="size-5 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </button>
      )}
      <button onClick={() => setWelcomed(true)} className="self-start text-sm text-ink-muted underline hover:text-ink">
        Titta runt på egen hand
      </button>
      <p className="text-xs leading-relaxed text-ink-muted">
        Ungefär sju minuter. Allt i demon fungerar, men projekt, företag och belopp är påhittade. Guiden längst ner till höger tar dig vidare steg för steg.
      </p>
    </Dialog>
  );
}
