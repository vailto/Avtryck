"use client";

import { Building2, Eye, HeartHandshake, ShieldCheck } from "lucide-react";
import { companyById, organizationById } from "@/data/selectors";
import { useDemo, useDemoHydration, type Persona } from "@/data/store";
import type { Dataset } from "@/domain/types";

export function personaName(d: Dataset, p: Persona): string {
  switch (p.role) {
    case "visitor":
      return "Besökare";
    case "company":
      return companyById(d, p.companyId)?.name ?? "Företag";
    case "initiator":
      return organizationById(d, p.organizationId)?.name ?? "Initiativtagare";
    case "admin":
      return "Administratör";
  }
}

export const personaIcon = { visitor: Eye, company: Building2, initiator: HeartHandshake, admin: ShieldCheck };

/** Visar vem plattformen just nu visas som, likt ett inloggat konto. Rollen byts av guiden i varje steg. */
export function PersonaLabel() {
  const hydrated = useDemoHydration();
  const persona = useDemo((s) => s.persona);
  const dataset = useDemo((s) => s.dataset);
  if (!hydrated) return <span className="h-8 w-40" />;
  const Icon = personaIcon[persona.role];
  return (
    <span title="Rollen byts av guiden" className="flex items-center gap-2 rounded-full border border-line py-1 pr-3 pl-1 text-sm">
      <span className="grid size-7 place-items-center rounded-full bg-forest-800 text-white">
        <Icon className="size-3.5" aria-hidden />
      </span>
      <span className="font-medium text-ink">{personaName(dataset, persona)}</span>
    </span>
  );
}
