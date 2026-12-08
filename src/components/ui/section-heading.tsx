import type { ReactNode } from "react";

export function SectionHeading({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      {children && <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">{children}</p>}
    </div>
  );
}
