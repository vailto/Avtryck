"use client";

import Link from "next/link";
import { useState } from "react";
import type { Project } from "@/domain/types";
import { cn } from "@/lib/cn";

export interface MapPlace {
  project: Project;
  label: string;
  phase: "done" | "building" | "funding";
}

/** Kartutsnittet: Göteborgsregionen, Sjuhärad och norra Halland. */
const LAT_MAX = 57.9;
const LAT_MIN = 56.6;
const LNG_MIN = 11.55;
const LNG_MAX = 13.25;
const K = Math.cos((57.3 * Math.PI) / 180);
const W = 400;
const SCALE = W / ((LNG_MAX - LNG_MIN) * K);
const H = Math.round((LAT_MAX - LAT_MIN) * SCALE);

const px = (lat: number, lng: number) => ({ x: (lng - LNG_MIN) * K * SCALE, y: (LAT_MAX - lat) * SCALE });

/** Förenklad kustlinje från Stenungsund till söder om Halmstad. Land ligger öster om linjen. */
const COAST: [number, number][] = [
  [58.0, 11.83], [57.93, 11.87], [57.86, 11.83], [57.8, 11.74], [57.72, 11.8], [57.69, 11.9], [57.63, 11.88],
  [57.56, 11.93], [57.49, 11.98], [57.42, 12.03], [57.34, 12.09], [57.22, 12.18], [57.11, 12.24], [57.0, 12.32],
  [56.9, 12.47], [56.8, 12.6], [56.7, 12.75], [56.66, 12.86], [56.55, 12.92],
];

/** Ortnamn; `side` anger var etiketten ligger så att den inte krockar med projektpunkterna. */
const CITIES: { name: string; lat: number; lng: number; side: "left" | "right" | "below" | "above-left" }[] = [
  { name: "Göteborg", lat: 57.7089, lng: 11.9746, side: "above-left" },
  { name: "Borås", lat: 57.721, lng: 12.9401, side: "below" },
  { name: "Kungsbacka", lat: 57.4872, lng: 12.0762, side: "right" },
  { name: "Varberg", lat: 57.1057, lng: 12.2502, side: "right" },
  { name: "Halmstad", lat: 56.6745, lng: 12.8578, side: "left" },
];

const phaseLabel = { done: "Genomfört", building: "Byggs eller planeras", funding: "Insamling pågår" };

export function RegionMap({ places }: { places: MapPlace[] }) {
  const [active, setActive] = useState<string | null>(null);
  const land = [
    ...COAST.map(([lat, lng]) => px(lat, lng)),
    { x: W, y: H },
    { x: W, y: 0 },
  ]
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");
  const current = places.find((p) => p.project.id === active);
  const cp = current && px(current.project.location.lat, current.project.location.lng);

  return (
    <figure className="flex flex-col gap-3">
      <div className="relative rounded-lg border border-line bg-[#e9eef0]">
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full rounded-lg" role="img" aria-label="Karta över projekten">
          <path d={`${land} Z`} fill="var(--color-sand-50)" stroke="var(--color-line-strong)" strokeWidth={1} />
          {CITIES.map((c) => {
            const p = px(c.lat, c.lng);
            return (
              <g key={c.name} className="pointer-events-none">
                <circle cx={p.x} cy={p.y} r={2} fill="var(--color-ink-subtle)" />
                <text
                  x={c.side === "left" || c.side === "above-left" ? p.x - 8 : c.side === "right" ? p.x + 8 : p.x}
                  y={c.side === "below" ? p.y + 22 : c.side === "above-left" ? p.y - 8 : p.y + 4}
                  textAnchor={c.side === "left" || c.side === "above-left" ? "end" : c.side === "right" ? "start" : "middle"}
                  fontSize={12}
                  fill="var(--color-ink-muted)"
                >
                  {c.name}
                </text>
              </g>
            );
          })}
          {places.map((pl) => {
            const p = px(pl.project.location.lat, pl.project.location.lng);
            const on = active === pl.project.id;
            return (
              <g
                key={pl.project.id}
                tabIndex={0}
                role="button"
                aria-label={`${pl.project.name}, ${phaseLabel[pl.phase]}`}
                onMouseEnter={() => setActive(pl.project.id)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(pl.project.id)}
                onBlur={() => setActive(null)}
                className="cursor-pointer outline-none"
              >
                <circle cx={p.x} cy={p.y} r={16} fill="transparent" />
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={on ? 9 : 7}
                  fill={pl.phase === "done" ? "var(--color-forest-700)" : "var(--color-surface)"}
                  stroke={pl.phase === "done" ? "var(--color-surface)" : "var(--color-forest-700)"}
                  strokeWidth={pl.phase === "done" ? 2 : 3}
                />
              </g>
            );
          })}
        </svg>
        {current && cp && (
          <div
            className={cn(
              "pointer-events-none absolute z-10 w-56 -translate-x-1/2 rounded-md border border-line bg-surface px-3 py-2 text-xs shadow-soft",
              cp.y / H < 0.2 ? "translate-y-0" : "-translate-y-full",
            )}
            style={{
              left: `clamp(7rem, ${(cp.x / W) * 100}%, calc(100% - 7rem))`,
              top: cp.y / H < 0.2 ? `calc(${(cp.y / H) * 100}% + 14px)` : `calc(${(cp.y / H) * 100}% - 14px)`,
            }}
          >
            <div className="font-medium text-ink">{current.project.name}</div>
            <div className="text-ink-muted">
              {current.label} · {phaseLabel[current.phase]}
            </div>
          </div>
        )}
        <span className="absolute top-2 right-3 text-[11px] text-ink-subtle">Schematisk karta</span>
      </div>
      <figcaption className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink-muted">
        <span className="flex items-center gap-1.5">
          <span className="size-3 rounded-full bg-forest-700" aria-hidden /> Genomfört
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-3 rounded-full border-[3px] border-forest-700 bg-surface" aria-hidden /> Pågår
        </span>
      </figcaption>
      <ul className="sr-only">
        {places.map((pl) => (
          <li key={pl.project.id}>
            <Link href={`/projekt/${pl.project.slug}`}>{pl.project.name}</Link>, {pl.project.location.municipality}, {phaseLabel[pl.phase]}
          </li>
        ))}
      </ul>
    </figure>
  );
}

