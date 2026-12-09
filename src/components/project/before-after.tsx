"use client";

import { useState } from "react";
import type { Project } from "@/domain/types";
import { cn } from "@/lib/cn";

type View = "before" | "after";

/**
 * Samma plats före bygget och efter invigningen. Bilderna ligger ovanpå varandra i en ruta med bildernas egna
 * proportioner, så att utsnittet är detsamma, hela bilden syns på mobil och sidan inte hoppar när man växlar.
 */
export function BeforeAfter({
  pair,
  initial,
  only,
  className,
}: {
  pair: NonNullable<Project["beforeAfter"]>;
  initial: View;
  /** Visa bara den ena bilden, utan knappar. */
  only?: View;
  className?: string;
}) {
  const [view, setView] = useState<View>(only ?? initial);
  const shown = only ?? view;
  return (
    <figure data-tour="fore-efter" className={cn("flex flex-col gap-3", className)}>
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-sand-100">
        {(["before", "after"] as const).map((v) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={v}
            src={pair[v].src}
            alt={pair[v].alt}
            aria-hidden={shown !== v}
            className={cn(
              "absolute inset-0 size-full object-cover transition-opacity duration-500 motion-reduce:transition-none",
              shown === v ? "opacity-100" : "opacity-0",
            )}
          />
        ))}
        <span className="absolute top-3 left-3 rounded-full bg-black/55 px-2.5 py-1 text-xs font-semibold text-white">
          {shown === "before" ? "Före bygget" : "Efter invigningen"}
        </span>
      </div>
      {!only && (
        <div className="flex gap-2" role="group" aria-label="Välj bild">
          {(
            [
              ["before", "Före bygget"],
              ["after", "Efter invigningen"],
            ] as const
          ).map(([v, label]) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                view === v ? "border-forest-800 bg-forest-800 text-white" : "border-line-strong bg-surface text-ink hover:bg-sand-50",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <figcaption className="text-xs text-ink-subtle">Illustration av demoprojektet i Backa</figcaption>
    </figure>
  );
}
