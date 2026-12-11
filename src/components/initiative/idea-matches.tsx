import { Landmark, Target } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ideaMatches } from "@/data/journey";
import { cn } from "@/lib/cn";

/** Förhandsvisning: mål som idén kan kopplas till och bidrag som kan sökas. Inget matchas på riktigt ännu. */
export function IdeaMatches({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-col gap-4 rounded-md border border-dashed border-line-strong p-4 text-sm", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-medium">Mål och bidrag</span>
        <Badge tone="outline">Kommer senare</Badge>
      </div>
      <p className="text-ink-muted">
        Avtryck kommer att föreslå vilka mål projektet kan kopplas till och vilka bidrag som går att söka vid sidan av sponsorerna. Exemplen nedan är
        inte kontrollerade mot projektet.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <span className="flex items-center gap-2 text-xs font-medium text-ink-muted">
            <Target className="size-3.5" aria-hidden /> Mål
          </span>
          <ul className="flex flex-col gap-1.5">
            {ideaMatches.goals.map((g) => (
              <li key={g.label} className="flex flex-col">
                <span>{g.label}</span>
                <span className="text-xs text-ink-subtle">{g.note}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-2">
          <span className="flex items-center gap-2 text-xs font-medium text-ink-muted">
            <Landmark className="size-3.5" aria-hidden /> Bidrag att undersöka
          </span>
          <ul className="flex flex-col gap-1.5">
            {ideaMatches.grants.map((g) => (
              <li key={g.label} className="flex flex-col">
                <span>{g.label}</span>
                <span className="text-xs text-ink-subtle">{g.note}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
