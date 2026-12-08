# Ekonomiska regler

All logik finns i `src/domain/` och är testad i `src/domain/__tests__/`.

## Belopp

- Alla belopp lagras som **heltal i öre** (`Ore`). Inga flyttal i affärslogiken.
- Visning sker med `formatSek` och `formatSekCompact` i `src/domain/money.ts`.

## Plattformsavgift

- 5 % av **bruttobeloppet** som faktiskt samlats in (`platformFee`).
- Ett projekts mål räknas fram ur nettobehovet: `grossFromNet(net) = net / 0,95`, avrundat uppåt till hel krona.
- Exempel: 1 500 000 kr netto ger målet 1 578 948 kr.
- Avgiften tas även när ett projekt bara når miniminivån (antagande, PO-fråga 1).

## Finansiering

- Insamlat belopp lagras **aldrig** som ett fält. Det räknas fram ur transaktioner (`projectLedger`).
- `pledge` räknas mot finansieringen. `pledge_cancelled` häver den.
- Finansieringsstatus (`fundingSnapshot`) räknas fram ur transaktioner, granskningsstatus och datum.
- Nivåer: miniminivå, ordinarie mål, extramål, tak (`max`). Ett projekt stängs för sponsring när taket nås.
- En sponsringsnivå kan ha ett max antal platser. `checkSponsorship` stoppar fler, liksom belopp över taket.

## Avslut (`closeCampaign`)

- **Nådd miniminivå:** varje utfästelse faktureras och betalas, avgiften dras och nettot betalas ut.
- **Ej nådd miniminivå:** utfästelserna hävs. Inbetalda belopp återbetalas (`refund`) eller förs tillbaka till företagets samhällsbudget (`returned_to_budget`) beroende på projektets villkor. Standard är återbetalning.
- Överskott flyttas aldrig automatiskt till andra projekt.

## Utanför demon

Riktiga betalningar, moms, ränta på kapital och klientmedel hanteras inte. Belopp visas exklusive moms.
Samhällsbudgeten är en planeringssiffra; inga pengar ligger hos Avtryck.
