"use client";

import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { tourStageOf, useDemo, type TourStage } from "@/data/store";
import { cn } from "@/lib/cn";

const stages: { id: TourStage; label: string }[] = [
  { id: "start", label: "Före" },
  { id: "backed", label: "Nordvik har gått in" },
  { id: "completed", label: "Invigd" },
];

/**
 * Demoreglaget för grusplanen i Backa: ställer projektet före Nordvik, efter Nordviks bidrag eller invigt,
 * så att alla lägen går att visa utan guiden. Återställ demo börjar om med demons ursprungliga data.
 */
export function StageControl({ className }: { className?: string }) {
  const { dataset, persona, ensureTourStage, reset, setPersona } = useDemo();
  const [notice, setNotice] = useState<string | null>(null);
  const current = tourStageOf(dataset);

  const choose = (stage: TourStage) => {
    const res = ensureTourStage(stage);
    setNotice(res.ok ? null : res.message);
  };

  return (
    <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-dashed border-line-strong bg-sand-50 px-4 py-3 text-sm print:hidden", className)}>
      <span className="font-medium text-ink-muted">Demo: visa grusplanen</span>
      <div role="group" aria-label="Grusplanens läge" className="flex flex-wrap overflow-hidden rounded-full border border-line-strong bg-surface">
        {stages.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={current === s.id}
            onClick={() => choose(s.id)}
            className={cn("px-3 py-1.5 hover:bg-sand-100", current === s.id && "bg-forest-800 text-white hover:bg-forest-800")}
          >
            {s.label}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => {
          reset();
          setPersona(persona);
          setNotice(null);
        }}
        className="flex items-center gap-1.5 text-ink-muted underline-offset-4 hover:text-ink hover:underline"
      >
        <RotateCcw className="size-3.5" aria-hidden /> Återställ demo
      </button>
      {notice && (
        <span role="status" className="w-full text-xs">
          {notice}
        </span>
      )}
    </div>
  );
}
