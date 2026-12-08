import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Miljöbilder som visar materialet där det används: diplomet i receptionen, plaketten på plats
 * och inlägget i ett flöde. Ritade i CSS så att de alltid visar företagets eget material.
 */

/** Diplomet på väggen bakom receptionsdisken. */
export function ReceptionScene({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("relative aspect-[4/3] overflow-hidden rounded-lg bg-[linear-gradient(180deg,#e9e2d4_0%,#e2d9c8_62%,#d6ccb9_62%,#cdc2ad_100%)]", className)}>
      {/* vägglampa */}
      <div className="absolute top-0 left-1/2 h-[14%] w-px -translate-x-1/2 bg-[#8a7d66]" />
      <div className="absolute top-[13%] left-1/2 h-[4%] w-[10%] -translate-x-1/2 rounded-b-full bg-[#2b2620]" />
      <div className="absolute top-[17%] left-1/2 h-[30%] w-[40%] -translate-x-1/2 bg-[radial-gradient(ellipse_at_top,rgb(255_244_214/0.55),transparent_70%)]" />
      {/* diplomet */}
      <div className="absolute top-[19%] left-1/2 w-[48%] -translate-x-1/2">{children}</div>
      {/* växt */}
      <svg viewBox="0 0 100 160" className="absolute bottom-[30%] left-[6%] w-[13%]" aria-hidden>
        <path d="M50 120 C30 80 10 70 8 40 C30 50 45 75 50 110 Z" fill="#4f6b4a" />
        <path d="M50 118 C60 70 80 55 95 30 C90 70 70 90 52 115 Z" fill="#3e5a3b" />
        <path d="M50 120 C45 70 48 40 55 10 C62 45 58 80 52 118 Z" fill="#5d7b55" />
        <path d="M30 118 H70 L64 160 H36 Z" fill="#b9ab90" />
      </svg>
      {/* receptionsdisk */}
      <div className="absolute right-[4%] bottom-0 left-[22%] h-[30%] rounded-t-sm bg-[linear-gradient(180deg,#6d5b45,#5a4a37)] shadow-[0_-6px_18px_rgb(0_0_0/0.15)]">
        <div className="h-[10%] rounded-t-sm bg-[#3f3427]" />
      </div>
      <span className="absolute bottom-2 left-3 text-[11px] text-[#5a4a37]">Miljöbild</span>
    </div>
  );
}

/** Plaketten monterad på en stenmur vid anläggningen. */
export function WallScene({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn("relative aspect-[16/10] overflow-hidden rounded-lg", className)}
      style={{
        backgroundColor: "#a39a8b",
        backgroundImage:
          "linear-gradient(180deg, rgb(255 255 255 / 0.12), rgb(0 0 0 / 0.18)), repeating-linear-gradient(0deg, transparent 0 46px, rgb(70 62 52 / 0.45) 46px 49px), repeating-linear-gradient(90deg, transparent 0 118px, rgb(70 62 52 / 0.35) 118px 121px)",
      }}
    >
      <div className="absolute inset-x-0 bottom-0 h-[16%] bg-[linear-gradient(180deg,#6f8f4e,#4f6d37)]" />
      <div className="absolute top-[14%] left-1/2 w-[56%] -translate-x-1/2 drop-shadow-[0_16px_18px_rgb(0_0_0/0.4)]">{children}</div>
      <span className="absolute bottom-2 left-3 text-[11px] text-white/80">Miljöbild</span>
    </div>
  );
}

/** Ett inlägg som det ser ut i flödet på en telefon. */
export function PhoneFeed({ company, initials, text, children }: { company: string; initials: string; text: string; children: ReactNode }) {
  return (
    <div className="w-[300px] rounded-[2.4rem] border-[10px] border-[#1c1f1d] bg-[#1c1f1d] shadow-[0_24px_48px_rgb(28_31_29/0.25)]">
      <div className="overflow-hidden rounded-[1.7rem] bg-white">
        <div className="flex h-7 items-center justify-center">
          <span className="h-4 w-20 rounded-full bg-[#1c1f1d]" />
        </div>
        <div className="flex items-center gap-2 px-3 py-2">
          <span className="grid size-8 place-items-center rounded-md bg-forest-800 text-[11px] font-semibold text-white">{initials}</span>
          <span className="flex flex-col leading-tight">
            <span className="text-[12px] font-semibold">{company}</span>
            <span className="text-[10px] text-ink-subtle">2 tim</span>
          </span>
        </div>
        <p className="px-3 pb-2 text-[11px] leading-snug">
          {preview(text)} <span className="text-ink-subtle">…mer</span>
        </p>
        <div className="aspect-square w-full overflow-hidden">{children}</div>
        <div className="flex justify-between px-4 py-2.5 text-[10px] text-ink-muted">
          <span>Gilla</span>
          <span>Kommentera</span>
          <span>Dela</span>
        </div>
      </div>
    </div>
  );
}

/** Början av inlägget, som flödet visar innan man klickar på "mer". */
function preview(text: string): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= 110) return flat;
  return flat.slice(0, flat.lastIndexOf(" ", 110));
}
