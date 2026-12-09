/**
 * Avtrycks grafiska profil på ett ställe. När den nya profilen är klar:
 * 1. Lägg logotypen i `public/brand/` och sätt `logoSrc` (och `logoSrcInverted` för mörk bakgrund).
 * 2. Byt färgerna under "Varumärkesfärger" i `src/app/globals.css`.
 * 3. Byt typsnitt i `src/app/layout.tsx` och `--font-sans` / `--font-serif` i `globals.css`.
 * Allt annat i demon läser härifrån och från färgtokens, så inget mer behöver ändras.
 */
export const brand = {
  name: "Avtryck",
  tagline: "Samhällsnytta som företag vill vara med och skapa.",
  /** Sökväg till logotypen, t.ex. "/brand/logo.svg". Tom = det tillfälliga ordmärket används. */
  logoSrc: "/brand/avtryck-logo-primary.svg",
  logoSrcInverted: "/brand/avtryck-logo-white.svg",
} as const;
