"use client";

import { ArrowRight, Route } from "lucide-react";
import { useRouter } from "next/navigation";
import { Dialog } from "@/components/ui/dialog";
import { useDemo, useDemoHydration } from "@/data/store";
import { tourIcons, tours, type Tour } from "./tours";

/** Visas vid första besöket: förklarar Avtryck och låter besökaren välja perspektiv. */
export function WelcomeDialog() {
  const hydrated = useDemoHydration();
  const router = useRouter();
  const { dataset, welcomed, setWelcomed, setPersona, setGuideOpen, setTourId } = useDemo();
  if (!hydrated) return null;

  const start = (tour: Tour) => {
    setPersona(tour.persona);
    setTourId(tour.id);
    setWelcomed(true);
    setGuideOpen(true);
    router.push(tour.steps[0].href);
  };

  const all = tours(dataset);
  const chain = all.find((t) => t.id === "pitch");
  const others = all.filter((t) => t.id !== "pitch");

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
      <div className="flex flex-col gap-2">
        <span className="text-xs text-ink-muted">Eller utforska på egen hand</span>
        <ul className="grid grid-cols-2 gap-2">
          {others.map((tour) => {
            const Icon = tourIcons[tour.icon];
            return (
              <li key={tour.id}>
                <button
                  onClick={() => start(tour)}
                  className="flex w-full items-center gap-2.5 rounded-md border border-line px-3 py-2.5 text-left text-sm transition-colors hover:border-line-strong hover:bg-sand-50"
                >
                  <Icon className="size-4 shrink-0 text-forest-700" aria-hidden />
                  {tour.short}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <p className="text-xs text-ink-muted">Guiden längst ner till höger visar var du är och tar dig till nästa steg.</p>
    </Dialog>
  );
}
