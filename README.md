# Avtryck

*Gör skillnad. Lämna avtryck.*

Interaktiv demo av Avtryck: en plattform där företag finansierar konkreta samhällsprojekt som föreningar genomför. All data är fiktiv och inga riktiga betalningar görs.

## Kom igång

Kräver Node 20+ och pnpm.

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm test       # affärslogik och demodata
pnpm build
```

Ingen databas, inga API-nycklar. Vid första besöket startar man rundturen "Från idé till invigning", som följer fotbollsprojektet genom hela plattformen med en Nästa-knapp, eller väljer att utforska som en roll. Knappen **Guide** nere till höger visar en rundtur för vald roll, byter roll, spelar upp händelser och återställer allt.

## Struktur

```
src/domain/      affärslogik och typer (rena funktioner, testade)
src/data/seed/   deterministisk demodata
src/data/        selectors och demons tillstånd
src/components/  designsystem och komponenter
src/app/         sidor (Next.js App Router)
docs/            produkt, regler, datamodell, design, beslut, färdplan
```

Se `AGENTS.md` för utvecklingsregler och `docs/ROADMAP.md` för faserna.

## Sidor

| Sida | Roll |
| --- | --- |
| `/`, `/projekt`, `/projekt/[slug]` | Alla |
| `/foreningar/[namn]`, `/partner/[namn]` | Alla (profiler) |
| `/foretag`, `/foretag/material` | Företag |
| `/initiativtagare`, `/initiativtagare/ansok` | Förening |
| `/admin`, `/admin/granska/[slug]` | Avtryck |

## Deploy till Fly.io

Repot har en `Dockerfile` och `fly.toml`. Från repots rot:

```sh
fly auth login
fly launch --copy-config --no-deploy   # första gången; byt app-namn om "avtryck" är upptaget
fly deploy
```

Appen körs i Stockholm (`arn`), stängs av när ingen använder den och startar vid nästa besök. Inga miljövariabler behövs.
