"use client";

import { Flag, Hammer, HeartHandshake, Lightbulb, Megaphone, PartyPopper, Ruler, Target } from "lucide-react";
import type { CaseStory } from "@/data/cases";
import { formatSek, formatSekCompact } from "@/domain/money";
import { cn } from "@/lib/cn";
import { formatDate, formatNumber } from "@/lib/format";

/** Nyckeltalen överst i ett case. */
export function CaseStats({ story, className, compact }: { story: CaseStory; className?: string; compact?: boolean }) {
  const stats = [
    { value: `${Math.round(story.fundedRatio * 100)} %`, label: "av grundnivån insamlat" },
    { value: story.goalDay !== null ? `${story.goalDay} dagar` : "–", label: "till grundnivån" },
    { value: String(story.sponsors.length), label: "företag finansierade" },
    { value: `${story.daysToBuild} dagar`, label: "från insamling till invigning" },
  ];
  return (
    <dl className={cn("grid grid-cols-2 gap-6 md:grid-cols-4", className)}>
      {stats.map((s) => (
        <div key={s.label} className="flex flex-col gap-1">
          <dd className={cn("display-number whitespace-nowrap", compact ? "text-3xl" : "text-4xl")}>{s.value}</dd>
          <dt className="text-sm text-ink-muted">{s.label}</dt>
        </div>
      ))}
    </dl>
  );
}

/** Insamlingen över tid mot grundnivån, som en trappa. */
export function FundingCurve({ story }: { story: CaseStory }) {
  const W = 640;
  const H = 200;
  const pad = { l: 8, r: 8, t: 16, b: 24 };
  const max = Math.max(story.goalOre, story.committedOre) * 1.08;
  const x = (day: number) => pad.l + (day / story.campaignDays) * (W - pad.l - pad.r);
  const y = (ore: number) => H - pad.b - (ore / max) * (H - pad.t - pad.b);
  let d = `M${x(0)},${y(0)}`;
  for (let i = 1; i < story.curve.length; i++) {
    const p = story.curve[i];
    d += ` H${x(p.day).toFixed(1)} V${y(p.ore).toFixed(1)}`;
  }
  const area = `${d} V${y(0)} H${x(0)} Z`;
  const gy = y(story.goalOre);
  return (
    <figure className="flex flex-col gap-3">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full"
        role="img"
        aria-label={`Insamlingen nådde grundnivån efter ${story.goalDay} dagar och slutade på ${formatSek(story.committedOre)}`}
      >
        <path d={area} fill="var(--color-forest-100)" />
        <path d={d} fill="none" stroke="var(--color-forest-700)" strokeWidth={2} />
        <line x1={pad.l} x2={W - pad.r} y1={gy} y2={gy} stroke="var(--color-ink-subtle)" strokeDasharray="4 4" strokeWidth={1} />
        <text x={pad.l + 4} y={gy - 6} fontSize={11} fill="var(--color-ink-muted)">
          Grundnivå {formatSekCompact(story.goalOre)}
        </text>
        {story.goalDay !== null && (
          <g>
            <circle cx={x(story.goalDay)} cy={gy} r={5} fill="var(--color-forest-800)" stroke="var(--color-surface)" strokeWidth={2} />
            <text
              x={x(story.goalDay) > W * 0.8 ? x(story.goalDay) - 9 : x(story.goalDay) + 9}
              y={gy + 18}
              textAnchor={x(story.goalDay) > W * 0.8 ? "end" : "start"}
              fontSize={11}
              fill="var(--color-ink)"
            >
              Nådd dag {story.goalDay}
            </text>
          </g>
        )}
        <line x1={pad.l} x2={W - pad.r} y1={y(0)} y2={y(0)} stroke="var(--color-line-strong)" />
        <text x={pad.l} y={H - 6} fontSize={11} fill="var(--color-ink-subtle)">
          {formatDate(story.project.campaignOpensAt)}
        </text>
        <text x={W - pad.r} y={H - 6} fontSize={11} textAnchor="end" fill="var(--color-ink-subtle)">
          {formatDate(story.project.campaignClosesAt)}
        </text>
      </svg>
      <figcaption className="text-sm text-ink-muted">
        {formatSek(story.committedOre)} från {story.sponsors.length} företag på {story.campaignDays} dagar. {formatSek(story.payoutOre)} betalades ut till
        föreningen efter Avtrycks avgift.
      </figcaption>
    </figure>
  );
}

/** Det föreningen lovade i ansökan mot det som rapporterades och mättes. */
export function PromiseTable({ story }: { story: CaseStory }) {
  return (
    <table className="w-full text-sm">
      <thead className="border-b border-line-strong text-left text-xs text-ink-muted">
        <tr>
          <th className="py-2 font-medium">Mätpunkt</th>
          <th className="py-2 text-right font-medium">Lovat i ansökan</th>
          <th className="py-2 text-right font-medium">Resultat</th>
          <th className="hidden py-2 pl-6 font-medium sm:table-cell">Underlag</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {story.promise.map((r) => (
          <tr key={r.label}>
            <td className="py-3">{r.label}</td>
            <td className="tabular py-3 text-right text-ink-muted">
              {formatNumber(r.promised)} {r.unit}
            </td>
            <td className="tabular py-3 text-right">
              {r.result === null ? (
                <span className="text-ink-subtle">Rapporteras senare</span>
              ) : (
                <span className="inline-flex items-baseline gap-2">
                  <span className="font-semibold">
                    {formatNumber(r.result)} {r.unit}
                  </span>
                  {r.ratio !== null && (
                    <span
                      className={cn(
                        "rounded px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap",
                        r.ratio >= 1 ? "bg-forest-50 text-forest-800" : "bg-sand-100 text-ink-muted",
                      )}
                    >
                      {r.ratio >= 1 ? "+" : ""}
                      {Math.round((r.ratio - 1) * 100)} %
                    </span>
                  )}
                </span>
              )}
            </td>
            <td className="hidden py-3 pl-6 text-ink-muted sm:table-cell">{r.result === null ? "–" : r.kindLabel}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const chapterIcon = {
  need: Lightbulb,
  published: Megaphone,
  funding: HeartHandshake,
  goal: Target,
  closed: Flag,
  build: Hammer,
  milestone: Hammer,
  completed: PartyPopper,
  results: Ruler,
};

/** Berättelsen i tidsordning, från behovet till uppföljningen. */
export function CaseTimeline({ story }: { story: CaseStory }) {
  return (
    <ol className="relative flex flex-col gap-6 border-l border-line pl-8">
      {story.chapters.map((c, i) => {
        const Icon = chapterIcon[c.kind];
        const strong = c.kind === "need" || c.kind === "goal" || c.kind === "completed";
        return (
          <li key={`${c.at}-${i}`} className="relative flex flex-col gap-1">
            <span
              aria-hidden
              className={cn(
                "absolute top-0 -left-[45px] grid size-7 place-items-center rounded-full border-2 border-canvas",
                strong ? "bg-forest-800 text-white" : "bg-sand-100 text-ink-muted",
              )}
            >
              <Icon className="size-3.5" />
            </span>
            <span className="text-xs text-ink-subtle">{formatDate(c.at)}</span>
            <span className={cn("text-sm", strong && "font-semibold")}>{c.title}</span>
            {c.text && <p className="text-sm leading-relaxed text-ink-muted">{c.text}</p>}
          </li>
        );
      })}
    </ol>
  );
}

export function Voices({ story }: { story: CaseStory }) {
  if (story.voices.length === 0) return null;
  return (
    <div className="flex flex-col gap-3">
      <div className="grid gap-4 md:grid-cols-3">
        {story.voices.map((v) => (
          <figure key={v.name + v.role} className="flex flex-col justify-between gap-4 rounded-lg border border-line bg-surface p-6">
            <blockquote className="font-display font-semibold text-lg leading-snug">”{v.text}”</blockquote>
            <figcaption className="flex flex-col text-sm">
              <span className="font-medium">{v.name}</span>
              <span className="text-ink-muted">{v.role}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="text-xs text-ink-subtle">Citaten och personerna är fiktiva och visar hur ett case presenteras.</p>
    </div>
  );
}
