"use client";

import { useDemo, useDemoHydration } from "./store";

/** Samlad åtkomst till demons data för klientkomponenter. */
export function useDemoData() {
  const hydrated = useDemoHydration();
  const dataset = useDemo((s) => s.dataset);
  const today = useDemo((s) => s.today);
  const persona = useDemo((s) => s.persona);
  return { hydrated, dataset, today, persona };
}
