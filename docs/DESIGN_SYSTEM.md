# Designsystem

Se live-versionen på `/designsystem`. Tokens finns i `src/app/globals.css`.

- **Bas:** varm off-white (`canvas`), vit yta, sandtoner för paneler, grafit text.
- **Accent:** djup skogsgrön (`forest-800`). Grönt används sparsamt.
- **Nivåfärger:** brons, silver, guld, platina och huvudpartner används bara för sponsringsnivåer och diplom, alltid tillsammans med nivåns namn.
- **Typografi:** Inter (gränssnitt, tabellsiffror via `tabular`). Newsreader (`font-serif`) för diplom, plakett och rapportrubriker.
- **Form:** radie 6 px, tunna linjer, generöst med luft. Undvik kort i kort, gradienter, emojis.
- **Siffror:** "1 578 948 kr", "1,6 mnkr", "54 %". Varje siffra ska räknas fram ur data.

## Komponenter

`Button`, `ButtonLink`, `Badge`, `TierMark`, `Stat`, `FundingBar`, `ProjectVisual`, `ProjectCard`, `Container`, `Logo`.

Komponenterna är skrivna i shadcn/ui-stil (cva + Tailwind) direkt i repot, eftersom shadcn-registret inte gick att nå från utvecklingsmiljön.

## Bilder

Riktiga foton saknas än. `ProjectVisual` ritar en lugn platshållare i projektets färgton med bildbeskrivningen som alt-text. När licensierade foton finns sätts `image.src`.
