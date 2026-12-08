# Designsystem

Se live-versionen på `/designsystem`. Tokens finns i `src/app/globals.css`.

- **Bas:** varm off-white (`canvas`), vit yta, sandtoner för paneler, grafit text.
- **Accent:** djup skogsgrön (`forest-800`). Grönt används sparsamt.
- **Nivåfärger:** brons, silver, guld, platina och huvudpartner används bara för sponsringsnivåer och diplom, alltid tillsammans med nivåns namn.
- **Typografi:** Inter för gränssnitt och brödtext (tabellsiffror via `tabular`). Newsreader för alla `h1` och `h2`, diplom, plakett och rapportrubriker. Stora nyckeltal använder `display-number`.
- **Form:** radie 6 px, tunna linjer, generöst med luft. Undvik kort i kort, gradienter, emojis.
- **Siffror:** "1 578 948 kr", "1,6 mnkr", "54 %". Varje siffra ska räknas fram ur data.

## Byta grafisk profil

Allt som hör till varumärket samlas så att en ny profil kan läggas in utan att sidorna ändras:

1. **Namn, slogan och logotyp:** `src/brand/brand.ts`. Lägg logotypen i `public/brand/` och sätt `logoSrc` (och `logoSrcInverted` för mörk bakgrund). Utan fil ritas den nuvarande ordmärket.
2. **Färger:** blocket "Varumärkesfärger" i `src/app/globals.css` (`forest-*`, `sand-*`, `canvas`).
3. **Typsnitt:** `--font-sans` och `--font-serif` i `globals.css` samt importen av @fontsource i `src/app/layout.tsx`.

## Komponenter

`Button`, `ButtonLink`, `Badge`, `TierMark`, `Stat`, `FundingBar`, `ProjectVisual`, `ProjectCard`, `Container`, `Logo`.

Säljsidor byggs av blocken i `src/components/marketing/blocks.tsx`: `Section` (ton canvas, surface, sand eller dark), `BigStat`, `Quote`, `ValueColumn` och `CtaBand`.

Grafer: `YearBars` och `CategoryBars` i `src/components/charts/charts.tsx` och `RegionMap` (schematisk karta över Västsverige) i `region-map.tsx`. En serie per graf i skogsgrönt, värdet alltid utskrivet och tooltip vid hovring.

Komponenterna är skrivna i shadcn/ui-stil (cva + Tailwind) direkt i repot, eftersom shadcn-registret inte gick att nå från utvecklingsmiljön.

## Bilder

Riktiga foton saknas än. `ProjectVisual` ritar en lugn platshållare i projektets färgton med bildbeskrivningen som alt-text. När licensierade foton finns sätts `image.src`.
