"use client";

import { ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { MenuLink } from "./main-nav";
import { isActive, navItems } from "./nav-items";

/** Huvudmenyn på mobil: en knapp i sidhuvudet som fäller ut samma avdelningar och undersidor som menyn på dator. */
export function MobileNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState<string | null>(null);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => {
          setOpen((o) => !o);
          setSection(navItems.find((n) => isActive(n, pathname))?.label ?? null);
        }}
        aria-expanded={open}
        aria-controls="mobilmeny"
        aria-label={open ? "Stäng menyn" : "Öppna menyn"}
        className="grid size-10 place-items-center rounded-full border border-line text-ink hover:bg-sand-100"
      >
        {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
      </button>
      {open && (
        <nav id="mobilmeny" aria-label="Huvudmeny" className="absolute inset-x-0 top-16 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-line bg-canvas shadow-soft">
          <ul className="flex flex-col px-5 py-3">
            {navItems.map((item) => {
              const active = isActive(item, pathname);
              const cls = cn("flex w-full items-center justify-between py-3.5 text-left text-base text-ink-muted", active && "font-medium text-ink");
              if (!item.groups) {
                return (
                  <li key={item.label} className="border-b border-line last:border-0">
                    <Link href={item.href} aria-current={active ? "page" : undefined} onClick={() => setOpen(false)} className={cls}>
                      {item.label}
                    </Link>
                  </li>
                );
              }
              const expanded = section === item.label;
              return (
                <li key={item.label} className="border-b border-line last:border-0">
                  <button type="button" onClick={() => setSection(expanded ? null : item.label)} aria-expanded={expanded} className={cls}>
                    {item.label}
                    <ChevronDown className={cn("size-4 transition-transform", expanded && "rotate-180")} aria-hidden />
                  </button>
                  {expanded && (
                    <div className="flex flex-col gap-2 pb-3">
                      {item.groups.map((g, i) => (
                        <div key={g.title ?? i} className="flex flex-col">
                          {g.title && <span className="px-3 pt-2 pb-1 text-xs font-medium text-ink-subtle">{g.title}</span>}
                          {g.links.map((l) => (
                            <MenuLink key={l.href} link={l} pathname={pathname} onNavigate={() => setOpen(false)} className="py-2.5" />
                          ))}
                        </div>
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}
