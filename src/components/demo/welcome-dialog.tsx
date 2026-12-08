"use client";

import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { Dialog } from "@/components/ui/dialog";
import { useDemo, useDemoHydration } from "@/data/store";
import { personaIcon } from "./persona-label";
import { tours, type Tour } from "./tours";

/** Visas vid första besöket: förklarar Avtryck och låter besökaren välja perspektiv. */
export function WelcomeDialog() {
  const hydrated = useDemoHydration();
  const router = useRouter();
  const { dataset, welcomed, setWelcomed, setPersona, setGuideOpen } = useDemo();
  if (!hydrated) return null;

  const start = (tour: Tour) => {
    setPersona(tour.persona);
    setWelcomed(true);
    setGuideOpen(true);
    router.push(tour.steps[0].href);
  };

  return (
    <Dialog open={!welcomed} onClose={() => setWelcomed(true)} title="Välkommen till Avtryck" className="max-w-xl">
      <p className="-mt-2 leading-relaxed text-ink-muted">
        Avtryck kopplar ihop företag som vill göra skillnad lokalt med föreningar som har konkreta projekt. Allt här fungerar på riktigt, men
        projekt, företag och belopp är påhittade. Välj hur du vill utforska plattformen.
      </p>
      <ul className="flex flex-col gap-2">
        {tours(dataset).map((tour) => {
          const Icon = personaIcon[tour.id];
          return (
            <li key={tour.id}>
              <button
                onClick={() => start(tour)}
                className="group flex w-full items-center gap-4 rounded-lg border border-line p-4 text-left transition-colors hover:border-line-strong hover:bg-sand-50"
              >
                <Icon className="size-5 shrink-0 text-forest-700" aria-hidden />
                <span className="flex flex-1 flex-col gap-0.5">
                  <span className="font-medium">{tour.label}</span>
                  <span className="text-sm text-ink-muted">{tour.pitch}</span>
                </span>
                <ArrowRight className="size-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5" aria-hidden />
              </button>
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-ink-muted">Du kan byta perspektiv när som helst via Guide längst ner till höger.</p>
    </Dialog>
  );
}
