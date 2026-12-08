"use client";

import { CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { TierMark } from "@/components/ui/tier-mark";
import { MAIN_COMPANY_ID } from "@/data/seed/catalog";
import { companyById } from "@/data/selectors";
import { useDemo } from "@/data/store";
import { useDemoData } from "@/data/use-demo-data";
import { checkSponsorship, fundingSnapshot } from "@/domain/funding";
import { formatPercent, formatSek } from "@/domain/money";
import type { Project, SponsorshipTier } from "@/domain/types";

/** Bekräftelse av en simulerad sponsring. Inga riktiga pengar flyttas. */
export function SponsorDialog({ project, tier, onClose }: { project: Project; tier: SponsorshipTier | null; onClose: () => void }) {
  const { dataset, today, persona } = useDemoData();
  const sponsor = useDemo((s) => s.sponsor);
  const setPersona = useDemo((s) => s.setPersona);
  const [done, setDone] = useState<{ tier: SponsorshipTier } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    setDone(null);
    setError(null);
    onClose();
  };

  const open = tier !== null || done !== null;
  const company = persona.role === "company" ? companyById(dataset, persona.companyId) : undefined;
  const after = fundingSnapshot(project, dataset.transactions, today);

  if (done) {
    return (
      <Dialog open={open} onClose={close} title="Tack för ert avtryck">
        <div className="flex flex-col gap-5">
          <div className="flex items-start gap-3 rounded-md bg-forest-50 p-4 text-sm text-forest-800">
            <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden />
            <p>
              {company?.name} är nu {done.tier.name} i {project.name}. Insamlingen är nu {formatSek(after.committedOre)}, {formatPercent(after.ratioToTop)} av finansieringsmålet
              {after.ratioToGoal >= 1 ? ", och grundnivån är nådd: projektet blir av." : "."}
            </p>
          </div>
          <p className="text-sm leading-relaxed text-ink-muted">
            Ni får uppdateringar när projektet går framåt. Diplom, SoMe-material och slutrapport hamnar i ert marknadsföringsbibliotek när projektet är klart.
          </p>
          <div className="flex flex-wrap justify-end gap-3">
            <Button variant="secondary" onClick={close}>
              Stäng
            </Button>
            <ButtonLink href="/foretag" onClick={close}>
              Visa i er översikt
            </ButtonLink>
          </div>
        </div>
      </Dialog>
    );
  }

  if (!tier) return null;

  const check = company
    ? checkSponsorship({ project, tierId: tier.id, companyId: company.id, sponsorships: dataset.sponsorships, transactions: dataset.transactions, now: today })
    : null;

  return (
    <Dialog open={open} onClose={close} title="Backa projektet">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1 border-b border-line pb-5">
          <span className="text-sm text-ink-muted">{project.name}</span>
          <div className="flex items-baseline justify-between gap-4">
            <TierMark tone={tier.tone} name={tier.name} className="text-base" />
            <span className="tabular text-2xl font-semibold">{formatSek(tier.amountOre)}</span>
          </div>
        </div>
        <ul className="flex flex-col gap-2 text-sm">
          {tier.benefits.map((b) => (
            <li key={b} className="flex gap-2">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-forest-500" aria-hidden />
              {b}
            </li>
          ))}
        </ul>

        {company ? (
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 rounded-md bg-sand-50 p-4 text-sm">
            <dt className="text-ink-muted">Företag</dt>
            <dd className="font-medium">{company.name}</dd>
            <dt className="text-ink-muted">Villkor</dt>
            <dd>
              {project.underfundingPolicy === "refund"
                ? "Allt eller inget: nås inte grundnivån faktureras ni inte."
                : "Allt eller inget: nås inte grundnivån förs beloppet tillbaka till er samhällsbudget."}
            </dd>
            <dt className="text-ink-muted">Fakturering</dt>
            <dd>När insamlingen är avslutad och grundnivån nådd. Belopp exkl. moms.</dd>
          </dl>
        ) : (
          <div className="flex flex-col gap-3 rounded-md bg-sand-50 p-4 text-sm">
            <p>Du visar demon som {persona.role === "visitor" ? "besökare" : "en annan roll"}. Byt till ett företag för att backa projektet.</p>
            <Button size="sm" variant="secondary" className="self-start" onClick={() => setPersona({ role: "company", companyId: MAIN_COMPANY_ID })}>
              Visa som Nordvik Fastigheter
            </Button>
          </div>
        )}

        {check && !check.ok && <p className="text-sm text-critical">{check.message}</p>}
        {error && <p className="text-sm text-critical">{error}</p>}

        <div className="flex flex-col gap-3">
          <Button
            size="lg"
            disabled={!company || (check !== null && !check.ok)}
            onClick={() => {
              const res = sponsor(project.id, tier.id);
              if (res.ok) setDone({ tier });
              else setError(res.message);
            }}
          >
            Bekräfta utfästelse på {formatSek(tier.amountOre)}
          </Button>
          <p className="text-center text-xs text-ink-subtle">Demo: ingen betalning görs.</p>
        </div>
      </div>
    </Dialog>
  );
}
