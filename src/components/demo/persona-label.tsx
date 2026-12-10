"use client";

import { Building2, ChevronDown, Eye, HeartHandshake, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { companyById, companyPath, organizationById, organizationPath } from "@/data/selectors";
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

/** Rollens egna sidor, som i ett inloggat konto. */
function accountLinks(p: Persona): { href: string; label: string }[] {
  switch (p.role) {
    case "company":
      return [
        { href: "/foretag", label: "Er översikt" },
        { href: "/foretag/material", label: "Marknadsföringsmaterial" },
        { href: "/foretag/hallbarhetsrapport", label: "Hållbarhetsrapport" },
        { href: "/foretag/employer-branding", label: "Employer branding" },
        { href: companyPath(p.companyId), label: "Offentlig profil" },
      ];
    case "initiator":
      return [
        { href: "/initiativtagare", label: "Projektportal" },
        { href: "/initiativtagare/ansok", label: "Sök finansiering" },
        { href: organizationPath(p.organizationId), label: "Föreningens profil" },
      ];
    case "admin":
      return [{ href: "/admin", label: "Administration" }];
    case "visitor":
      return [];
  }
}

/** Kontot uppe till höger: vem plattformen visas som och rollens egna sidor. Rollen byts av guiden. */
export function PersonaLabel() {
  const hydrated = useDemoHydration();
  const persona = useDemo((s) => s.persona);
  const dataset = useDemo((s) => s.dataset);
  if (!hydrated) return <span className="h-9 w-40" />;
  const Icon = personaIcon[persona.role];
  const links = accountLinks(persona);
  const label = (
    <span title="Rollen byts av guiden" className="flex min-w-0 items-center gap-2">
      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-forest-800 text-white">
        <Icon className="size-3.5" aria-hidden />
      </span>
      <span className="max-w-[7.5rem] truncate font-medium text-ink sm:max-w-none">{personaName(dataset, persona)}</span>
    </span>
  );
  if (links.length === 0) return <span className="flex items-center rounded-full border border-line py-1 pr-3 pl-1 text-sm">{label}</span>;
  return (
    <details className="group relative min-w-0 text-sm">
      <summary className="flex min-w-0 cursor-pointer list-none items-center gap-1.5 rounded-full border border-line py-1 pr-2.5 pl-1 hover:bg-sand-100 [&::-webkit-details-marker]:hidden">
        {label}
        <ChevronDown className="size-4 text-ink-muted transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <ul className="absolute right-0 z-40 mt-2 flex w-56 flex-col rounded-lg border border-line bg-surface p-1.5 shadow-soft">
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              onClick={(e) => e.currentTarget.closest("details")?.removeAttribute("open")}
              className="block rounded-md px-3 py-2 hover:bg-sand-100"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
