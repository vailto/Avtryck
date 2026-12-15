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

Demon har ingen databas och inga API-nycklar. Det interna intervjuverktyget på `/intervju` sparar i en SQLite-fil (lokalt `./data/intervju.sqlite`, lösenord `intervju` i utvecklingsläge). Knappen **Guide** nere till höger startar rundturen "Från mål till resultat", som följer fotbollsprojektet genom hela plattformen. Guiden byter roll själv, har Föregående och Nästa, spelar upp händelser i rätt steg och kan börja om från början.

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
| `/intervju`, `/intervju/analys`, `/intervju/insikter` | Internt, lösenordsskyddat: företagsintervjuer och analys |

## Deploy till Fly.io

Repot har en `Dockerfile` och `fly.toml`. Från repots rot:

```sh
fly auth login
fly launch --copy-config --no-deploy   # första gången; byt app-namn om "avtryck" är upptaget
fly deploy
```

Appen stängs av när ingen använder den och startar vid nästa besök.

### Intervjuverktyget (`/intervju`)

Intervjuerna sparas i SQLite på en Fly-volym som monteras på `/data`. Deployen i GitHub Actions (`.github/workflows/fly-deploy.yml`) sköter resten: första gången skapar den volymen `intervju_data` och byter ut maskinen mot en med volymen, och vid varje deploy sätter den lösenordet från repots secret `INTERVJU_PASSWORD` (GitHub: Settings › Secrets and variables › Actions). Inget behöver köras lokalt.

Utan `INTERVJU_PASSWORD` är `/intervju` stängt i produktion. Resten av demon behöver inga miljövariabler. Byts lösenordet loggas alla ut.
