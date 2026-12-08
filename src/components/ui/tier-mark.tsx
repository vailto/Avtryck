import type { SponsorshipTier } from "@/domain/types";
import { cn } from "@/lib/cn";

const toneClass: Record<SponsorshipTier["tone"], string> = {
  bronze: "bg-bronze",
  silver: "bg-silver",
  gold: "bg-gold",
  platinum: "bg-platinum",
  main: "bg-main",
};

/** Liten färgmarkering för sponsringsnivå. Färgen kompletteras alltid av nivåns namn. */
export function TierMark({ tone, name, className }: { tone: SponsorshipTier["tone"]; name: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-sm font-medium", className)}>
      <span aria-hidden className={cn("size-2.5 rotate-45 rounded-[1px]", toneClass[tone])} />
      {name}
    </span>
  );
}
