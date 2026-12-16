"use client";

import { Check, ChevronDown, Copy, FileSpreadsheet, Flag, Link2, Pencil, Play, Plus, Search, StickyNote, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { INDUSTRIES } from "@/domain/interview/guide";
import { totalAmount } from "@/domain/interview/sponsorships";
import { isTwoPart, amountText } from "@/domain/interview/template";
import { STEP_GROUPS } from "@/domain/interview/steps";
import { formatSek } from "@/domain/money";
import { cn } from "@/lib/cn";
import { api, exportUrl, formUrl, rememberedInterviewer, rememberInterviewer, type StoredInterview } from "./api";
import { AutoTextarea, inputClass } from "./fields";

type StatusFilter = "all" | "in_progress" | "completed";

function progressLabel(r: StoredInterview): string {
  if (r.source === "form") return r.status === "completed" ? "Enkät inskickad" : r.step === 0 ? "Enkät · väntar på svar" : "Enkät · påbörjad";
  if (r.status === "completed") return "Genomförd";
  if (!isTwoPart(r.answers)) return "Påbörjad · första mallen";
  const g = STEP_GROUPS.findIndex((x) => r.step >= x.firstStep && r.step <= x.lastStep);
  return `Påbörjad · ${STEP_GROUPS[g]?.title ?? "Företaget"}`;
}

const dateFmt = new Intl.DateTimeFormat("sv-SE", { day: "numeric", month: "short", year: "numeric" });

/** Översikten: starta, fortsätt, sök, filtrera, anteckna, följ upp och exportera intervjuer. */
export function InterviewOverview() {
  const router = useRouter();
  const [items, setItems] = useState<StoredInterview[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [industry, setIndustry] = useState("");
  const [followOnly, setFollowOnly] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [interviewer, setInterviewer] = useState("");
  const [creating, setCreating] = useState(false);
  const [toDelete, setToDelete] = useState<StoredInterview | null>(null);
  const [formCompany, setFormCompany] = useState("");
  const [formLink, setFormLink] = useState<string | null>(null);
  const [creatingForm, setCreatingForm] = useState(false);

  useEffect(() => {
    api
      .list()
      .then(setItems)
      .catch(() => setError("Kunde inte hämta intervjuerna. Kontrollera anslutningen och ladda om sidan."));
  }, []);

  const filtered = useMemo(() => {
    if (!items) return [];
    const q = query.trim().toLowerCase();
    return items.filter((r) => {
      const c = r.answers.company;
      if (status !== "all" && r.status !== status) return false;
      if (industry && c.industry !== industry) return false;
      if (followOnly && !r.followUp) return false;
      if (q && ![c.name, c.contactPerson, c.roleTitle, c.industry, c.location, c.interviewer].some((v) => v.toLowerCase().includes(q))) return false;
      return true;
    });
  }, [items, query, status, industry, followOnly]);

  const counts = useMemo(
    () => ({
      completed: items?.filter((r) => r.status === "completed").length ?? 0,
      inProgress: items?.filter((r) => r.status === "in_progress").length ?? 0,
      followUp: items?.filter((r) => r.followUp).length ?? 0,
    }),
    [items],
  );

  const patch = async (id: string, meta: { internalNotes?: string; followUp?: boolean }) => {
    setItems((list) => list?.map((r) => (r.id === id ? { ...r, ...meta } : r)) ?? null);
    try {
      const saved = await api.meta(id, meta);
      setItems((list) => list?.map((r) => (r.id === id ? saved : r)) ?? null);
    } catch {
      setError("Ändringen kunde inte sparas. Försök igen.");
    }
  };

  const create = async () => {
    setCreating(true);
    try {
      rememberInterviewer(interviewer.trim());
      const r = await api.create(interviewer.trim());
      // Stäng dialogen först; den föregående sidan kan ligga kvar dold i bakgrunden efter navigeringen.
      setNewOpen(false);
      setCreating(false);
      router.push(`/intervju/${r.id}`);
    } catch {
      setError("Kunde inte skapa intervjun. Kontrollera anslutningen.");
      setCreating(false);
    }
  };

  const createForm = async () => {
    setCreatingForm(true);
    try {
      rememberInterviewer(interviewer.trim());
      const r = await api.create(interviewer.trim(), { form: true, companyName: formCompany.trim() });
      if (r.shareToken) setFormLink(formUrl(r.shareToken));
      setItems((list) => (list ? [r, ...list] : [r]));
    } catch {
      setError("Kunde inte skapa länken. Kontrollera anslutningen.");
    }
    setCreatingForm(false);
  };

  const filtersActive = query || status !== "all" || industry || followOnly;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <p className="eyebrow">Kundvalidering</p>
          <h1 className="text-3xl">Företagsintervjuer</h1>
          <p className="max-w-xl text-ink-muted">Vad värderar företagen, vilka motprestationer efterfrågar de och vad är de beredda att betala för?</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={filtersActive ? exportUrl(undefined, filtered.map((r) => r.id)) : exportUrl()}
            className={cn(
              "inline-flex h-12 items-center gap-2 rounded-lg border border-line-strong bg-surface px-4 text-sm font-semibold hover:bg-sand-50",
              (!items || items.length === 0 || (filtersActive && filtered.length === 0)) && "pointer-events-none opacity-50",
            )}
          >
            <FileSpreadsheet className="size-4" aria-hidden />
            {filtersActive ? `Exportera urvalet (${filtered.length})` : "Exportera alla till Excel"}
          </a>
          <Button
            size="lg"
            className="h-12"
            onClick={() => {
              setInterviewer(rememberedInterviewer());
              setFormCompany("");
              setFormLink(null);
              setNewOpen(true);
            }}
          >
            <Plus aria-hidden />
            Ny intervju
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Genomförda", value: counts.completed },
          { label: "Påbörjade", value: counts.inProgress },
          { label: "Att följa upp", value: counts.followUp },
        ].map((s) => (
          <div key={s.label} className="rounded-lg border border-line bg-surface p-4">
            <p className="display-number text-2xl sm:text-3xl">{items ? s.value : "–"}</p>
            <p className="text-sm text-ink-muted">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-subtle" aria-hidden />
          <input type="search" className={cn(inputClass, "pl-10")} placeholder="Sök företag, kontaktperson, ort…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Sök" />
        </div>
        <div className="flex flex-wrap gap-2">
          <select className={cn(inputClass, "w-auto")} value={status} onChange={(e) => setStatus(e.target.value as StatusFilter)} aria-label="Status">
            <option value="all">Alla statusar</option>
            <option value="in_progress">Påbörjade</option>
            <option value="completed">Genomförda</option>
          </select>
          <select className={cn(inputClass, "w-auto max-w-56")} value={industry} onChange={(e) => setIndustry(e.target.value)} aria-label="Bransch">
            <option value="">Alla branscher</option>
            {INDUSTRIES.map((i) => (
              <option key={i}>{i}</option>
            ))}
          </select>
          <button
            type="button"
            aria-pressed={followOnly}
            onClick={() => setFollowOnly((f) => !f)}
            className={cn(
              "inline-flex h-12 items-center gap-2 rounded-lg border px-4 text-sm font-medium",
              followOnly ? "border-gold bg-[#f8f1dd] text-[#6d5414]" : "border-line-strong bg-surface hover:bg-sand-50",
            )}
          >
            <Flag className="size-4" aria-hidden />
            Följ upp
          </button>
        </div>
      </div>

      {error && (
        <p className="rounded-lg bg-[#f5e3e0] px-4 py-3 text-sm text-critical" role="alert">
          {error}
        </p>
      )}

      {!items ? (
        <p className="py-10 text-center text-ink-muted">Hämtar intervjuer…</p>
      ) : items.length === 0 ? (
        <EmptyState title="Inga intervjuer ännu" action={<Button onClick={() => setNewOpen(true)}>Starta första intervjun</Button>}>
          Starta en intervju när du sitter med företaget. Allt sparas automatiskt och syns direkt i analysen.
        </EmptyState>
      ) : filtered.length === 0 ? (
        <EmptyState title="Inga intervjuer matchar">Ändra sökningen eller filtren.</EmptyState>
      ) : (
        <ul className="flex flex-col gap-2">
          {filtered.map((r) => {
            const c = r.answers.company;
            // Första mallen räknade ihop sponsorskapen; den nya visar beloppet som det uppgavs.
            const total = isTwoPart(r.answers) ? null : totalAmount(r.answers);
            const amount = isTwoPart(r.answers) ? amountText(r.answers) : "";
            const open = expanded === r.id;
            return (
              <li key={r.id} className="rounded-lg border border-line bg-surface">
                <div className="flex flex-col gap-3 p-4 md:flex-row md:items-center">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/intervju/${r.id}`} className="truncate text-base font-semibold hover:text-forest-800 hover:underline">
                        {c.name || "Namnlöst företag"}
                      </Link>
                      <Badge tone={r.status === "completed" ? "positive" : "warning"}>{progressLabel(r)}</Badge>
                      {r.source === "form" && r.shareToken && r.status !== "completed" && <CopyButton text={formUrl(r.shareToken)} label="Kopiera länk" />}
                      {r.followUp && (
                        <Badge className="bg-[#f8f1dd] text-[#6d5414]">
                          <Flag className="size-3" aria-hidden />
                          Följ upp
                        </Badge>
                      )}
                      {r.internalNotes.trim() && (
                        <span className="text-ink-subtle" title="Har interna anteckningar">
                          <StickyNote className="size-4" aria-label="Har interna anteckningar" />
                        </span>
                      )}
                    </div>
                    <p className="mt-1 truncate text-sm text-ink-muted">
                      {[c.contactPerson && `${c.contactPerson}${c.roleTitle ? `, ${c.roleTitle}` : ""}`, c.industry, c.location, total && `${total.exact ? "" : "ca "}${formatSek(total.ore)}/år`, amount !== "Vet ej" && amount]
                        .filter(Boolean)
                        .join(" · ") || "Inga företagsuppgifter ännu"}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-subtle">
                      {c.date ? dateFmt.format(new Date(`${c.date}T12:00:00`)) : ""}
                      {c.interviewer ? ` · ${c.interviewer}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/intervju/${r.id}`}
                      className="inline-flex h-11 items-center gap-2 rounded-lg bg-forest-800 px-4 text-sm font-semibold text-white hover:bg-forest-900"
                    >
                      {r.status === "completed" ? <Pencil className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
                      {r.status === "completed" ? "Visa och redigera" : "Fortsätt"}
                    </Link>
                    <button
                      type="button"
                      onClick={() => void patch(r.id, { followUp: !r.followUp })}
                      aria-pressed={r.followUp}
                      className={cn(
                        "inline-flex size-11 items-center justify-center rounded-lg border",
                        r.followUp ? "border-gold bg-[#f8f1dd] text-[#6d5414]" : "border-line-strong text-ink-muted hover:bg-sand-50",
                      )}
                      aria-label={r.followUp ? "Ta bort markering för uppföljning" : "Markera för uppföljning"}
                      title="Följ upp"
                    >
                      <Flag className="size-4" aria-hidden />
                    </button>
                    <a href={exportUrl(r.id)} className="inline-flex size-11 items-center justify-center rounded-lg border border-line-strong text-ink-muted hover:bg-sand-50" aria-label="Exportera till Excel" title="Exportera till Excel">
                      <FileSpreadsheet className="size-4" aria-hidden />
                    </a>
                    <button
                      type="button"
                      onClick={() => setExpanded(open ? null : r.id)}
                      aria-expanded={open}
                      className="inline-flex h-11 items-center gap-1.5 rounded-lg px-3 text-sm text-ink-muted hover:bg-sand-100"
                    >
                      Anteckningar
                      <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} aria-hidden />
                    </button>
                  </div>
                </div>
                {open && <NotesPanel record={r} onSave={(v) => void patch(r.id, { internalNotes: v })} onDelete={() => setToDelete(r)} />}
              </li>
            );
          })}
        </ul>
      )}

      <Dialog open={newOpen} onClose={() => setNewOpen(false)} title="Ny intervju">
        <form
          className="flex flex-col gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            void create();
          }}
        >
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold">Intervjuare</span>
            <input className={inputClass} value={interviewer} onChange={(e) => setInterviewer(e.target.value)} placeholder="Ditt namn" autoComplete="name" />
            <span className="text-xs text-ink-muted">Kommer ihåg ditt namn på den här enheten.</span>
          </label>
          <p className="text-sm text-ink-muted">
            Intervjun är ett samtal i två delar och tar cirka 15 minuter. Allt sparas automatiskt, och du kan avbryta och fortsätta senare från vilken enhet som helst.
          </p>
          <Button type="submit" size="lg" className="h-12" disabled={creating}>
            <Play aria-hidden />
            {creating ? "Skapar…" : "Starta intervjun"}
          </Button>
        </form>
        <section className="mt-6 flex flex-col gap-4 border-t border-line pt-6">
          <div>
            <h3 className="text-lg">Eller skicka en enkät</h3>
            <p className="mt-1 text-sm text-ink-muted">
              Samma frågor som en enkät företaget fyller i själv. Skriv gärna företagets namn, så är det förifyllt för mottagaren. Skapa en länk och skicka den. Svaren sparas medan de fyller i och hamnar här och i analysen när de skickat in.
            </p>
          </div>
          {formLink ? (
            <FormLinkBox link={formLink} />
          ) : (
            <form
              className="flex flex-col gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                void createForm();
              }}
            >
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold">Företag (valfritt)</span>
                <input className={inputClass} value={formCompany} onChange={(e) => setFormCompany(e.target.value)} placeholder="Fylls i av mottagaren om du lämnar tomt" autoComplete="off" />
              </label>
              <Button type="submit" variant="secondary" size="lg" className="h-12" disabled={creatingForm}>
                <Link2 aria-hidden />
                {creatingForm ? "Skapar…" : "Skapa länk"}
              </Button>
            </form>
          )}
        </section>
      </Dialog>

      <Dialog open={toDelete !== null} onClose={() => setToDelete(null)} title="Ta bort intervjun?">
        <p className="text-ink-muted">
          Intervjun med <strong className="text-ink">{toDelete?.answers.company.name || "namnlöst företag"}</strong> tas bort permanent från databasen och försvinner ur analysen. Det går inte att ångra. Exportera
          den till Excel först om du vill spara svaren.
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setToDelete(null)}>
            Avbryt
          </Button>
          <Button
            className="bg-critical hover:bg-[#8a3027]"
            onClick={async () => {
              const r = toDelete;
              setToDelete(null);
              if (!r) return;
              try {
                await api.remove(r.id);
                setItems((list) => list?.filter((x) => x.id !== r.id) ?? null);
              } catch {
                setError("Kunde inte ta bort intervjun.");
              }
            }}
          >
            Ta bort permanent
          </Button>
        </div>
      </Dialog>
    </div>
  );
}

function NotesPanel({ record, onSave, onDelete }: { record: StoredInterview; onSave: (v: string) => void; onDelete: () => void }) {
  const [text, setText] = useState(record.internalNotes);
  const changed = text !== record.internalNotes;
  return (
    <div className="flex flex-col gap-3 border-t border-line bg-sand-50 p-4">
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">Interna anteckningar</span>
        <AutoTextarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Uppföljning, intryck, vem som ska kontakta företaget…" onBlur={() => changed && onSave(text)} />
      </label>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-ink-muted">{changed ? "Sparas när du lämnar fältet." : "Sparat."}</span>
        <button type="button" onClick={onDelete} className="inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm text-critical hover:bg-[#f5e3e0]">
          <Trash2 className="size-4" aria-hidden />
          Ta bort intervjun
        </button>
      </div>
    </div>
  );
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        void navigator.clipboard?.writeText(text).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        });
      }}
      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line-strong px-2.5 text-xs font-semibold text-forest-700 hover:bg-forest-50"
    >
      {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
      {copied ? "Kopierad" : label}
    </button>
  );
}

/** Den nya länken, redo att kopieras och skickas. */
function FormLinkBox({ link }: { link: string }) {
  return (
    <div className="flex flex-col gap-2 rounded-lg bg-forest-50 p-4">
      <p className="text-sm font-semibold text-forest-800">Länken är klar. Skicka den till företaget.</p>
      <input readOnly value={link} onFocus={(e) => e.currentTarget.select()} className={cn(inputClass, "text-sm")} aria-label="Länk till enkäten" />
      <div className="flex flex-wrap gap-2">
        <CopyButton text={link} label="Kopiera länken" />
        <a href={link} target="_blank" rel="noreferrer" className="inline-flex h-8 items-center rounded-md px-2.5 text-xs font-semibold text-forest-700 hover:underline">
          Öppna och testa
        </a>
      </div>
      <p className="text-xs text-ink-muted">Den som har länken kan fylla i enkäten, så skicka den bara till rätt person. Länken finns också kvar i listan.</p>
    </div>
  );
}
