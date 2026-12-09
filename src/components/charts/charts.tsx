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

const MONTHS = ["jan", "feb", "mar", "apr", "maj", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];
const monthLabel = (key: string) => `${MONTHS[Number(key.slice(5, 7)) - 1]} ${key.slice(0, 4)}`;

/** Ackumulerat belopp över tid som yta med linje. Hovra för att se värdet för en månad. */
export function CumulativeArea({ data, caption }: { data: { month: string; ore: number; projects: number }[]; caption: string }) {
  const [active, setActive] = useState<number | null>(null);
  const W = 640;
  const H = 220;
  const pad = { l: 8, r: 8, t: 28, b: 28 };
  if (data.length < 2) return null;
  const max = Math.max(1, ...data.map((d) => d.ore)) * 1.08;
  const x = (i: number) => pad.l + (i / (data.length - 1)) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - v / max) * (H - pad.t - pad.b);
  const line = data.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(d.ore).toFixed(1)}`).join(" ");
  const area = `${line} L${x(data.length - 1)} ${H - pad.b} L${x(0)} ${H - pad.b} Z`;
  const years = data.map((d, i) => ({ i, d })).filter(({ d, i }) => d.month.endsWith("-01") || i === 0);
  const gridValues = [0.25, 0.5, 0.75].map((f) => f * max);
  const last = data[data.length - 1];
  const a = active === null ? null : data[active];
  return (
    <figure className="flex flex-col gap-2">
      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full touch-none"
          role="img"
          aria-label={`${caption}: ${formatSek(last.ore)} till och med ${monthLabel(last.month)}`}
          onMouseLeave={() => setActive(null)}
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            const px = ((e.clientX - r.left) / r.width) * W;
            const i = Math.round(((px - pad.l) / (W - pad.l - pad.r)) * (data.length - 1));
            setActive(Math.max(0, Math.min(data.length - 1, i)));
          }}
        >
          <defs>
            <linearGradient id="cum-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="var(--color-forest-500)" stopOpacity="0.28" />
              <stop offset="1" stopColor="var(--color-forest-500)" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {gridValues.map((v) => (
            <line key={v} x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="var(--color-line)" strokeDasharray="2 4" />
          ))}
          <line x1={pad.l} x2={W - pad.r} y1={H - pad.b} y2={H - pad.b} stroke="var(--color-line-strong)" />
          <path d={area} fill="url(#cum-fill)" />
          <path d={line} fill="none" stroke="var(--color-forest-800)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          {years.map(({ i, d }) => (
            <text key={d.month} x={x(i)} y={H - 8} fontSize="11" fill="var(--color-ink-muted)" textAnchor={i === 0 ? "start" : "middle"}>
              {i === 0 ? monthLabel(d.month) : d.month.slice(0, 4)}
            </text>
          ))}
          <circle cx={x(data.length - 1)} cy={y(last.ore)} r="4.5" fill="var(--color-forest-800)" stroke="white" strokeWidth="2" />
          <text x={x(data.length - 1) - 10} y={y(last.ore) - 10} textAnchor="end" fontSize="13" fontWeight="700" fill="var(--color-ink)">
            {formatSekCompact(last.ore)}
          </text>
          {active !== null && (
            <g>
              <line x1={x(active)} x2={x(active)} y1={pad.t} y2={H - pad.b} stroke="var(--color-ink-subtle)" strokeDasharray="3 3" />
              <circle cx={x(active)} cy={y(data[active].ore)} r="5" fill="var(--color-forest-800)" stroke="white" strokeWidth="2" />
            </g>
          )}
        </svg>
        {a && active !== null && (
          <div
            className="pointer-events-none absolute top-0 z-10 w-max -translate-x-1/2 rounded-md border border-line bg-surface px-3 py-2 text-xs shadow-soft"
            style={{ left: `${Math.min(88, Math.max(12, (x(active) / W) * 100))}%` }}
          >
            <div className="font-medium">{monthLabel(a.month)}</div>
            <div className="tabular text-ink-muted">
              {formatSek(a.ore)} · {a.projects} projekt
            </div>
          </div>
        )}
      </div>
      <figcaption className="sr-only">{caption}</figcaption>
    </figure>
  );
}

/** Kategorifärger i fast ordning (validerade mot färgblindhet tillsammans med etiketter). Femte och följande slås ihop till Övrigt. */
export const CATEGORY_COLORS = ["#1B5E3A", "#C9A64B", "#3E7C9A", "#A76845", "#6BA368"];
const OTHER_COLOR = "#B8BFB9";

/** Andelar som ring med etiketter och procent bredvid, så att färgen aldrig bär informationen ensam. */
export function CategoryDonut({ data, show = "amount" }: { data: { name: string; ore: number; projects: number }[]; show?: "amount" | "projects" }) {
  const [active, setActive] = useState<string | null>(null);
  const value = (d: { ore: number; projects: number }) => (show === "amount" ? d.ore : d.projects);
  const sorted = [...data].sort((a, b) => value(b) - value(a));
  const head = sorted.length > 5 ? sorted.slice(0, 4) : sorted;
  const rest = sorted.length > 5 ? sorted.slice(4) : [];
  const slices = [
    ...head.map((d, i) => ({ ...d, color: CATEGORY_COLORS[i] })),
    ...(rest.length
      ? [{ name: "Övrigt", ore: rest.reduce((s, d) => s + d.ore, 0), projects: rest.reduce((s, d) => s + d.projects, 0), color: OTHER_COLOR }]
      : []),
  ];
  const total = slices.reduce((s, d) => s + value(d), 0) || 1;
  const R = 52;
  const C = 2 * Math.PI * R;
  const gap = slices.length > 1 ? 2.5 : 0;
  let offset = 0;
  const totalProjects = slices.reduce((s, d) => s + d.projects, 0);
  return (
    <div className="flex flex-col items-center gap-8 sm:flex-row sm:items-center">
      <svg viewBox="0 0 140 140" className="size-40 shrink-0 -rotate-90" role="img" aria-label="Fördelning per område">
        <circle cx="70" cy="70" r={R} fill="none" stroke="var(--color-sand-100)" strokeWidth="18" />
        {slices.map((s) => {
          const len = (value(s) / total) * C;
          const el = (
            <circle
              key={s.name}
              cx="70"
              cy="70"
              r={R}
              fill="none"
              stroke={s.color}
              strokeWidth={active === s.name ? 22 : 18}
              strokeDasharray={`${Math.max(0, len - gap)} ${C}`}
              strokeDashoffset={-offset}
              className="transition-[stroke-width]"
              onMouseEnter={() => setActive(s.name)}
              onMouseLeave={() => setActive(null)}
            />
          );
          offset += len;
          return el;
        })}
        <g className="rotate-90" style={{ transformOrigin: "70px 70px" }}>
          <text x="70" y="68" textAnchor="middle" fontSize="22" fontWeight="700" fill="var(--color-ink)">
            {totalProjects}
          </text>
          <text x="70" y="86" textAnchor="middle" fontSize="10" fill="var(--color-ink-muted)">
            projekt
          </text>
        </g>
      </svg>
      <ul className="flex w-full flex-col gap-2.5 text-sm">
        {slices.map((s) => (
          <li
            key={s.name}
            className={cn("flex items-center gap-3 rounded-md px-2 py-1 transition-colors", active === s.name && "bg-sand-50")}
            onMouseEnter={() => setActive(s.name)}
            onMouseLeave={() => setActive(null)}
          >
            <span className="size-2.5 shrink-0 rounded-full" style={{ background: s.color }} aria-hidden />
            <span className="min-w-0 flex-1">{s.name}</span>
            <span className="tabular whitespace-nowrap text-ink-muted">
              {show === "amount" ? formatSekCompact(s.ore) : `${s.projects} projekt`}
            </span>
            <span className="tabular w-12 text-right font-medium whitespace-nowrap">{Math.round((value(s) / total) * 100)} %</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
