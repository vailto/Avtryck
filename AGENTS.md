# Instruktioner för utvecklingsagenter

Avtryck är en demo av en plattform där företag finansierar samhällsprojekt. Läs `docs/` innan du ändrar något större:
`PRODUCT_VISION.md`, `FINANCIAL_RULES.md`, `DATA_MODEL.md`, `DESIGN_SYSTEM.md`, `DECISIONS.md`, `ROADMAP.md`.

## Regler

- Gränssnittet är på svenska. Koden (namn) på engelska, kommentarer på svenska.
- All affärslogik ligger i `src/domain/` som rena funktioner. Räkna aldrig belopp eller status i komponenter.
- Belopp är heltal i öre. Använd `kr()` för att skapa och `formatSek()` för att visa.
- Insamlat belopp räknas alltid ur transaktioner. Lägg aldrig till ett lagrat "collected"-fält.
- Sidor läser data via `src/data/selectors.ts`, och ändrar via åtgärder i `src/data/store.ts`.
- Demodata genereras i `src/data/seed/`. Allt måste hänga ihop; `src/data/__tests__/seed.test.ts` kontrollerar det.
- Inga döda knappar i demoflödena. Saknas en funktion: dölj den eller markera den tydligt som kommande.
- Inga betalda externa tjänster eller API-nycklar utan PO:s godkännande.
- Uppdatera `docs/DECISIONS.md` när ett beslut tas eller ändras.

## Kvalitet

- `pnpm test`, `pnpm lint` och `pnpm build` ska gå igenom.
- Granska varje ny sida visuellt i webbläsaren (desktop och mobil), inte bara koden.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
