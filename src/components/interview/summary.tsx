import { Check } from "lucide-react";
import { ALL_ITEMS, RETURN_BY_ID, RETURN_QUESTIONS, AMOUNT_RANGES, SPONSOR_TYPES, answerText, itemAnswerText, optionLabel, returnItemId } from "@/domain/interview/guide";
import { activeSponsorships, returnsInUse } from "@/domain/interview/sponsorships";
import { SOURCE_LABEL, VERSION_KEY, isTwoPart, quotesOf, resolveAnswers, summaryLines, type Source } from "@/domain/interview/template";
import type { InterviewAnswers } from "@/domain/interview/types";
import { formatSek } from "@/domain/money";

/** Sammanfattningen av en intervju: en sammanhängande rad från beslut till vad exemplen skulle påverka. */
export function InterviewSummary({ answers, source = "interview" }: { answers: InterviewAnswers; source?: Source }) {
  if (!isTwoPart(answers)) return <LegacySummary answers={answers} />;
  const lines = summaryLines(answers, source);
  const quotes = quotesOf(answers);
  const r = resolveAnswers(answers);
  return (
    <div className="flex flex-col gap-4">
      <p className="flex items-center gap-2 text-sm text-ink-muted">
        <span className={source === "form" ? "rounded-sm bg-[#f8f1dd] px-2 py-0.5 font-semibold text-[#6d5414]" : "rounded-sm bg-forest-50 px-2 py-0.5 font-semibold text-forest-800"}>{SOURCE_LABEL[source]}</span>
        {source === "form" ? "Företaget fyllde i enkäten själv och såg svarsalternativen direkt." : "Svaren registrerades under ett samtal."}
      </p>
      <section className="rounded-lg border border-line bg-surface">
        <dl className="divide-y divide-line">
          {lines.map((l) => (
            <div key={l.key} className="grid gap-1 px-5 py-4 sm:grid-cols-[14rem_1fr] sm:gap-4 sm:px-6">
              <dt className="text-sm font-semibold text-ink-muted">{l.question}</dt>
              <dd className={l.answer === "Inte besvarat" ? "text-[15px] text-ink-subtle" : "text-[15px] leading-relaxed"}>{l.answer}</dd>
            </div>
          ))}
        </dl>
      </section>
      {quotes.length > 0 && (
        <section className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-5 sm:p-6">
          <h2 className="text-lg">Deras egna ord</h2>
          <ul className="flex flex-col gap-3">
            {quotes.map((q) => (
              <li key={q.viewId} className="border-l-2 border-forest-200 pl-3">
                <p className="text-[15px] leading-relaxed">”{q.text}”</p>
                <p className="text-xs text-ink-muted">{q.title}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="flex items-center gap-2 text-sm text-ink-muted">
        <Check className="size-4 text-forest-700" aria-hidden />
        {Object.keys(r.choices).filter((k) => k !== VERSION_KEY).length} besvarade frågor · {answers.skipped.length} överhoppade vyer · mall {answers.version}
      </p>
    </div>
  );
}

/** Intervjuer gjorda med den första mallen visas som de besvarades, fråga för fråga. */
function LegacySummary({ answers }: { answers: InterviewAnswers }) {
  const answered = ALL_ITEMS.map((it) => ({ id: it.id, q: it.questionText === it.text ? it.text : `${it.questionText} · ${it.text}`, a: itemAnswerText(answers.choices, it.id) })).filter((x) => x.a);
  const returns = returnsInUse(answers).flatMap((rid) =>
    RETURN_QUESTIONS.map((q) => {
      const ids = answers.choices[returnItemId(rid, q.key)] ?? [];
      return { id: `${rid}.${q.key}`, q: `${RETURN_BY_ID.get(rid)?.label} · ${q.text}`, a: ids.length ? answerText({ text: q.text, kind: q.kind, options: q.options }, ids) : "" };
    }),
  ).filter((x) => x.a);
  const sponsorships = activeSponsorships(answers);
  return (
    <div className="flex flex-col gap-4">
      <p className="rounded-lg border border-gold bg-[#f8f1dd] p-4 text-sm text-[#6d5414]">
        Intervjun gjordes med den första mallen. Svaren visas som de gavs och räknas inte in i den nya analysen, men finns kvar i Excel-exporten.
      </p>
      {sponsorships.length > 0 && (
        <section className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-5 sm:p-6">
          <h2 className="text-lg">Sponsorskap</h2>
          <ul className="flex flex-col divide-y divide-line">
            {sponsorships.map((s, i) => (
              <li key={s.id} className="flex justify-between gap-3 py-2 text-[15px]">
                <span>
                  {s.name.trim() || `Sponsorskap ${i + 1}`}
                  {s.type && <span className="text-ink-muted"> · {optionLabel(SPONSOR_TYPES, s.type)}</span>}
                </span>
                <span className="tabular shrink-0">{s.amountOre !== null ? formatSek(s.amountOre) : optionLabel(AMOUNT_RANGES, s.amountRange)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="rounded-lg border border-line bg-surface">
        <dl className="divide-y divide-line">
          {[...answered, ...returns].map((x) => (
            <div key={x.id} className="grid gap-1 px-5 py-3 sm:grid-cols-[1fr_1fr] sm:px-6">
              <dt className="text-sm text-ink-muted">{x.q}</dt>
              <dd className="text-[15px]">{x.a}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
