"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { ProjectVisual } from "@/components/project/project-visual";
import type { ReportData } from "@/data/materials";
import { cn } from "@/lib/cn";
import { formatNumber, metricPhrase } from "@/lib/format";

/**
 * Förhandsvisning av projektfilmen som ett bildspel med kapitel. Den riktiga filmen produceras
 * av Avtryck eller en partner och ersätter förhandsvisningen.
 */
export function FilmPreview({ report }: { report: ReportData }) {
  const top = report.metrics.find((m) => m.metric.aggregatable);
  const chapters = [
    { title: "Platsen innan", caption: report.project.problem },
    { title: "Ideella krafter", caption: `${report.organization.name} och volontärer planerar och bygger tillsammans.` },
    { title: "Bygget", caption: report.milestones.map((m) => m.title).slice(1, 3).join(" och ") + "." },
    { title: "Invigningen", caption: `${report.project.name} invigs med barn, föreningar och sponsorer.` },
    { title: "Resultatet", caption: report.followUp ? report.followUp.after.short : top ? `${formatNumber(top.value)} ${metricPhrase(top.metric.unit, top.metric.label)}.` : report.project.shortDescription },
  ];
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => {
      if (i < chapters.length - 1) setI(i + 1);
      else setPlaying(false);
    }, 2600);
    return () => window.clearTimeout(t);
  }, [playing, i, chapters.length]);

  const c = chapters[i];
  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-video overflow-hidden rounded-lg bg-ink">
        <ProjectVisual
          image={report.project.image}
          categoryId={report.project.categoryId}
          className={cn("absolute inset-0 h-full w-full transition-transform duration-[2600ms] ease-linear", playing ? "scale-110" : "scale-100")}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 p-6 text-white">
          <span className="text-xs tracking-[0.2em] text-white/70 uppercase">
            Kapitel {i + 1} av {chapters.length} · {c.title}
          </span>
          <p className="max-w-xl text-lg leading-snug">{c.caption}</p>
        </div>
        <button
          onClick={() => {
            if (!playing && i === chapters.length - 1) setI(0);
            setPlaying((p) => !p);
          }}
          aria-label={playing ? "Pausa" : "Spela upp förhandsvisningen"}
          className="absolute top-1/2 left-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow-soft hover:bg-white"
        >
          {playing ? <Pause className="size-6" /> : <Play className="ml-1 size-6" />}
        </button>
        <span className="absolute top-4 left-4 rounded-sm bg-black/50 px-2 py-1 text-xs text-white">Förhandsvisning</span>
      </div>
      <ol className="grid grid-cols-5 gap-2">
        {chapters.map((ch, idx) => (
          <li key={ch.title}>
            <button onClick={() => { setI(idx); setPlaying(false); }} className="flex w-full flex-col gap-1.5 text-left">
              <span className={cn("h-1 rounded-full", idx <= i ? "bg-forest-700" : "bg-sand-200")} />
              <span className={cn("text-xs", idx === i ? "font-medium text-ink" : "text-ink-muted")}>{ch.title}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
