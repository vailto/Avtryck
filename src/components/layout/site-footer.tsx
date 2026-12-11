import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Container } from "./container";

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-forest-900 text-white/70 print:hidden">
      <Container className="flex flex-col gap-8 py-14 md:flex-row md:items-end md:justify-between">
        <div className="flex max-w-sm flex-col gap-4">
          <Logo inverted />
          <p className="text-sm leading-relaxed">
            Avtryck gör det enkelt för företag att finansiera konkreta samhällsprojekt, och för föreningar att genomföra dem.
          </p>
        </div>
        <div className="flex max-w-sm flex-col gap-3">
          <Link href="/bakom-kulisserna" className="text-sm text-white/80 underline-offset-4 hover:text-white hover:underline">
            För investerare och partners: Bakom kulisserna
          </Link>
          <p className="text-xs leading-relaxed text-white/50">
            Detta är en demo. Alla projekt, föreningar, företag, belopp och resultat är fiktiva och inga riktiga betalningar görs.
          </p>
        </div>
      </Container>
    </footer>
  );
}
