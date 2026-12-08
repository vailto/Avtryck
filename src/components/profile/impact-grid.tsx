import { formatNumber } from "@/lib/format";

/** Uppnådda resultat som rutnät. Tom lista ger en förklarande text. */
export function ImpactGrid({ rows, empty }: { rows: { label: string; unit: string; value: number }[]; empty: string }) {
  if (rows.length === 0) return <p className="text-sm text-ink-muted">{empty}</p>;
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {rows.map((r) => (
        <li key={r.label + r.unit} className="flex flex-col gap-1 rounded-lg border border-line bg-surface p-5">
          <span className="tabular text-2xl font-semibold tracking-tight">
            {formatNumber(Math.round(r.value))} <span className="text-sm font-normal text-ink-subtle">{r.unit}</span>
          </span>
          <span className="text-sm text-ink-muted">{r.label}</span>
        </li>
      ))}
    </ul>
  );
}
