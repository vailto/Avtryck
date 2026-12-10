import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { Container } from "@/components/layout/container";
import { cn } from "@/lib/cn";

/**
 * Byggstenar för säljsidorna: sektioner, stora siffror, citat, värdespalter och uppmaningsband.
 * Samma komponenter används på startsidan, För företag, För föreningar och Om Avtryck så att sidorna känns som ett bolag.
 */

type Tone = "canvas" | "surface" | "sand" | "dark";

const toneClass: Record<Tone, string> = {
  canvas: "",
  surface: "bg-surface border-y border-line",
  sand: "bg-sand-50 border-y border-line",
  dark: "bg-forest-900 text-white",
};

export function Section({
  id,
  tone = "canvas",
  eyebrow,
  title,
  intro,
  children,
  className,
  tour,
}: {
  id?: string;
  /** Namn som guiden kan peka ut (`data-tour`). */
  tour?: string;
  tone?: Tone;
  eyebrow?: string;
  title?: ReactNode;
  intro?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const dark = tone === "dark";
  return (
    <section id={id} data-tour={tour} className={cn("scroll-mt-20", toneClass[tone])}>
      <Container className={cn("flex flex-col gap-8 py-14 md:gap-12 md:py-24", className)}>
        {(eyebrow || title || intro) && (
          <div className="flex max-w-3xl flex-col gap-4">
            {eyebrow && <span className={cn("eyebrow", dark && "text-white/60!")}>{eyebrow}</span>}
            {title && <h2 className="text-3xl leading-tight text-balance md:text-[2.5rem]">{title}</h2>}
            {/* Mobilen ger överblick: ingressen visas från surfplattebredd. */}
            {intro && <p className={cn("hidden text-lg leading-relaxed sm:block", dark ? "text-white/75" : "text-ink-muted")}>{intro}</p>}
          </div>
        )}
        {children}
      </Container>
    </section>
  );
}

/** En nyckelsiffra i stort format. Värdet ska alltid vara framräknat ur data. */
export function BigStat({ value, label, dark }: { value: ReactNode; label: string; dark?: boolean }) {
  return (
    <div className={cn("flex flex-col gap-2 border-t pt-5", dark ? "border-white/20" : "border-line-strong")}>
      <span className="display-number text-4xl font-medium md:text-5xl">{value}</span>
      <span className={cn("text-sm", dark ? "text-white/70" : "text-ink-muted")}>{label}</span>
    </div>
  );
}

export function Quote({ children, name, role, className }: { children: ReactNode; name: string; role: string; className?: string }) {
  return (
    <figure className={cn("flex flex-col gap-5", className)}>
      <blockquote className="font-display font-semibold text-2xl leading-snug text-balance md:text-[1.75rem]">”{children}”</blockquote>
      <figcaption className="text-sm text-ink-muted">
        <span className="font-medium text-ink">{name}</span> · {role}
      </figcaption>
    </figure>
  );
}

/** En spalt med ett värdeerbjudande: rubrik, ingress och punkter. */
export function ValueColumn({
  eyebrow,
  title,
  lead,
  points,
  action,
  dark,
}: {
  eyebrow: string;
  title: string;
  lead: string;
  points: string[];
  action?: ReactNode;
  dark?: boolean;
}) {
  return (
    <article className={cn("flex flex-col gap-6 rounded-xl p-6 sm:p-8 md:p-10", dark ? "bg-forest-800 text-white" : "border border-line bg-surface")}>
      <span className={cn("eyebrow", dark && "text-white/60!")}>{eyebrow}</span>
      <div className="flex flex-col gap-3">
        <h3 className="font-display font-bold text-2xl leading-tight md:text-3xl">{title}</h3>
        <p className={cn("hidden leading-relaxed sm:block", dark ? "text-white/75" : "text-ink-muted")}>{lead}</p>
      </div>
      <ul className="flex flex-col gap-3">
        {points.map((p) => (
          <li key={p} className="flex gap-3">
            <Check className={cn("mt-1 size-4 shrink-0", dark ? "text-forest-300" : "text-forest-700")} aria-hidden />
            <span className={dark ? "text-white/90" : ""}>{p}</span>
          </li>
        ))}
      </ul>
      {action && <div className="mt-auto pt-2">{action}</div>}
    </article>
  );
}

/** Avslutande band med en uppmaning. Ligger sist på sidan och möter sidfoten utan mellanrum. */
export function CtaBand({ title, body, children }: { title: string; body: string; children: ReactNode }) {
  return (
    <section className="-mb-24 border-b border-white/10 bg-forest-900 text-white">
      <Container className="flex flex-col items-start gap-6 py-14 md:flex-row md:py-20 md:items-end md:justify-between">
        <div className="flex max-w-2xl flex-col gap-4">
          <h2 className="text-3xl leading-tight text-balance md:text-[2.5rem]">{title}</h2>
          <p className="text-lg leading-relaxed text-white/75">{body}</p>
        </div>
        <div className="flex flex-wrap gap-3">{children}</div>
      </Container>
    </section>
  );
}
