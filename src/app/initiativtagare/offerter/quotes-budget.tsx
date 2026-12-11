"use client";

import { AlertTriangle, ArrowRight, Check, Plus, RotateCcw, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { RequirePersona } from "@/components/demo/require-persona";
import { IdeaMatches } from "@/components/initiative/idea-matches";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { exampleInitiative as ex, journeyStages } from "@/data/journey";
import { MAIN_PROJECT_SLUG } from "@/data/seed/catalog";
import { formatSek, kr } from "@/domain/money";
import { budgetFromQuotes, coversAll, needApproachLabel, partCoverage, toggleQuote, type OwnItem, type Quote } from "@/domain/quotes";
import { cn } from "@/lib/cn";

const CURRENT = 3; // Steget Budget i resan.
const chosenIds = ex.quotes.filter((q) => q.chosen).map((q) => q.id);

export function QuotesBudget() {
  return (
    <RequirePersona role="initiator" fallback={{ role: "initiator", organizationId: "o-kvarnbacken" }}>
      <Page />
    </RequirePersona>
  );
}

function Page() {
  const [selected, setSelected] = useState<string[]>(chosenIds);
  const [own, setOwn] = useState<OwnItem[]>(ex.otherCosts);
  const [newLabel, setNewLabel] = useState("");
  const [newKr, setNewKr] = useState(0);

  const quotes: Quote[] = ex.quotes;
  const budget = budgetFromQuotes(quotes, selected, own);
  const coverage = partCoverage(ex.parts, quotes, selected);
  const missing = coverage.filter((c) => c.status === "missing");
  const whole = quotes.filter((q) => coversAll(q, ex.parts));
  const isDefault = selected.length === chosenIds.length && selected.every((id) => chosenIds.includes(id)) && own === ex.otherCosts;

  const toggle = (id: string) => setSelected((s) => toggleQuote(quotes, s, id));
  const addOwn = () => {
    if (!newLabel.trim() || newKr <= 0) return;
    setOwn([...own, { id: `eget-${Date.now()}`, label: newLabel.trim(), amountOre: kr(newKr) }]);
    setNewLabel("");
    setNewKr(0);
  };

  return (
    <Container className="flex flex-col gap-10 py-12">
      <div className="flex flex-col gap-3">
        <Link href="/initiativtagare" className="text-sm text-ink-muted hover:text-ink">
          {ex.organization} · Projektportal
        </Link>
        <h1 className="text-3xl tracking-tight">{ex.name}: offerter och budget</h1>
        <p className="max-w-2xl text-ink-muted">
          Idén publicerades utan budget, och offerterna kom in, både på hela planen och på delar. Välj vilka ni går vidare med och lägg till egna poster. Det
          som blir kvar är er budget.
        </p>
        <ol className="mt-2 grid grid-cols-3 gap-3 sm:grid-cols-6">
          {journeyStages.map((s, i) => (
            <li key={s.id} className={cn("flex items-center gap-1.5 border-t-2 pt-2 text-xs", i <= CURRENT ? "border-forest-700 text-ink" : "border-line-strong text-ink-subtle")}>
              {i < CURRENT && <Check className="size-3 text-forest-700" aria-hidden />}
              <span className={cn(i === CURRENT && "font-semibold")}>{s.title}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-8">
          <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="eyebrow">Idén och behovet</span>
              <Badge tone="positive">
                <Check className="size-3" aria-hidden /> Publicerad för offerter
              </Badge>
            </div>
            <p className="text-sm leading-relaxed">{ex.pitch}</p>
            <ul className="flex flex-col divide-y divide-line text-sm">
              {ex.parts.map((p) => (
                <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <span>{p.label}</span>
                  <Badge>{needApproachLabel[p.approach]}</Badge>
                </li>
              ))}
            </ul>
          </section>

          <section id="offerter" data-tour="offerter" className="flex scroll-mt-24 flex-col gap-6">
            <h2 className="text-lg tracking-tight">Offerterna som kom in</h2>
            <QuoteGroup title="På hela planen" quotes={whole} selected={selected} toggle={toggle} />
            {coverage.map((c) => (
              <QuoteGroup
                key={c.part.id}
                title={c.part.label}
                status={c}
                quotes={quotes.filter((q) => q.partIds.includes(c.part.id) && !coversAll(q, ex.parts))}
                selected={selected}
                toggle={toggle}
              />
            ))}
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="text-lg tracking-tight">Egna poster</h2>
            <p className="-mt-2 text-sm text-ink-muted">Det som inte har någon offert, till exempel oförutsett, skyltar eller invigning.</p>
            <ul className="flex flex-col divide-y divide-line rounded-lg border border-line bg-surface px-4 text-sm">
              {own.map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-4 py-3">
                  <span>{o.label}</span>
                  <span className="flex items-center gap-3">
                    <span className="tabular">{formatSek(o.amountOre)}</span>
                    <button type="button" aria-label={`Ta bort ${o.label}`} className="text-ink-muted hover:text-critical" onClick={() => setOwn(own.filter((x) => x.id !== o.id))}>
                      <X className="size-4" />
                    </button>
                  </span>
                </li>
              ))}
              <li className="flex flex-wrap items-center gap-2 py-3">
                <input
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  placeholder="Ny post, till exempel bänkar"
                  aria-label="Ny post"
                  className="h-9 w-full min-w-0 rounded-md border border-line-strong px-3 sm:w-auto sm:flex-1"
                />
                <div className="relative min-w-0 flex-1 sm:w-36 sm:flex-none">
                  <input
                    inputMode="numeric"
                    aria-label="Belopp"
                    value={newKr ? newKr.toLocaleString("sv-SE") : ""}
                    onChange={(e) => setNewKr(Number(e.target.value.replace(/\D/g, "")) || 0)}
                    className="tabular h-9 w-full rounded-md border border-line-strong pr-9 pl-3"
                  />
                  <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-ink-subtle">kr</span>
                </div>
                <Button type="button" variant="secondary" size="sm" onClick={addOwn} disabled={!newLabel.trim() || newKr <= 0}>
                  <Plus className="size-4" /> Lägg till
                </Button>
              </li>
            </ul>
          </section>

          <IdeaMatches />
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div data-tour="budget" className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-6 shadow-soft">
            <span className="eyebrow">Er budget</span>
            <dl className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-muted">Valda offerter ({selected.length})</dt>
                <dd className="tabular">{formatSek(budget.quotesOre)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-muted">Egna poster ({own.length})</dt>
                <dd className="tabular">{formatSek(budget.ownOre)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-2 font-semibold">
                <dt>Budget</dt>
                <dd className="tabular">{formatSek(budget.netOre)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Grundnivå att samla in</dt>
                <dd className="tabular font-semibold">{formatSek(budget.grossOre)}</dd>
              </div>
            </dl>
            <p className="text-xs text-ink-subtle">Grundnivån inkluderar även granskning, spridning och rapporter.</p>
            {missing.length > 0 && (
              <p className="flex gap-2 rounded-md bg-[#f6ecdc] p-3 text-xs text-warning">
                <AlertTriangle className="size-4 shrink-0" aria-hidden />
                Ingen offert vald för: {missing.map((m) => m.part.label.toLowerCase()).join(", ")}.
              </p>
            )}
            <ButtonLink href={`/initiativtagare/ansok?budget=${Math.round(budget.netOre / 100)}`} className={cn(budget.netOre === 0 && "pointer-events-none opacity-50")}>
              Gå vidare till finansiering <ArrowRight className="size-4" />
            </ButtonLink>
            <p className="text-xs leading-relaxed text-ink-muted">
              Budgeten blir grundnivån. Avtryck granskar planen, och sedan söker ni sponsorer, investerare och backare. De som lämnat offert bjuds in att vara
              med.
            </p>
            {!isDefault && (
              <button
                type="button"
                onClick={() => {
                  setSelected(chosenIds);
                  setOwn(ex.otherCosts);
                }}
                className="flex items-center gap-1.5 self-start text-xs text-ink-muted hover:text-ink"
              >
                <RotateCcw className="size-3.5" /> Visa föreningens val
              </button>
            )}
            <Link href={`/projekt/${MAIN_PROJECT_SLUG}`} className="border-t border-line pt-3 text-sm font-medium text-forest-700">
              Så blev det: planen i finansiering →
            </Link>
          </div>
        </aside>
      </div>
    </Container>
  );
}

const statusBadge = {
  missing: { tone: "warning", text: "Ingen vald" },
  covered: { tone: "positive", text: "Vald" },
  double: { tone: "warning", text: "Vald två gånger" },
} as const;

function QuoteGroup({
  title,
  quotes,
  selected,
  toggle,
  status,
}: {
  title: string;
  quotes: Quote[];
  selected: string[];
  toggle: (id: string) => void;
  status?: { status: keyof typeof statusBadge };
}) {
  if (quotes.length === 0) return null;
  const cheapest = Math.min(...quotes.map((q) => q.amountOre));
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">{title}</h3>
        {status && <Badge tone={statusBadge[status.status].tone}>{statusBadge[status.status].text}</Badge>}
      </div>
      <ul className="flex flex-col gap-2">
        {quotes.map((q) => {
          const on = selected.includes(q.id);
          return (
            <li key={q.id}>
              <label
                className={cn(
                  "flex cursor-pointer items-start justify-between gap-4 rounded-md border p-4 text-sm",
                  on ? "border-forest-700 bg-forest-50" : "border-line bg-surface hover:bg-sand-50",
                )}
              >
                <span className="flex items-start gap-3">
                  <input type="checkbox" checked={on} onChange={() => toggle(q.id)} className="mt-0.5 size-4 accent-forest-700" />
                  <span className="flex flex-col gap-0.5">
                    <span className="flex flex-wrap items-center gap-2 font-medium">
                      {q.supplier}
                      {quotes.length > 1 && q.amountOre === cheapest && <Badge tone="neutral">Lägst pris</Badge>}
                    </span>
                    <span className="text-xs text-ink-muted">{q.scope}</span>
                  </span>
                </span>
                <span className={cn("tabular shrink-0", !on && "text-ink-muted")}>{formatSek(q.amountOre)}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
