"use client";

import { BarChart3, Lightbulb, ListChecks, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { cn } from "@/lib/cn";
import { api } from "./api";

const LINKS = [
  { href: "/intervju", label: "Intervjuer", icon: ListChecks },
  { href: "/intervju/analys", label: "Analys", icon: BarChart3 },
  { href: "/intervju/insikter", label: "Produktinsikter", icon: Lightbulb },
];

/** Ram för de interna sidorna: logotyp, intern märkning och navigering mellan intervjuer, analys och insikter. */
export function InternalShell({ children, wide = true }: { children: ReactNode; wide?: boolean }) {
  const pathname = usePathname();
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/95 backdrop-blur print:hidden">
        <div className={cn("mx-auto flex h-16 w-full items-center gap-3 px-4 sm:px-6", wide ? "max-w-7xl" : "max-w-4xl")}>
          <Link href="/intervju" className="flex shrink-0 items-center gap-3" aria-label="Till intervjuöversikten">
            <Logo className="h-7" />
            <span className="hidden rounded-sm bg-forest-50 px-2 py-0.5 text-xs font-semibold text-forest-700 sm:inline">Intern · Kundvalidering</span>
          </Link>
          <nav className="ml-auto flex items-center gap-1" aria-label="Intervjuverktyget">
            {LINKS.map((l) => {
              const active = l.href === "/intervju" ? pathname === "/intervju" : pathname.startsWith(l.href);
              const Icon = l.icon;
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors",
                    active ? "bg-forest-50 text-forest-800" : "text-ink-muted hover:bg-sand-100 hover:text-ink",
                  )}
                >
                  <Icon className="size-4" aria-hidden />
                  <span className="hidden md:inline">{l.label}</span>
                  <span className="sr-only md:hidden">{l.label}</span>
                </Link>
              );
            })}
            <button
              onClick={async () => {
                await api.logout().catch(() => null);
                // Hel omladdning efter in-/utloggning, så att cookien gäller från början.
                // eslint-disable-next-line @next/next/no-location-assign-relative-destination
                window.location.assign("/intervju/logga-in");
              }}
              className="inline-flex h-10 items-center gap-2 rounded-lg px-3 text-sm text-ink-muted hover:bg-sand-100 hover:text-ink"
              aria-label="Logga ut"
            >
              <LogOut className="size-4" aria-hidden />
            </button>
          </nav>
        </div>
      </header>
      <div className={cn("mx-auto w-full flex-1 px-4 py-6 sm:px-6 sm:py-8", wide ? "max-w-7xl" : "max-w-4xl")}>{children}</div>
    </div>
  );
}
