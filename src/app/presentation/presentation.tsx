"use client";

import { ArrowRight, BadgeCheck, ClipboardCheck, FileText, Megaphone, RefreshCw, Scale, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import { backaStory, companyValue, companyValueHeadline, lanes, pillars } from "@/data/pitch";
import { useDemo, useDemoHydration } from "@/data/store";
import { cn } from "@/lib/cn";

const pillarIcons = [ShieldCheck, Scale, BadgeCheck];
const valueIcons = [ShieldCheck, ClipboardCheck, Megaphone, FileText, RefreshCw];

/**
 * Avtryck på två minuter: först varför Avtryck finns, med grusplanen i Backa, sedan Avtryck, hur det fungerar och värdet för företagen.
 * Guiden visar bara första delen, varför, och går sedan vidare i Backa-projektet. Hur och vad visas i guidens egna steg.
 * Mobilen visar rubriker och punkter, längre förklaringar visas från surfplattebredd.
 */
export function Presentation() {
  const hydrated = useDemoHydration();
  const { guideOpen, tourId, tourStep } = useDemo();
  const whyOnly = hydrated && guideOpen && tourId === "pitch" && tourStep === 0;
  return (
    <div>
      <Slide
        total={whyOnly ? undefined : 4}
        tour="problemet"
        number={1}
        eyebrow="Därför finns Avtryck"
        title={backaStory.why.title}
        lead={backaStory.why.body}
      >
        <figure className="flex max-w-3xl flex-col gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={backaStory.image.src} alt={backaStory.image.alt} className="aspect-[16/9] w-full rounded-xl object-cover" />
          <figcaption className="text-sm text-ink-muted">{backaStory.image.caption}</figcaption>
        </figure>
      </Slide>

      {!whyOnly && (
        <>
          <Slide
            total={4}
            tour="avtryck"
            number={2}
            tone="dark"
            eyebrow="Avtryck"
            title="En marknadsplats där lokala företag finansierar konkreta projekt nära dem."
            lead="Initiativtagaren får pengarna och slipper pappersarbetet. Företaget får något att visa upp, och ett resultat som följs upp."
          >
            <div className="grid gap-4 md:grid-cols-3">
              {pillars.map((p, i) => {
                const Icon = pillarIcons[i];
                return (
                  <div key={p.title} className="flex flex-col gap-2 rounded-lg bg-white/10 p-5 sm:p-6">
                    <Icon className="size-6 text-forest-300" aria-hidden />
                    <h3 className="text-lg font-semibold">{p.title}</h3>
                    <p className="hidden text-sm leading-relaxed text-white/75 sm:block">{p.body}</p>
                  </div>
                );
              })}
            </div>
          </Slide>

          <Slide total={4} tour="sa-fungerar" number={3} eyebrow="Så fungerar det" title="Samma projekt, två håll.">
            <div className="grid gap-4 md:grid-cols-2">
              {lanes.map((lane) => (
                <div key={lane.title} className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-6 sm:p-8">
                  <div className="flex flex-col gap-1">
                    <h3 className="text-xl font-bold">{lane.title}</h3>
                    <p className="hidden text-sm text-ink-muted sm:block">{lane.lead}</p>
                  </div>
                  <ol className="flex flex-col gap-3">
                    {lane.steps.map((s, i) => (
                      <li key={s} className="flex gap-3 text-sm leading-relaxed">
                        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-forest-50 text-xs font-semibold text-forest-800 tabular-nums">
                          {i + 1}
                        </span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          </Slide>

          <Slide
            total={4}
            tour="vardet"
            number={4}
            tone="sand"
            eyebrow="Värdet för företagen"
            title="Därför går företag in, och med mer."
            lead={companyValueHeadline}
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {companyValue.map((v, i) => {
                const Icon = valueIcons[i];
                return (
                  <div key={v.title} className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-5">
                    <Icon className="size-6 text-forest-700" aria-hidden />
                    <h3 className="text-lg font-semibold">{v.title}</h3>
                    <p className="hidden text-sm leading-relaxed text-ink-muted sm:block">{v.body}</p>
                    {v.href && (
                      <Link href={v.href} className="mt-auto text-sm text-forest-700 underline">
                        {v.linkLabel}
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
            <Link
              href="/for-foreningar#ide"
              className="inline-flex items-center gap-2 self-start rounded-lg bg-forest-800 px-5 py-3 font-semibold text-white hover:bg-forest-900"
            >
              Följ projektet från idé till invigning <ArrowRight className="size-4" aria-hidden />
            </Link>
          </Slide>
        </>
      )}
    </div>
  );
}

function Slide({
  total,
  tour,
  number,
  eyebrow,
  title,
  lead,
  tone = "canvas",
  children,
}: {
  /** Antal delar. Saknas det visas bara rubriken, som när guiden visar första delen ensam. */
  total?: number;
  tour: string;
  number: number;
  eyebrow: string;
  title: string;
  lead?: string;
  tone?: "canvas" | "dark" | "sand";
  children: React.ReactNode;
}) {
  const dark = tone === "dark";
  return (
    <section
      data-tour={tour}
      aria-label={eyebrow}
      className={cn(
        "scroll-mt-20 border-b border-line",
        tone === "dark" && "border-forest-900 bg-forest-900 text-white",
        tone === "sand" && "bg-sand-50",
      )}
    >
      <Container className="flex flex-col gap-8 py-12 md:gap-10 md:py-20">
        <div className="flex max-w-3xl flex-col gap-3">
          <span className={cn("eyebrow", dark && "text-forest-300!")}>
            {total ? `${number} av ${total} · ${eyebrow}` : eyebrow}
          </span>
          <h2 className="text-3xl leading-tight text-balance md:text-[2.5rem]">{title}</h2>
          {lead && <p className={cn("hidden text-lg leading-relaxed sm:block", dark ? "text-white/80" : "text-ink-muted")}>{lead}</p>}
        </div>
        {children}
      </Container>
    </section>
  );
}
