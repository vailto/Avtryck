"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useDemo, type Persona } from "@/data/store";
import { useDemoData } from "@/data/use-demo-data";

/**
 * Visar innehållet som rätt roll. Har besökaren en annan roll byts den till `fallback`,
 * så att rollen följer sidan man går till i menyn (Nordviks sidor visas som Nordvik och så vidare).
 */
export function RequirePersona({
  role,
  fallback,
  children,
}: {
  role: Persona["role"];
  fallback: Persona;
  /** Används inte längre: rollen byts direkt i stället för att visa en tom sida. */
  title?: string;
  children: ReactNode;
}) {
  const { hydrated, persona } = useDemoData();
  const setPersona = useDemo((s) => s.setPersona);
  // Rollen byts bara när sidan öppnas. Byter något annat roll medan sidan lämnas (menyn, demoflödet) ska sidan inte byta tillbaka.
  const checked = useRef(false);
  useEffect(() => {
    if (!hydrated || checked.current) return;
    checked.current = true;
    if (persona.role !== role) setPersona(fallback);
  }, [hydrated, persona.role, role, fallback, setPersona]);
  if (!hydrated || persona.role !== role) return <div className="min-h-screen" />;
  return <>{children}</>;
}
