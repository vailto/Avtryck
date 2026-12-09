"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Container } from "@/components/layout/container";
import { ProjectCard } from "@/components/project/project-card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { categoryName, companyById, matchScore, projectSummary, publishedProjects, regions } from "@/data/selectors";
import { FEATURED_SMALL_PROJECT_ID } from "@/data/seed/catalog";
import { useDemoData } from "@/data/use-demo-data";
import type { CategoryId } from "@/domain/types";
import { cn } from "@/lib/cn";

type StatusFilter = "all" | "open" | "almost" | "completed" | "upcoming";
type Sort = "recommended" | "newest" | "ending" | "largest";

const statusTabs: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "Alla" },
  { id: "open", label: "Pågående insamling" },
  { id: "almost", label: "Nära grundnivån" },
  { id: "completed", label: "Genomförda" },
  { id: "upcoming", label: "Kommande" },
];

export function Discover() {
  const { hydrated, dataset, today, persona } = useDemoData();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryId | "all">("all");
  const [region, setRegion] = useState("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [sort, setSort] = useState<Sort>("recommended");

  const company = persona.role === "company" ? companyById(dataset, persona.companyId) : undefined;

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = publishedProjects(dataset)
      .map((p) => projectSummary(dataset, p, today))
      .filter(({ project: p, funding: f, organization: o }) => {
        if (category !== "all" && p.categoryId !== category) return false;
        if (region !== "all" && p.location.region !== region) return false;
        if (status === "open" && !f.isOpenForSponsoring) return false;
        if (status === "almost" && !(f.isOpenForSponsoring && f.ratioToGoal >= 0.75 && f.ratioToGoal < 1)) return false;
        if (status === "completed" && !p.completedAt) return false;
        if (status === "upcoming" && f.status !== "upcoming") return false;
        if (q) {
          const hay = [p.name, p.shortDescription, p.location.municipality, p.location.area, o?.name, categoryName(dataset, p.categoryId)]
            .join(" ")
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sort === "newest") return b.project.campaignOpensAt.localeCompare(a.project.campaignOpensAt);
        if (sort === "ending") {
          const rank = (s: typeof a) => (s.funding.isOpenForSponsoring ? s.funding.daysLeft : 10_000);
          return rank(a) - rank(b);
        }
        if (sort === "largest") return b.funding.committedOre - a.funding.committedOre;
        // Rekommenderat: pågående först, sedan matchning mot företaget, sedan finansieringsgrad.
        const open = (s: typeof a) => (s.funding.isOpenForSponsoring ? 1 : s.funding.status === "upcoming" ? 0.5 : 0);
        const match = (s: typeof a) => (company ? matchScore(company, s.project) : 0);
        return open(b) - open(a) || match(b) - match(a) || b.funding.ratioToGoal - a.funding.ratioToGoal;
      });
    // I standardsorteringen står ett mindre initiativ bredvid det första, större projektet, så att båda syns direkt.
    const featured = sorted.findIndex((s) => s.project.id === FEATURED_SMALL_PROJECT_ID);
    if (sort === "recommended" && featured > 1) sorted.splice(1, 0, ...sorted.splice(featured, 1));
    return sorted;
  }, [dataset, today, query, category, region, status, sort, company]);

  const reset = () => {
    setQuery("");
    setCategory("all");
    setRegion("all");
    setStatus("all");
  };

  return (
    <div className={hydrated ? "" : "opacity-0"}>
      <section className="border-b border-line">
        <Container className="flex flex-col gap-8 pt-14 pb-8">
          <div className="flex flex-col gap-3">
            <span className="eyebrow">Upptäck projekt</span>
            <h1 className="text-4xl tracking-tight">Hitta ett projekt att lämna avtryck i</h1>
            <p className="max-w-2xl text-ink-muted">
              Alla projekt är granskade av Avtryck och har en tydlig budget, en ansvarig initiativtagare och mätbar samhällsnytta.
            </p>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-3 md:flex-row">
              <label className="relative flex-1">
                <span className="sr-only">Sök projekt</span>
                <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-subtle" aria-hidden />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Sök på projekt, ort eller förening"
                  className="h-11 w-full rounded-md border border-line-strong bg-surface pr-3 pl-10 text-sm placeholder:text-ink-subtle"
                />
              </label>
              <label className="flex items-center gap-2">
                <span className="sr-only">Region</span>
                <select
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="h-11 w-full rounded-md border border-line-strong bg-surface px-3 text-sm md:w-52"
                >
                  <option value="all">Alla regioner</option>
                  {regions(dataset).map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-2">
                <span className="sr-only">Sortering</span>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as Sort)}
                  className="h-11 w-full rounded-md border border-line-strong bg-surface px-3 text-sm md:w-52"
                >
                  <option value="recommended">{company ? "Rekommenderat för er" : "Rekommenderat"}</option>
                  <option value="ending">Minst tid kvar</option>
                  <option value="newest">Nyast</option>
                  <option value="largest">Störst insamlat</option>
                </select>
              </label>
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Kategori">
              {[{ id: "all" as const, name: "Alla kategorier" }, ...dataset.categories].map((c) => (
                <button
                  key={c.id}
                  onClick={() => setCategory(c.id)}
                  aria-pressed={category === c.id}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                    category === c.id ? "border-forest-800 bg-forest-800 text-white" : "border-line-strong bg-surface text-ink-muted hover:text-ink",
                  )}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <div className="-mb-8 flex gap-6 overflow-x-auto text-sm" role="tablist" aria-label="Projektstatus">
            {statusTabs.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={status === t.id}
                onClick={() => setStatus(t.id)}
                className={cn(
                  "border-b-2 pb-3 whitespace-nowrap",
                  status === t.id ? "border-forest-800 font-medium text-ink" : "border-transparent text-ink-muted hover:text-ink",
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </Container>
      </section>

      <Container className="flex flex-col gap-6 py-10">
        <p className="text-sm text-ink-muted" aria-live="polite">
          {results.length} {results.length === 1 ? "projekt" : "projekt"}
        </p>
        {results.length === 0 ? (
          <EmptyState
            title="Inga projekt matchar din sökning"
            action={
              <Button variant="secondary" size="sm" onClick={reset}>
                Rensa filter
              </Button>
            }
          >
            Prova en annan kategori eller region.
          </EmptyState>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((s) => (
              <ProjectCard
                key={s.project.id}
                summary={s}
                categoryLabel={categoryName(dataset, s.project.categoryId)}
                highlight={company && s.funding.isOpenForSponsoring && matchScore(company, s.project) >= 2 ? "Matchar era områden" : undefined}
              />
            ))}
          </div>
        )}
      </Container>
    </div>
  );
}
