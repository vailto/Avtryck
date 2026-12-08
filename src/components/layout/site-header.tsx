import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { PersonaLabel } from "@/components/demo/persona-label";
import { Container } from "./container";

const nav = [
  { href: "/#projekt", label: "Projekt" },
  { href: "/#sa-fungerar-det", label: "Så fungerar det" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-6">
        <Link href="/" aria-label="Avtryck, till startsidan">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-7 text-sm text-ink-muted md:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="hover:text-ink">
              {n.label}
            </Link>
          ))}
        </nav>
        <PersonaLabel />
      </Container>
    </header>
  );
}
