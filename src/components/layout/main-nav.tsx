"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

/** Den publika menyn är densamma för alla. Rollens egna sidor nås via kontot till höger. */
export const navItems = [
  { href: "/projekt", label: "Projekt" },
  { href: "/for-foretag", label: "För företag" },
  { href: "/for-foreningar", label: "För föreningar" },
  { href: "/bakom-kulisserna", label: "Om Avtryck" },
];

export function MainNav() {
  const pathname = usePathname();
  return (
    <nav className="hidden items-center gap-8 text-sm md:flex" aria-label="Huvudmeny">
      {navItems.map((n) => {
        const active = pathname === n.href || pathname.startsWith(`${n.href}/`);
        return (
          <Link key={n.href} href={n.href} aria-current={active ? "page" : undefined} className={cn("text-ink-muted transition-colors hover:text-ink", active && "font-medium text-ink")}>
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}
