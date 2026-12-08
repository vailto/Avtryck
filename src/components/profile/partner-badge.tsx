"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

/** Partnermärket som företaget kan visa på sin egen webbplats, med kod att klistra in. */
export function PartnerBadge({ name, projectCount, profileUrl, isSelf }: { name: string; projectCount: number; profileUrl: string; isSelf: boolean }) {
  const [copied, setCopied] = useState(false);
  const snippet = `<a href="${profileUrl}" title="${name} på Avtryck"><img src="https://avtryck.fly.dev/partnermarke.svg" alt="Samhällspartner på Avtryck" width="200"></a>`;
  return (
    <div className="mt-2 flex flex-col gap-4 rounded-lg border border-line bg-sand-50 p-5 sm:flex-row sm:items-center">
      <div className="flex shrink-0 flex-col gap-1.5 rounded-md border border-forest-800 bg-surface px-4 py-3">
        <Logo />
        <span className="text-xs font-medium tracking-wide text-forest-800 uppercase">Samhällspartner · {projectCount} projekt</span>
      </div>
      <div className="flex flex-col gap-2 text-sm">
        <span className="font-semibold">Partnermärket</span>
        <span className="text-ink-muted">
          {isSelf
            ? "Visa märket på er webbplats. Det länkar hit så att besökare ser era projekt och resultat."
            : `${name} visar märket på sin webbplats. Det länkar till den här sidan.`}
        </span>
        {isSelf && (
          <Button
            variant="secondary"
            size="sm"
            className="self-start"
            onClick={() => {
              void navigator.clipboard?.writeText(snippet);
              setCopied(true);
              window.setTimeout(() => setCopied(false), 2500);
            }}
          >
            {copied ? <Check aria-hidden /> : <Copy aria-hidden />} {copied ? "Kopierat" : "Kopiera kod till webbplatsen"}
          </Button>
        )}
      </div>
    </div>
  );
}
