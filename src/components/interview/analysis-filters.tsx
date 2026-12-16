"use client";

import { X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { GEOGRAPHIES, INDUSTRIES, ROLES } from "@/domain/interview/guide";
import { BUDGET_OPTIONS, DECISION_FILTER, SIZE_BUCKETS, filterInterviews, isCurrentTemplate, type AnalysisFilters } from "@/domain/interview/insights";
import { cn } from "@/lib/cn";
import { api, type StoredInterview } from "./api";

/** Hämtar alla intervjuer en gång; filtreringen sker sedan direkt i webbläsaren. */
export function useAllInterviews() {
  const [items, setItems] = useState<StoredInterview[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    api
      .list()
      .then(setItems)
      .catch(() => setError("Kunde inte hämta intervjuerna."));
  }, []);
  return { items, error };
}

export function useFilteredInterviews() {
  const { items, error } = useAllInterviews();
  const [filters, setFilters] = useState<AnalysisFilters>({});
  const filtered = useMemo(() => (items ? filterInterviews(items, filters) : []), [items, filters]);
  // Intervjuer från den första mallen räknas inte här, men visas som antal.
  const current = useMemo(() => (items ? items.filter(isCurrentTemplate) : null), [items]);
  const legacy = items && current ? items.length - current.length : 0;
  return { items: current, legacy, error, filters, setFilters, filtered };
}

const selectClass =
  "h-11 rounded-lg border border-line-strong bg-surface px-3 text-sm text-ink focus:border-forest-500 focus:outline-none focus:ring-2 focus:ring-forest-100";

export function FilterBar({ filters, onChange, total, shown, legacy = 0 }: { filters: AnalysisFilters; onChange: (f: AnalysisFilters) => void; total: number; shown: number; legacy?: number }) {
  const set = (k: keyof AnalysisFilters, v: string | boolean) => onChange({ ...filters, [k]: v || undefined });
  const active = Object.entries(filters).some(([k, v]) => k !== "includeInProgress" && v);
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4">
      <div className="flex flex-wrap items-center gap-2">
        <select className={selectClass} value={filters.industry ?? ""} onChange={(e) => set("industry", e.target.value)} aria-label="Bransch">
          <option value="">Alla branscher</option>
          {INDUSTRIES.map((i) => (
            <option key={i}>{i}</option>
          ))}
        </select>
        <select className={selectClass} value={filters.size ?? ""} onChange={(e) => set("size", e.target.value)} aria-label="Företagsstorlek">
          <option value="">Alla storlekar</option>
          {SIZE_BUCKETS.map((b) => (
            <option key={b.id} value={b.id}>
              {b.label}
            </option>
          ))}
        </select>
        <select className={selectClass} value={filters.budget ?? ""} onChange={(e) => set("budget", e.target.value)} aria-label="Sponsring per år">
          <option value="">Alla belopp</option>
          {BUDGET_OPTIONS.map((b) => (
            <option key={b.id} value={b.id}>
              {b.label}
            </option>
          ))}
        </select>
        <select className={selectClass} value={filters.role ?? ""} onChange={(e) => set("role", e.target.value)} aria-label="Befattning">
          <option value="">Alla befattningar</option>
          {ROLES.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
        <select className={selectClass} value={filters.geography ?? ""} onChange={(e) => set("geography", e.target.value)} aria-label="Geografiskt område">
          <option value="">Alla geografier</option>
          {GEOGRAPHIES.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
        <select className={selectClass} value={filters.decision ?? ""} onChange={(e) => set("decision", e.target.value)} aria-label="Senaste beslutet">
          <option value="">Alla typer av beslut</option>
          {DECISION_FILTER.map((r) => (
            <option key={r.id} value={r.id}>
              {r.label}
            </option>
          ))}
        </select>
        <select className={selectClass} value={filters.source ?? ""} onChange={(e) => set("source", e.target.value)} aria-label="Källa">
          <option value="">Intervjuer och enkäter</option>
          <option value="interview">Bara intervjuer</option>
          <option value="form">Bara enkäter</option>
        </select>
        <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg px-2 text-sm text-ink-muted">
          <input type="checkbox" className="size-4 accent-forest-800" checked={!!filters.includeInProgress} onChange={(e) => set("includeInProgress", e.target.checked)} />
          Ta med påbörjade
        </label>
        {active && (
          <button type="button" onClick={() => onChange({ includeInProgress: filters.includeInProgress })} className="inline-flex h-11 items-center gap-1 rounded-lg px-3 text-sm text-forest-700 hover:bg-forest-50">
            <X className="size-4" aria-hidden />
            Rensa filter
          </button>
        )}
      </div>
      <p className={cn("text-sm", active ? "text-forest-800" : "text-ink-muted")}>
        Visar <strong className="tabular">{shown}</strong> av {total} intervjuer{filters.includeInProgress ? " (genomförda och påbörjade)" : " (genomförda)"}.
        {legacy > 0 && ` ${legacy} ${legacy === 1 ? "intervju" : "intervjuer"} med den första mallen räknas inte här men finns i Excel-exporten.`}
      </p>
    </div>
  );
}
