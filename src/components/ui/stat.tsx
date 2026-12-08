import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** En nyckelsiffra med etikett. Siffran ska alltid vara framräknad ur data. */
export function Stat({ value, label, hint, className, size = "md" }: { value: ReactNode; label: string; hint?: string; className?: string; size?: "md" | "lg" }) {
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <span className={cn("tabular font-semibold tracking-tight text-ink", size === "lg" ? "text-4xl" : "text-2xl")}>{value}</span>
      <span className="text-sm text-ink-muted">{label}</span>
      {hint && <span className="text-xs text-ink-subtle">{hint}</span>}
    </div>
  );
}
