import { BadgeCheck } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Stat } from "@/components/ui/stat";

/** Gemensam topp för förenings- och företagsprofiler. */
export function ProfileHeader({
  eyebrow,
  name,
  initials,
  description,
  meta,
  verified,
  stats,
}: {
  eyebrow: string;
  name: string;
  initials: string;
  description: string;
  meta: string[];
  verified?: string;
  stats: { value: React.ReactNode; label: string }[];
}) {
  return (
    <section className="border-b border-line bg-surface">
      <Container className="flex flex-col gap-8 py-12">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <span className="grid size-16 shrink-0 place-items-center rounded-lg bg-forest-800 text-xl font-semibold text-white" aria-hidden>
            {initials}
          </span>
          <div className="flex max-w-3xl flex-col gap-2">
            <span className="eyebrow">{eyebrow}</span>
            <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">{name}</h1>
            <p className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-ink-muted">
              {meta.map((m) => (
                <span key={m}>{m}</span>
              ))}
              {verified && (
                <span className="flex items-center gap-1 text-forest-700">
                  <BadgeCheck className="size-4" aria-hidden /> {verified}
                </span>
              )}
            </p>
            <p className="mt-2 leading-relaxed text-ink-muted">{description}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-6 border-t border-line pt-6 md:grid-cols-4">
          {stats.map((s) => (
            <Stat key={s.label} value={s.value} label={s.label} />
          ))}
        </div>
      </Container>
    </section>
  );
}

export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter((w) => /^[A-ZÅÄÖ]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
}
