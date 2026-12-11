import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { PersonaLabel } from "@/components/demo/persona-label";
import { Container } from "./container";
import { MainNav } from "./main-nav";
import { MobileNav } from "./mobile-nav";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur print:hidden">
      <Container className="flex h-16 items-center justify-between gap-3 sm:gap-6">
        <Link href="/" aria-label="Avtryck, till startsidan" className="shrink-0">
          <Logo />
        </Link>
        <MainNav />
        <div className="flex min-w-0 items-center gap-2">
          <PersonaLabel />
          <MobileNav />
        </div>
      </Container>
    </header>
  );
}
