"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { navItems } from "./main-nav";

/** Huvudmenyn på mobil: en knapp i sidhuvudet som fäller ut samma länkar som menyn på dator. */
export function MobileNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="mobilmeny"
        aria-label={open ? "Stäng menyn" : "Öppna menyn"}
        className="grid size-10 place-items-center rounded-full border border-line text-ink hover:bg-sand-100"
      >
        {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
      </button>
      {open && (
        <nav id="mobilmeny" aria-label="Huvudmeny" className="absolute inset-x-0 top-16 border-b border-line bg-canvas shadow-soft">
          <ul className="flex flex-col px-5 py-3">
            {navItems.map((n) => {
              const active = pathname === n.href || pathname.startsWith(`${n.href}/`);
              return (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className={cn("block border-b border-line py-3.5 text-base text-ink-muted last:border-0", active && "font-medium text-ink")}
                  >
                    {n.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}
