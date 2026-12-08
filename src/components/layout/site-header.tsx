import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { PersonaLabel } from "@/components/demo/persona-label";
import { Container } from "./container";
import { MainNav } from "./main-nav";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-6">
        <Link href="/" aria-label="Avtryck, till startsidan">
          <Logo />
        </Link>
        <MainNav />
        <PersonaLabel />
      </Container>
    </header>
  );
}
