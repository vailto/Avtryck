import { ArrowRight, Check, ClipboardCheck, Coins, Leaf, Megaphone, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { valueAreas, type ValueAreaId } from "@/data/offer";
import { cn } from "@/lib/cn";

export const valueAreaIcon: Record<ValueAreaId, LucideIcon> = {
  economy: Coins,
  sustainability: Leaf,
  marketing: Megaphone,
  simplicity: ClipboardCheck,
};

/** De fyra kundvärdena som kort. `compact` visar bara rubrik och en mening, för presentationen. */
export function ValueAreaCards({ compact, className }: { compact?: boolean; className?: string }) {
  return (
    <ul className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-4", className)}>
      {valueAreas.map((a) => {
        const Icon = valueAreaIcon[a.id];
        return (
          <li key={a.id} className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-5">
            <Icon className="size-6 text-forest-700" aria-hidden />
            <h3 className="text-lg leading-snug font-semibold">{a.title}</h3>
            <p className="hidden text-sm leading-relaxed text-ink-muted sm:block">{a.body}</p>
            {!compact && (
              <ul className="flex flex-col gap-1.5 border-t border-line pt-3">
                {a.points.map((p) => (
                  <li key={p} className="flex gap-2 text-sm">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-forest-700" aria-hidden />
                    {p}
                  </li>
                ))}
              </ul>
            )}
            <Link href={a.href} className="mt-auto inline-flex items-center gap-1 pt-1 text-sm font-medium text-forest-700 hover:underline">
              {a.linkLabel} <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
