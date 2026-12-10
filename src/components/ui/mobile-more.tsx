"use client";

import { ChevronDown } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Detaljer som fälls ihop på mobil. Mobilen ger överblick och visar en knapp i stället för innehållet;
 * från surfplattebredd syns allt som vanligt.
 */
export function MobileMore({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-1.5 self-start text-sm font-medium text-forest-800 underline-offset-4 hover:underline sm:hidden"
        >
          {label} <ChevronDown className="size-4" aria-hidden />
        </button>
      )}
      <div className={cn(open ? "contents" : "hidden sm:contents", className)}>{children}</div>
    </>
  );
}
