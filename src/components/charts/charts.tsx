"use client";

import { useState } from "react";
import { formatSek, formatSekCompact } from "@/domain/money";
import { cn } from "@/lib/cn";

/**
 * Enkla grafer i SVG och HTML utan bibliotek. En serie per graf, i varumärkets gröna,
 * med värdet utskrivet så att ingenting bara visas med färg.
 */

export function YearBars({ data, caption }: { data: { year: string; ore: number; projects: number }[]; caption: string }) {
  const [active, setActive] = useState<string | null>(null);
  const max = Math.max(1, ...data.map((d) => d.ore));
  return (
    <figure className="flex flex-col gap-3">
      <div className="flex h-44 items-end gap-3 border-b border-line-strong" role="list" aria-label={caption}>
        {data.map((d) => {
          const h = d.ore > 0 ? Math.max(2, (d.ore / max) * 100) : 0;
          return (
            <div
              key={d.year}
              role="listitem"
              tabIndex={0}
              onMouseEnter={() => setActive(d.year)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(d.year)}
              onBlur={() => setActive(null)}
              className="group relative flex h-full flex-1 flex-col items-center justify-end gap-1.5 outline-none"
              aria-label={`${d.year}: ${formatSek(d.ore)}, ${d.projects} projekt`}
            >
              <span className="tabular text-xs font-medium text-ink">{d.ore > 0 ? formatSekCompact(d.ore) : "–"}</span>
              <div
                className={cn("w-full max-w-16 rounded-t transition-colors", active === d.year ? "bg-forest-800" : "bg-forest-500")}
                style={{ height: `${h}%` }}
              />
              {active === d.year && (
                <div className="pointer-events-none absolute bottom-full z-10 mb-1 w-max rounded-md border border-line bg-surface px-3 py-2 text-xs shadow-soft">
                  <div className="font-medium">{d.year}</div>
                  <div className="tabular text-ink-muted">
                    {formatSek(d.ore)} · {d.projects} {d.projects === 1 ? "projekt" : "projekt"}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="flex gap-3">
        {data.map((d) => (
          <span key={d.year} className="tabular flex-1 text-center text-xs text-ink-muted">
            {d.year}
          </span>
        ))}
      </div>
      <figcaption className="sr-only">{caption}</figcaption>
    </figure>
  );
}

/** Fördelning per område. Med `show="projects"` visas antal projekt i stället för belopp, för publika sidor. */
export function CategoryBars({ data, show = "amount" }: { data: { name: string; ore: number; projects: number }[]; show?: "amount" | "projects" }) {
  const value = (d: { ore: number; projects: number }) => (show === "amount" ? d.ore : d.projects);
  const max = Math.max(1, ...data.map(value));
  const total = data.reduce((s, d) => s + d.ore, 0) || 1;
  return (
    <ul className="flex flex-col gap-3.5">
      {data.map((d) => (
        <li key={d.name} className="group flex flex-col gap-1.5" title={show === "amount" ? `${d.name}: ${formatSek(d.ore)} i ${d.projects} projekt` : `${d.name}: ${d.projects} projekt`}>
          <div className="flex items-baseline justify-between gap-4 text-sm">
            <span>{d.name}</span>
            <span className="tabular text-ink-muted">
              {show === "amount" ? `${formatSekCompact(d.ore)} · ${Math.round((d.ore / total) * 100)} %` : `${d.projects} projekt`}
            </span>
          </div>
          <div className="h-2 rounded-full bg-sand-100">
            <div className="h-full rounded-full bg-forest-500 transition-colors group-hover:bg-forest-800" style={{ width: `${(value(d) / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
