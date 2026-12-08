"use client";

import { FlaskConical, RotateCcw, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { exampleApplication } from "@/data/application";
import { MAIN_COMPANY_ID, MAIN_PROJECT_ID } from "@/data/seed/catalog";
import { useDemo, useDemoHydration, type Persona } from "@/data/store";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";
import { personaIcon, personaName } from "./persona-label";

/**
 * Demoläge: växla roll, kör scenarier och återställ. Hålls visuellt åtskilt från produkten
 * (mörk panel med tydlig etikett) så att det inte kan förväxlas med riktiga funktioner.
 */
export function DemoPanel() {
  const hydrated = useDemoHydration();
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const { dataset, persona, today, setPersona, reset } = useDemo();
  const store = useDemo.getState;
  const scenarios = [
    {
      label: "Nordvik backar som Main Partner",
      done: "Nordvik Fastigheter backar fotbollsprojektet som Main Partner och tar det över målet.",
      run: () => {
        setPersona({ role: "company", companyId: MAIN_COMPANY_ID });
        return store().sponsor(MAIN_PROJECT_ID, `${MAIN_PROJECT_ID}-main`);
      },
    },
    {
      label: "Kvarnbacken lägger till ett extramål",
      done: "Extramålet Belysning syns nu på projektsidan och sponsorerna har fått en uppdatering.",
      run: () =>
        store().addStretchGoal(MAIN_PROJECT_ID, "Belysning", "LED-belysning som gör planen spelbar året runt, även kvällstid.", 180_000),
    },
    {
      label: "Fler företag ansluter över målet",
      done: "Fler företag har anslutit. Insamlingen ligger över målet och projektet får en större budget.",
      run: () => store().fillToGoal(MAIN_PROJECT_ID, 1.15),
    },
    {
      label: "Snabbspola till färdigställt",
      done: "Projektet är byggt, invigt och har rapporterat sina resultat. Materialet finns i Nordviks bibliotek.",
      run: () => store().fastForwardToCompleted(MAIN_PROJECT_ID),
    },
  ];
  const moreScenarios = [
    {
      label: "Kvarnbacken skickar in en ansökan",
      done: "En ny ansökan väntar på granskning. Byt till Administratör för att granska den.",
      run: () => {
        setPersona({ role: "initiator", organizationId: "o-kvarnbacken" });
        const res = store().submitApplication(exampleApplication);
        return res.ok ? res : { ok: false as const, message: res.message };
      },
    },
    {
      label: "Underfinansiering: Råslätt stängs",
      done: "Insamlingen för Grönare skolgård på Råslätt stängdes under målet. Utfästelserna har hävts.",
      run: () => store().expireCampaign("p-skolgard-raslatt"),
    },
  ];

  if (!hydrated) return null;

  const personas: Persona[] = [
    { role: "visitor" },
    { role: "company", companyId: MAIN_COMPANY_ID },
    { role: "initiator", organizationId: "o-kvarnbacken" },
    { role: "admin" },
  ];
  const otherCompanies = dataset.companies.filter((c) => c.id !== MAIN_COMPANY_ID);
  const isActive = (p: Persona) => JSON.stringify(p) === JSON.stringify(persona);

  const flash = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 4000);
  };

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3 print:hidden">
      {open && (
        <section aria-label="Demoläge" className="max-h-[calc(100dvh-6rem)] w-80 overflow-y-auto rounded-lg bg-ink p-5 text-sm text-white/80 shadow-soft">
          <header className="mb-4 flex items-center justify-between">
            <span className="eyebrow text-white/60!">Demoläge</span>
            <button onClick={() => setOpen(false)} aria-label="Stäng demopanelen" className="rounded p-1 hover:bg-white/10">
              <X className="size-4" />
            </button>
          </header>

          <h3 className="mb-2 font-medium text-white">Visa som</h3>
          <ul className="mb-3 flex flex-col gap-1">
            {personas.map((p) => {
              const Icon = personaIcon[p.role];
              return (
                <li key={JSON.stringify(p)}>
                  <button
                    onClick={() => setPersona(p)}
                    className={cn("flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left hover:bg-white/10", isActive(p) && "bg-white/15 text-white")}
                  >
                    <Icon className="size-4 opacity-70" aria-hidden />
                    {personaName(dataset, p)}
                  </button>
                </li>
              );
            })}
          </ul>
          <label className="mb-5 flex flex-col gap-1.5">
            <span className="text-xs text-white/60">Annat företag</span>
            <select
              className="rounded-md border border-white/15 bg-white/5 px-2.5 py-2 text-white"
              value={persona.role === "company" && persona.companyId !== MAIN_COMPANY_ID ? persona.companyId : ""}
              onChange={(e) => e.target.value && setPersona({ role: "company", companyId: e.target.value })}
            >
              <option value="">Välj företag…</option>
              {otherCompanies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <h3 className="mb-2 font-medium text-white">Fotbollsprojektet</h3>
          <div className="mb-5 flex flex-col gap-1.5">
            {scenarios.map((sc) => (
              <button
                key={sc.label}
                className="rounded-md border border-white/15 px-2.5 py-2 text-left hover:bg-white/10"
                onClick={() => {
                  const res = sc.run();
                  flash(res.ok ? sc.done : res.message);
                }}
              >
                {sc.label}
              </button>
            ))}
          </div>

          <h3 className="mb-2 font-medium text-white">Fler scenarier</h3>
          <div className="mb-5 flex flex-col gap-1.5">
            {moreScenarios.map((sc) => (
              <button
                key={sc.label}
                className="rounded-md border border-white/15 px-2.5 py-2 text-left hover:bg-white/10"
                onClick={() => {
                  const res = sc.run();
                  flash(res.ok ? sc.done : res.message);
                }}
              >
                {sc.label}
              </button>
            ))}
            <p className="pt-1 text-xs text-white/50">Demodatum: {formatDate(today)}</p>
          </div>

          <Button
            variant="inverted"
            size="sm"
            className="w-full"
            onClick={() => {
              reset();
              flash("Demon är återställd till ursprungsläget.");
            }}
          >
            <RotateCcw /> Återställ demo
          </Button>
          {notice && <p role="status" className="mt-3 text-xs text-white">{notice}</p>}
          <p className="mt-4 text-xs leading-relaxed text-white/40">All data är fiktiv. Ändringar sparas bara i den här webbläsaren.</p>
        </section>
      )}
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-medium text-white shadow-soft hover:bg-black"
        aria-expanded={open}
      >
        <FlaskConical className="size-4" aria-hidden /> Demoläge
      </button>
    </div>
  );
}
