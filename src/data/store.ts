"use client";

/**
 * Demons tillstånd i webbläsaren. Datamängden genereras ur seed-data och
 * ändringar sparas i localStorage tills demon återställs.
 */
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { useEffect, useSyncExternalStore } from "react";
import { addDays, changeExecutionStatus, markMilestone, publishUpdate, reportImpact } from "@/domain/execution";
import {
  activeSponsorships,
  addStretchGoal,
  checkSponsorship,
  closeCampaign,
  closeFundingEarly,
  createSponsorship,
  fundingSnapshot,
  fundingTargets,
} from "@/domain/funding";
import type { Role } from "@/domain/status";
import { decideReview, resubmit, validateApplication, type ApplicationInput, type ReviewDecision } from "@/domain/application";
import type { Dataset, ExecutionStatus, ImpactMeasurement, Project, ProjectEvent, Review, ReviewCheckId, Sponsorship, Transaction } from "@/domain/types";
import { projectFromApplication } from "./application";
import { kr } from "@/domain/money";
import { DEMO_TODAY, MAIN_COMPANY_ID, MAIN_PROJECT_ID } from "./seed/catalog";
import { generateDataset } from "./seed/generate";
import { companyById, matchScore, projectById } from "./selectors";

export type Persona = { role: "visitor" } | { role: "company"; companyId: string } | { role: "initiator"; organizationId: string } | { role: "admin" };

interface DemoState {
  dataset: Dataset;
  persona: Persona;
  today: string;
  /** Räknare för id:n som skapas under demon. */
  seq: number;
  /** Besökaren har sett välkomstvyn. */
  welcomed: boolean;
  /** Vald rundtur i guiden, om den inte följer rollen (t.ex. investerarvisningen). */
  tourId: string | null;
  /** Var i rundturen besökaren är, eftersom flera steg kan ligga på samma sida. */
  tourStep: number;
  /** Guiden är utfälld (sparas inte). */
  guideOpen: boolean;
  /** Steget i demoflödet som besökaren har startat själv, eller null när flödet inte är igång. */
  flowStep: number | null;
  setPersona: (persona: Persona) => void;
  setWelcomed: (welcomed: boolean) => void;
  setTourId: (tourId: string | null) => void;
  setTourStep: (step: number) => void;
  setGuideOpen: (open: boolean) => void;
  setFlowStep: (step: number | null) => void;
  sponsor: (projectId: string, tierId: string) => Result;
  publishUpdate: (projectId: string, title: string, body: string) => Result;
  closeFunding: (projectId: string) => Result;
  changeStatus: (projectId: string, to: ExecutionStatus, role?: Role) => Result;
  markMilestone: (projectId: string, milestoneId: string) => Result;
  reportImpact: (projectId: string, values: Record<string, number>) => Result;
  advanceDays: (days: number) => void;
  /** Demoscenario: låter en insamling löpa ut i dag, med de konsekvenser villkoren anger. */
  expireCampaign: (projectId: string) => Result;
  /** Demoscenario: fyller på med sponsorer tills målet är nått, eller över målet med en viss andel. */
  fillToGoal: (projectId: string, ratio?: number) => Result;
  /** Föreningen skickar in en ny projektansökan. Returnerar projektets slug. */
  submitApplication: (input: ApplicationInput) => Result & { slug?: string };
  /** Föreningen lägger till en nivå. Nivåns totala belopp i hela kronor, netto. */
  addStretchGoal: (projectId: string, name: string, description: string, totalKr: number) => Result;
  resubmitApplication: (projectId: string) => Result;
  decideReview: (projectId: string, decision: ReviewDecision, checks: Review["checks"], comment: string) => Result;
  /** Demoscenario: tar projektet hela vägen till färdigställt med rapporterade resultat. */
  fastForwardToCompleted: (projectId: string) => Result;
  /**
   * Sätter huvudprojektet i det läge ett steg i rundturen kräver. Går det bakåt byggs demodatan om från början
   * och spelas fram igen, så att Nordviks bidrag alltid räknas en gång.
   */
  ensureTourStage: (stage: TourStage) => Result & { changed?: TourStage };
  reset: () => void;
}

export type Result = { ok: true } | { ok: false; message: string };

interface Patch {
  project?: Project;
  newProject?: Project;
  review?: Review;
  sponsorships?: Sponsorship[];
  transactions?: Transaction[];
  events?: ProjectEvent[];
  measurements?: ImpactMeasurement[];
}

function applyPatch(d: Dataset, p: Patch): Dataset {
  return {
    ...d,
    projects: [...(p.project ? d.projects.map((x) => (x.id === p.project!.id ? p.project! : x)) : d.projects), ...(p.newProject ? [p.newProject] : [])],
    reviews: p.review ? [...d.reviews.filter((r) => r.projectId !== p.review!.projectId), p.review] : d.reviews,
    sponsorships: p.sponsorships?.length ? [...d.sponsorships, ...p.sponsorships] : d.sponsorships,
    transactions: p.transactions?.length ? [...d.transactions, ...p.transactions] : d.transactions,
    events: p.events?.length ? [...d.events, ...p.events] : d.events,
    measurements: p.measurements?.length ? [...d.measurements, ...p.measurements] : d.measurements,
  };
}

/** Initiativtagarens uppdatering när huvudprojektet är invigt i rundturen. */
const MAIN_COMPLETION_UPDATE = {
  title: "Planen är invigd",
  body: "Grusplanen i bostadsområdet har fått konstgräs, dränering, bollstaket och två mål. Planen är öppen för alla, utan bokning, och barnen var där redan första eftermiddagen. Tack till de boende som var med från början och till alla partners som gjorde det möjligt.",
};

const STORAGE_KEY = "avtryck-demo";
/** Höj när seeden ändras. Annars visar webbläsare som redan besökt demon den gamla datan ur localStorage. */
const STORAGE_VERSION = 16;

function need<T>(x: T | undefined): T {
  if (x === undefined) throw new Error("Posten hittades inte");
  return x;
}

function initialState() {
  return {
    dataset: generateDataset(),
    persona: { role: "company", companyId: MAIN_COMPANY_ID } as Persona,
    today: DEMO_TODAY,
    seq: 0,
  };
}

/** Demoklockan flyttas fram vid varje statusbyte så att datumen i portal och rapport blir realistiska. */
const STATUS_LEAD_DAYS: Partial<Record<ExecutionStatus, number>> = { planning: 7, in_progress: 30, completed: 45, final_report_submitted: 14 };

/** Huvudprojektets läge i rundturen: före Nordvik, efter Nordviks bidrag, eller invigt. */
export type TourStage = "start" | "backed" | "completed";
const STAGE_ORDER: TourStage[] = ["start", "backed", "completed"];

export function tourStageOf(d: Dataset): TourStage {
  const p = projectById(d, MAIN_PROJECT_ID);
  if (p?.completedAt) return "completed";
  if (activeSponsorships(d.sponsorships, d.transactions).some((s) => s.projectId === MAIN_PROJECT_ID && s.companyId === MAIN_COMPANY_ID)) return "backed";
  return "start";
}

export const useDemo = create<DemoState>()(
  persist(
    (set, get) => {
      /** Kör en domänfunktion mot aktuell data och sparar resultatet, eller returnerar felet. */
      const run = (fn: (d: Dataset, today: string, newId: (prefix: string) => string) => Patch, leadDays = 0): Result => {
        const { dataset } = get();
        const today = addDays(get().today, leadDays);
        let seq = get().seq;
        const newId = (prefix: string) => `${prefix}-demo-${++seq}`;
        try {
          const patch = fn(dataset, today, newId);
          set({ seq, today, dataset: applyPatch(dataset, patch) });
          return { ok: true };
        } catch (e) {
          return { ok: false, message: (e as Error).message };
        }
      };
      return {
        ...initialState(),
        welcomed: false,
        tourId: null,
        tourStep: 0,
        guideOpen: false,
        flowStep: null,
        setPersona: (persona) => set({ persona }),
        setWelcomed: (welcomed) => set({ welcomed }),
        setTourId: (tourId) => set({ tourId, tourStep: 0 }),
        setTourStep: (tourStep) => set({ tourStep }),
        setGuideOpen: (guideOpen) => set({ guideOpen }),
        setFlowStep: (flowStep) => set({ flowStep }),
        sponsor: (projectId, tierId) => {
          const { persona } = get();
          if (persona.role !== "company") return { ok: false, message: "Välj ett företag för att backa projektet." };
          return run((d, today, newId) => {
            const project = need(projectById(d, projectId));
            const company = need(companyById(d, persona.companyId));
            return createSponsorship({
              project,
              tierId,
              companyId: company.id,
              companyName: company.name,
              sponsorships: d.sponsorships,
              transactions: d.transactions,
              now: today,
              newId,
            });
          });
        },
        publishUpdate: (projectId, title, body) =>
          run((d, today, newId) => ({ events: [publishUpdate({ project: need(projectById(d, projectId)), title, body, now: today, newId })] })),
        closeFunding: (projectId) =>
          run((d, today, newId) =>
            closeFundingEarly({ project: need(projectById(d, projectId)), sponsorships: d.sponsorships, transactions: d.transactions, now: today, newId }),
          ),
        changeStatus: (projectId, to, role = "initiator") =>
          run((d, today, newId) => changeExecutionStatus({ project: need(projectById(d, projectId)), to, role, now: today, newId }), STATUS_LEAD_DAYS[to] ?? 0),
        markMilestone: (projectId, milestoneId) =>
          run((d, today, newId) => markMilestone({ project: need(projectById(d, projectId)), milestoneId, now: today, newId }), 14),
        reportImpact: (projectId, values) =>
          run((d, today, newId) => reportImpact({ project: need(projectById(d, projectId)), values, now: today, newId }), 30),
        advanceDays: (days) => set({ today: addDays(get().today, days) }),
        expireCampaign: (projectId) =>
          run((d, today, newId) => {
            const p = need(projectById(d, projectId));
            if (!fundingSnapshot(p, d.transactions, today).isOpenForSponsoring) throw new Error("Insamlingen är redan avslutad.");
            const project: Project = { ...p, campaignClosesAt: addDays(today, -1), executionStatus: "cancelled" };
            const out = closeCampaign({ project, sponsorships: d.sponsorships, transactions: d.transactions, now: today, newId });
            if (out.events[0]?.title.includes("målet är nått")) throw new Error("Projektet har redan nått målet.");
            return { project, ...out };
          }),
        fillToGoal: (projectId, ratio = 1) =>
          run((d, today, newId) => {
            const project = need(projectById(d, projectId));
            const goal = Math.round(fundingTargets(project).goal.grossOre * ratio);
            const patch: Required<Pick<Patch, "sponsorships" | "transactions" | "events">> = { sponsorships: [], transactions: [], events: [] };
            const sponsorsNow = () => [...d.sponsorships, ...patch.sponsorships];
            const txNow = () => [...d.transactions, ...patch.transactions];
            const candidates = d.companies
              .filter((c) => c.id !== MAIN_COMPANY_ID && !d.sponsorships.some((s) => s.projectId === projectId && s.companyId === c.id))
              .sort((a, b) => matchScore(b, project) - matchScore(a, project) || a.name.localeCompare(b.name, "sv"));
            const tiers = [...project.tiers].sort((a, b) => b.amountOre - a.amountOre);
            for (const company of candidates) {
              const committed = fundingSnapshot(project, txNow(), today).committedOre;
              if (committed >= goal) break;
              const missing = goal - committed;
              const tier =
                tiers.find(
                  (t) =>
                    t.amountOre <= missing &&
                    checkSponsorship({ project, tierId: t.id, companyId: company.id, sponsorships: sponsorsNow(), transactions: txNow(), now: today }).ok,
                ) ??
                [...tiers]
                  .reverse()
                  .find(
                    (t) =>
                      checkSponsorship({ project, tierId: t.id, companyId: company.id, sponsorships: sponsorsNow(), transactions: txNow(), now: today }).ok,
                  );
              if (!tier) break;
              const out = createSponsorship({
                project,
                tierId: tier.id,
                companyId: company.id,
                companyName: company.name,
                sponsorships: sponsorsNow(),
                transactions: txNow(),
                now: today,
                newId,
              });
              patch.sponsorships.push(...out.sponsorships);
              patch.transactions.push(...out.transactions);
              patch.events.push(...out.events);
            }
            if (patch.sponsorships.length === 0) throw new Error("Projektet har redan nått den nivån eller tar inte emot fler sponsorer.");
            return patch;
          }),
        fastForwardToCompleted: (projectId) => {
          const steps: (() => Result)[] = [];
          const s = get();
          const project = projectById(s.dataset, projectId);
          if (!project) return { ok: false, message: "Projektet hittades inte." };
          const snap = fundingSnapshot(project, s.dataset.transactions, s.today);
          if (snap.isOpenForSponsoring && !snap.levelsReached.some((l) => l.kind === "goal")) steps.push(() => get().fillToGoal(projectId));
          if (snap.isOpenForSponsoring) steps.push(() => get().closeFunding(projectId));
          const order: ExecutionStatus[] = ["planning", "in_progress", "completed"];
          for (const to of order) {
            steps.push(() => {
              const p = projectById(get().dataset, projectId)!;
              if (order.indexOf(p.executionStatus as ExecutionStatus) >= order.indexOf(to) || p.completedAt) return { ok: true };
              if (to === "completed") {
                for (const m of projectById(get().dataset, projectId)!.milestones.slice(1, -1)) {
                  get().markMilestone(projectId, m.id);
                }
              }
              return get().changeStatus(projectId, to, "initiator");
            });
          }
          steps.push(() => {
            const p = projectById(get().dataset, projectId)!;
            if (get().dataset.measurements.some((m) => m.projectId === projectId)) return { ok: true };
            // Ytan blir den som byggdes enligt planen; övriga mått hamnar något över det förväntade.
            return get().reportImpact(
              projectId,
              Object.fromEntries(p.impactMetrics.map((m) => [m.id, m.key === "area_m2" ? m.expectedValue : Math.round(m.expectedValue * 1.08)])),
            );
          });
          for (const step of steps) {
            const res = step();
            if (!res.ok) return res;
          }
          return { ok: true };
        },
        addStretchGoal: (projectId, name, description, totalKr) =>
          run((d, today, newId) =>
            addStretchGoal({
              project: need(projectById(d, projectId)),
              name,
              description,
              netAmountOre: kr(totalKr),
              transactions: d.transactions,
              now: today,
              newId,
            }),
          ),
        submitApplication: (input) => {
          const { persona } = get();
          if (persona.role !== "initiator") return { ok: false, message: "Byt till en förening för att söka finansiering." };
          const errors = Object.values(validateApplication(input));
          if (errors.length) return { ok: false, message: errors[0]! };
          let slug = "";
          const res = run((d, today, newId) => {
            const project = projectFromApplication({ dataset: d, input, organizationId: persona.organizationId, now: today, newId });
            slug = project.slug;
            return { newProject: project, review: { projectId: project.id, checks: {} } };
          });
          return res.ok ? { ok: true, slug } : res;
        },
        resubmitApplication: (projectId) =>
          run((d) => {
            const project = resubmit({ project: need(projectById(d, projectId)), role: "initiator" });
            const old = d.reviews.find((r) => r.projectId === projectId);
            return {
              project,
              review: {
                projectId,
                checks: Object.fromEntries(Object.entries(old?.checks ?? {}).filter(([, v]) => v !== "needs_info")) as Partial<
                  Record<ReviewCheckId, "ok" | "needs_info" | "not_applicable">
                >,
                comment: old?.comment,
              },
            };
          }),
        decideReview: (projectId, decision, checks, comment) =>
          run((d, today, newId) => {
            const project = need(projectById(d, projectId));
            const prev = d.reviews.find((r) => r.projectId === projectId) ?? { projectId, checks: {} };
            return decideReview({ project, review: { ...prev, checks, comment }, decision, role: "admin", now: today, newId });
          }),
        ensureTourStage: (stage) => {
          const now = tourStageOf(get().dataset);
          if (now === stage) return { ok: true };
          const persona = get().persona;
          if (STAGE_ORDER.indexOf(stage) < STAGE_ORDER.indexOf(now)) {
            const { dataset, today, seq } = initialState();
            set({ dataset, today, seq });
          }
          if (stage !== "start" && tourStageOf(get().dataset) === "start") {
            set({ persona: { role: "company", companyId: MAIN_COMPANY_ID } });
            const res = get().sponsor(MAIN_PROJECT_ID, `${MAIN_PROJECT_ID}-main`);
            set({ persona });
            if (!res.ok) return res;
          }
          if (stage === "completed" && tourStageOf(get().dataset) !== "completed") {
            const res = get().fastForwardToCompleted(MAIN_PROJECT_ID);
            if (!res.ok) return res;
            // Föreningen berättar en gång vad som genomförts. Varje sponsor får det i sin sammanställning.
            const told = get().publishUpdate(MAIN_PROJECT_ID, MAIN_COMPLETION_UPDATE.title, MAIN_COMPLETION_UPDATE.body);
            if (!told.ok) return told;
          }
          return { ok: true, changed: stage };
        },
        reset: () => set(initialState()),
      };
    },
    {
      name: STORAGE_KEY,
      version: STORAGE_VERSION,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      migrate: () => initialState(),
      partialize: (s) => ({
        dataset: s.dataset,
        persona: s.persona,
        today: s.today,
        seq: s.seq,
        welcomed: s.welcomed,
        tourId: s.tourId,
        tourStep: s.tourStep,
        guideOpen: s.guideOpen,
        flowStep: s.flowStep,
      }),
    },
  ),
);

/** Läser sparat demotillstånd efter första renderingen för att undvika hydreringsfel. */
const subscribeHydration = (cb: () => void) => useDemo.persist.onFinishHydration(cb);

export function useDemoHydration(): boolean {
  useEffect(() => {
    if (!useDemo.persist.hasHydrated()) void useDemo.persist.rehydrate();
  }, []);
  return useSyncExternalStore(
    subscribeHydration,
    () => useDemo.persist.hasHydrated(),
    () => false,
  );
}
