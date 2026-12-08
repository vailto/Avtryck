"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDemoData } from "@/data/use-demo-data";
import { cn } from "@/lib/cn";

export function MainNav() {
  const { hydrated, persona } = useDemoData();
  const pathname = usePathname();
  const items = [
    { href: "/projekt", label: "Upptäck projekt" },
    { href: "/#sa-fungerar-det", label: "Så fungerar det" },
    ...(!hydrated || persona.role !== "company" ? [{ href: "/for-foretag", label: "För företag" }] : []),
    ...(!hydrated || persona.role !== "initiator" ? [{ href: "/for-foreningar", label: "För föreningar" }] : []),
    ...(hydrated && persona.role === "company"
      ? [
          { href: "/foretag", label: "Er översikt" },
          { href: "/foretag/material", label: "Material" },
        ]
      : []),
    ...(hydrated && persona.role === "initiator" ? [{ href: "/initiativtagare", label: "Projektportal" }] : []),
    ...(hydrated && persona.role === "admin" ? [{ href: "/admin", label: "Administration" }] : []),
  ];
  return (
    <nav className="hidden items-center gap-7 text-sm md:flex" aria-label="Huvudmeny">
      {items.map((n) => (
        <Link
          key={n.href}
          href={n.href}
          className={cn("text-ink-muted hover:text-ink", pathname === n.href && "font-medium text-ink")}
        >
          {n.label}
        </Link>
      ))}
    </nav>
  );
}
