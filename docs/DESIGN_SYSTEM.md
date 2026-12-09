# Designsystem

Se live-versionen på `/designsystem`. Tokens finns i `src/app/globals.css`.

- **Källa:** varumärkespaketet v1 (logotyper i `public/brand/`, ikoner och delningsbild i `src/app/`). Primär grön #1B5E3A (`forest-800`), mörkgrön #0E3D29 (`forest-900`), papper #F9F7F2 (`canvas`), guld #C9A64B som accent, aldrig som brödtext.
- **Bas:** varm off-white (`canvas`), vit yta, sandtoner för paneler, grafit text.
- **Accent:** skogsgrön (`forest-800`) för knappar och data. Ljusare grön (`leaf`, knappvarianten `accent`) bara för huvudknappar på mörk bakgrund, som startsidans fotohero.
- **Nivåfärger:** brons, silver, guld, platina och huvudpartner används bara för sponsringsnivåer och diplom, alltid tillsammans med nivåns namn.
- **Typografi:** Inter för gränssnitt och brödtext (tabellsiffror via `tabular`). Rubriker (`h1`, `h2`, `font-display`) i fet Inter med tight spärrning, som i varumärkespaketet. Newsreader används bara på diplom och plakett. Stora nyckeltal använder `display-number`.
- **Form:** radie 8 px på kontroller och 12 px på kort, tunna linjer, generöst med luft. Gradient bara som mörkgrön toning över foton. Inga emojis.
- **Siffror:** "1 578 948 kr", "1,6 mnkr", "54 %". Varje siffra ska räknas fram ur data.

## Byta grafisk profil

Allt som hör till varumärket samlas så att en ny profil kan läggas in utan att sidorna ändras:

1. **Namn, slogan och logotyp:** `src/brand/brand.ts`. Lägg logotypen i `public/brand/` och sätt `logoSrc` (och `logoSrcInverted` för mörk bakgrund). Utan fil ritas den nuvarande ordmärket.
2. **Färger:** blocket "Varumärkesfärger" i `src/app/globals.css` (`forest-*`, `sand-*`, `canvas`).
3. **Typsnitt:** `--font-sans` och `--font-serif` i `globals.css` samt importen av @fontsource i `src/app/layout.tsx`.

## Komponenter

`Button`, `ButtonLink`, `Badge`, `TierMark`, `Stat`, `FundingBar`, `ProjectVisual`, `ProjectCard`, `Container`, `Logo`.

Säljsidor byggs av blocken i `src/components/marketing/blocks.tsx`: `Section` (ton canvas, surface, sand eller dark), `BigStat`, `Quote`, `ValueColumn` och `CtaBand`.

Grafer: `CumulativeArea` (ackumulerat belopp över tid med hovring), `CategoryDonut` (andelar per område, fem fasta kategorifärger `CATEGORY_COLORS` i fast ordning, resten slås ihop till Övrigt, alltid med namn och procent bredvid), `YearBars` och `CategoryBars` i `src/components/charts/charts.tsx` och `RegionMap` (schematisk karta över Västsverige) i `region-map.tsx`. Värdet alltid utskrivet och tooltip vid hovring; färg bär aldrig informationen ensam. Kategorifärgerna är kontrollerade mot färgblindhet; de är dämpade enligt profilen, därför krävs etiketterna.

Komponenterna är skrivna i shadcn/ui-stil (cva + Tailwind) direkt i repot, eftersom shadcn-registret inte gick att nå från utvecklingsmiljön.

## Bilder

PO:s foton ligger i `public/images/foto/` (startsida, företag vid plaketten, aktivitetspark, lekplats, utegym, skatepark, bygge, invigning). De används i startsidans hero, på `/for-foretag` och som projektbilder; utegymmet har bygget och invigningen som galleri (`gallery`). Projekt utan foto visar en illustration eller `ProjectVisual`, en lugn platshållare i projektets färgton med bildbeskrivningen som alt-text. Samma foto används inte för två projekt.
