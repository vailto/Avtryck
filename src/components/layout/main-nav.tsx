"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useDemo } from "@/data/store";
import { cn } from "@/lib/cn";
import { isActive, navItems, type NavItem, type NavLink } from "./nav-items";

/** Huvudmenyn på dator. Menypunkter med undersidor fäller ut en panel; Om Avtryck är en vanlig länk. */
export function MainNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState<string | null>(null);
  const ref = useRef<HTMLElement>(null);

  // Panelen stängs när en länk väljs, vid klick utanför och med Escape.
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <nav ref={ref} className="hidden items-center gap-7 text-sm md:flex" aria-label="Huvudmeny">
      {navItems.map((item) => {
        const active = isActive(item, pathname);
        const base = cn("flex items-center gap-1 text-ink-muted transition-colors hover:text-ink", active && "font-medium text-ink");
        if (!item.groups) {
          return (
            <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={base}>
              {item.label}
            </Link>
          );
        }
        const isOpen = open === item.label;
        return (
          <div key={item.label} className="relative">
            <button type="button" onClick={() => setOpen(isOpen ? null : item.label)} aria-expanded={isOpen} className={base}>
              {item.label}
              <ChevronDown className={cn("size-3.5 transition-transform", isOpen && "rotate-180")} aria-hidden />
            </button>
            {isOpen && <NavPanel item={item} pathname={pathname} onNavigate={() => setOpen(null)} />}
          </div>
        );
      })}
    </nav>
  );
}

function NavPanel({ item, pathname, onNavigate }: { item: NavItem; pathname: string; onNavigate: () => void }) {
  const groups = item.groups ?? [];
  const plain = groups.filter((g) => !g.title);
  const titled = groups.filter((g) => g.title);
  const wide = titled.length > 1;
  return (
    <div
      className={cn(
        "absolute top-full left-1/2 z-40 mt-4 -translate-x-1/2 rounded-lg border border-line bg-surface p-2 shadow-soft",
        wide ? "w-[36rem]" : "w-72",
      )}
    >
      {plain.map((g, i) => (
        <ul key={i} className="flex flex-col">
          {g.links.map((l) => (
            <li key={l.href}>
              <MenuLink link={l} pathname={pathname} onNavigate={onNavigate} />
            </li>
          ))}
        </ul>
      ))}
      {titled.length > 0 && (
        <div className={cn("grid gap-x-2 gap-y-3 pt-2", plain.length > 0 && "mt-2 border-t border-line", wide && "grid-cols-2")}>
          {titled.map((g) => (
            <div key={g.title} className="flex flex-col">
              <span className="px-3 pt-1 pb-1 text-xs font-medium text-ink-subtle">{g.title}</span>
              <ul className="flex flex-col">
                {g.links.map((l) => (
                  <li key={l.href}>
                    <MenuLink link={l} pathname={pathname} onNavigate={onNavigate} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** En länk i menyn. Byter roll till sidans roll, så att t.ex. Nordviks sidor visas som Nordvik. */
export function MenuLink({ link, pathname, onNavigate, className }: { link: NavLink; pathname: string; onNavigate?: () => void; className?: string }) {
  const setPersona = useDemo((s) => s.setPersona);
  const current = pathname === link.href;
  return (
    <Link
      href={link.href}
      aria-current={current ? "page" : undefined}
      onClick={() => {
        if (link.persona) setPersona(link.persona);
        onNavigate?.();
      }}
      className={cn("block rounded-md px-3 py-2 text-ink hover:bg-sand-100", current && "bg-sand-100 font-medium", className)}
    >
      {link.label}
    </Link>
  );
}
