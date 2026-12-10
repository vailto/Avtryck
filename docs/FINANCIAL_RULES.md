# Ekonomiska regler

All logik finns i `src/domain/` och är testad i `src/domain/__tests__/`.

## Belopp

- Alla belopp lagras som **heltal i öre** (`Ore`). Inga flyttal i affärslogiken.
- Visning sker med `formatSek` och `formatSekCompact` i `src/domain/money.ts`.

## Plattformsavgift

- 8 % av **bruttobeloppet** som faktiskt samlats in (`platformFee`).
- Ett projekts mål räknas fram ur nettobehovet: `grossFromNet(net) = net / 0,92`, avrundat uppåt till hel krona.
- Exempel: 1 500 000 kr netto ger målet 1 578 948 kr.
- Avgiften tas på hela det insamlade beloppet, även den del som ligger över målet.

## Finansiering

- Insamlat belopp lagras **aldrig** som ett fält. Det räknas fram ur transaktioner (`projectLedger`).
- `pledge` räknas mot finansieringen. `pledge_cancelled` häver den.
- Finansieringsstatus (`fundingSnapshot`) räknas fram ur transaktioner, granskningsstatus och datum.
- Projektet byggs i nivåer. **Grundnivån** är allt eller inget och avgör om projektet blir av. Nivåerna ovanpå (utbyggnader) visar vad mer pengarna räcker till.
- Den högsta nivån är **finansieringsmålet** som visas utåt, och procenten räknas mot den (t.ex. "132 % uppnått"). Insamlingen får gå över den; föreningens plan för överskottet (`surplusPlan`) visas på projektsidan. Det finns inget tak, men sponsornivåernas platser begränsar antalet stora sponsorer.
- Föreningen kan lägga till nivåer medan insamlingen pågår. Sponsorerna får en uppdatering.
- Senare (ej byggt): återbetalning av överskott i proportion till insatsen, eller erbjudande att flytta överskottet till liknande projekt.
- En sponsringsnivå kan ha ett max antal platser. `checkSponsorship` stoppar fler, liksom belopp över taket.

## Avslut (`closeCampaign`)

- **Nådd grundnivå:** varje utfästelse faktureras och betalas, avgiften dras och nettot betalas ut.
- **Ej nådd grundnivå:** utfästelserna hävs. Inbetalda belopp återbetalas (`refund`) eller förs tillbaka till företagets samhällsbudget (`returned_to_budget`) beroende på projektets villkor. Standard är återbetalning.
- Överskott flyttas aldrig automatiskt till andra projekt.

## Utanför demon

Riktiga betalningar, moms, ränta på kapital och klientmedel hanteras inte. Belopp visas exklusive moms.
Samhällsbudgeten är en planeringssiffra; inga pengar ligger hos Avtryck.
