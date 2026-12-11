"use client";

import { Newspaper } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { backaArticles, isPublished } from "@/data/articles";
import type { TourStage } from "@/data/store";
import { cn } from "@/lib/cn";

/** Artikelserien om grusplanen: publicerade artiklar kan läsas, kommande visas som planerade. */
export function ArticleSeries({ stage, sponsor }: { stage: TourStage; sponsor?: string }) {
  return (
    <div data-tour="artiklar" className="flex flex-col gap-4">
      <p className="hidden text-sm text-ink-muted sm:block">
        Avtryck skriver en artikel före, under och efter bygget utifrån föreningens svar. Artiklarna publiceras här och kan delas
        {sponsor ? ` av ${sponsor} och de andra sponsorerna` : " av sponsorerna"} i egna kanaler.
      </p>
      <ol className="grid gap-4 md:grid-cols-3">
        {backaArticles.map((a) => {
          const published = isPublished(a, stage);
          return (
            <li
              key={a.id}
              className={cn(
                "flex flex-col gap-3 rounded-lg border p-5",
                published ? "border-line bg-surface" : "border-dashed border-line-strong bg-sand-50 text-ink-muted",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-medium text-ink-subtle">
                  <Newspaper className="size-3.5" aria-hidden /> {a.phase}
                </span>
                <Badge tone={published ? "positive" : "outline"}>{published ? "Publicerad" : "Planerad"}</Badge>
              </div>
              <h3 className={cn("leading-snug font-semibold", published && "text-ink")}>{a.title}</h3>
              {published ? (
                <details className="group flex flex-col gap-2 text-sm leading-relaxed">
                  <summary className="cursor-pointer list-none font-medium text-forest-700 hover:underline [&::-webkit-details-marker]:hidden">
                    <span className="group-open:hidden">Läs artikeln</span>
                    <span className="hidden group-open:inline">Dölj artikeln</span>
                  </summary>
                  <p className="mt-2 font-medium">{a.lead}</p>
                  {a.body.map((p) => (
                    <p key={p} className="mt-2 text-ink-muted">
                      {p}
                    </p>
                  ))}
                  <p className="mt-3 text-xs text-ink-subtle">Exempeltext i demon.</p>
                </details>
              ) : (
                <p className="text-sm">Publiceras {a.phase.toLowerCase()}.</p>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
