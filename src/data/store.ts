"use client";

/**
 * Demons tillstånd i webbläsaren. Datamängden genereras ur seed-data och
 * ändringar sparas i localStorage tills demon återställs.
 */
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { useEffect, useSyncExternalStore } from "react";
import { createSponsorship } from "@/domain/funding";
import type { Dataset } from "@/domain/types";
import { DEMO_TODAY, MAIN_COMPANY_ID } from "./seed/catalog";
import { generateDataset } from "./seed/generate";
import { companyById, projectById } from "./selectors";

export type Persona =
  | { role: "visitor" }
  | { role: "company"; companyId: string }
  | { role: "initiator"; organizationId: string }
  | { role: "admin" };

interface DemoState {
  dataset: Dataset;
  persona: Persona;
  today: string;
  /** Räknare för id:n som skapas under demon. */
  seq: number;
  setPersona: (persona: Persona) => void;
  sponsor: (projectId: string, tierId: string) => { ok: true } | { ok: false; message: string };
  reset: () => void;
}

const STORAGE_KEY = "avtryck-demo";
const STORAGE_VERSION = 1;

function initialState() {
  return {
    dataset: generateDataset(),
    persona: { role: "company", companyId: MAIN_COMPANY_ID } as Persona,
    today: DEMO_TODAY,
    seq: 0,
  };
}

export const useDemo = create<DemoState>()(
  persist(
    (set, get) => ({
      ...initialState(),
      setPersona: (persona) => set({ persona }),
      sponsor: (projectId, tierId) => {
        const { dataset, persona, today } = get();
        if (persona.role !== "company") return { ok: false, message: "Välj ett företag för att backa projektet." };
        const project = projectById(dataset, projectId);
        const company = companyById(dataset, persona.companyId);
        if (!project || !company) return { ok: false, message: "Projektet eller företaget hittades inte." };
        let seq = get().seq;
        const newId = (prefix: string) => `${prefix}-demo-${++seq}`;
        try {
          const out = createSponsorship({
            project,
            tierId,
            companyId: company.id,
            companyName: company.name,
            sponsorships: dataset.sponsorships,
            transactions: dataset.transactions,
            now: today,
            newId,
          });
          set({
            seq,
            dataset: {
              ...dataset,
              sponsorships: [...dataset.sponsorships, ...out.sponsorships],
              transactions: [...dataset.transactions, ...out.transactions],
              events: [...dataset.events, ...out.events],
            },
          });
          return { ok: true };
        } catch (e) {
          return { ok: false, message: (e as Error).message };
        }
      },
      reset: () => set(initialState()),
    }),
    {
      name: STORAGE_KEY,
      version: STORAGE_VERSION,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => ({ dataset: s.dataset, persona: s.persona, today: s.today, seq: s.seq }),
    },
  ),
);

/** Läser sparat demotillstånd efter första renderingen för att undvika hydreringsfel. */
const subscribeHydration = (cb: () => void) => useDemo.persist.onFinishHydration(cb);

export function useDemoHydration(): boolean {
  useEffect(() => {
    if (!useDemo.persist.hasHydrated()) void useDemo.persist.rehydrate();
  }, []);
  return useSyncExternalStore(subscribeHydration, () => useDemo.persist.hasHydrated(), () => false);
}
