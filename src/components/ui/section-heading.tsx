import type { ReactNode } from "react";

export function SectionHeading({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2 className="text-2xl tracking-tight">{title}</h2>
      {/* Ingressen visas från surfplattebredd. Mobilen ger överblick, detaljerna finns på större skärmar. */}
      {children && <p className="hidden max-w-2xl text-sm leading-relaxed text-ink-muted sm:block">{children}</p>}
    </div>
  );
}
