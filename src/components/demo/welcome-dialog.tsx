"use client";

import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { Dialog } from "@/components/ui/dialog";
import { backaStory } from "@/data/pitch";
import { useDemo, useDemoHydration } from "@/data/store";
import { tours, type Tour } from "./tours";

/** Visas vid första besöket: berättelsen om barnen i Backa, och vägen in i guiden. */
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
    <Dialog open={!welcomed} onClose={() => setWelcomed(true)} title="Barnen vill spela klart." className="max-w-xl">
      <div className="-mt-2 flex flex-col gap-3 leading-relaxed sm:text-lg">
        {backaStory.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <p className="font-semibold text-forest-800">{backaStory.question}</p>
      </div>
      {chain && (
        <button
          onClick={() => start(chain)}
          className="group flex w-full items-center justify-center gap-3 rounded-lg bg-forest-800 px-5 py-4 text-base font-semibold text-white transition-colors hover:bg-forest-900"
        >
          Följ grusplanen i Backa
          <ArrowRight className="size-5 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </button>
      )}
      <button onClick={() => setWelcomed(true)} className="self-start text-sm text-ink-muted underline hover:text-ink">
        Titta runt på egen hand
      </button>
      <p className="text-xs leading-relaxed text-ink-muted">Guiden tar ungefär sju minuter. Backa, företagen och beloppen i demon är påhittade.</p>
    </Dialog>
  );
}
