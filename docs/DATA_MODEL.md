# Datamodell

Typerna finns i `src/domain/types.ts`. Hela datamängden är en `Dataset`.

| Entitet | Kommentar |
| --- | --- |
| Organization | Initiativtagare |
| Company | Företag. `annualBudgetOre` är en planeringssiffra |
| Project | Tre statusar hålls isär: `reviewStatus` (lagras), `executionStatus` (lagras), finansieringsstatus (räknas fram) |
| FundingLevel | Grundnivå (`goal`, allt eller inget) och utbyggnadsnivåer (`stretch`). Den högsta nivån är finansieringsmålet. Lagras som netto; brutto räknas fram |
| SponsorshipTier | Namn, belopp, motprestationer, platser, exponering |
| BudgetItem | Summerar till ordinarie mål (testat) |
| Sponsorship | Företag + projekt + nivå |
| Transaction | Enda källan till ekonomiska siffror |
| ProjectEvent | Tidslinje: statusbyten, uppdateringar, milstolpar, finansieringshändelser |
| Milestone | Planerat och uppnått datum |
| ImpactMetric / ImpactMeasurement | Förväntat värde, och mätningar av typen rapporterad, uppmätt eller verifierad |
| Review | Granskningspunkter |

## Framräknat, inte lagrat

Insamlat belopp, finansieringsgrad, sålda platser, diplom, plakett, rapporter och företagets samhällsnytta.

Företagets andel av finansieringen = företagets utfästa belopp / projektets totala utfästa belopp (`companyShare`). Resultaten fördelas inte per sponsor: företaget visas med bidrag i kronor och andel av finansieringen, och projektets resultat som helhet (`companyProjectResults`). Då kan inget räknas dubbelt när flera företag backat samma projekt. `companyImpact` i domänen finns kvar men används inte i gränssnittet.

## Väntar

User och roller (demon växlar persona), Order, PremiumService, PartnerStatus, Notification, matchningsfinansiering.

## Lager

- `src/domain/` – rena funktioner och typer, inga beroenden på React.
- `src/data/seed/` – deterministisk demodata.
- `src/data/selectors.ts` – läsfunktioner. Sidor läser data härifrån.
- `src/data/store.ts` – demons tillstånd i webbläsaren (zustand + localStorage). Byts mot ett riktigt datalager senare.
