# Beslut

| Datum | Beslut | Varför |
| --- | --- | --- |
| 2026-12-08 | Ingen databas i demon. Deterministisk seed-data + localStorage, "Återställ demo" rensar | Snabbast, inga konton eller nycklar, demon ser likadan ut varje gång |
| 2026-12-08 | Affärslogik som rena funktioner i `src/domain`, testade med Vitest | Gränssnittet räknar aldrig själv; samma regler i seed-data och app |
| 2026-12-08 | Belopp i öre som heltal | Inga avrundningsfel |
| 2026-12-08 | Tre separata statusar: granskning, finansiering (framräknad), genomförande | 18 statusar i ett fält blir svårt att hålla konsekvent |
| 2026-12-08 | Bygg det gyllene flödet (demosteg 1–20) före bredd | En visningsbar demo tidigt, marknadsföringspaketet byggs i fas 3 |
| 2026-12-08 | Komponenter i shadcn-stil skrivs direkt i repot | shadcn-registret blockerat i utvecklingsmiljön |
| 2026-12-08 | Typsnitt via @fontsource (Inter, Newsreader) | Ingen nätverkshämtning vid build |
| 2026-12-08 | Antaganden för PO-frågor: 5 % även vid miniminivå; återbetalning som standard; samhällsbudget är planeringssiffra; moms och ränta utanför demon; ingen kartvy i första demon | Planen godkänd med dessa standardval |
| 2026-12-08 | Nordvik Fastigheter har en kurerad historik (8 projekt efter demon) och slumpas aldrig in i seed-data | Huvudföretaget ska bara finnas i sina regioner och ge en trovärdig berättelse |
| 2026-12-08 | Företagets impact visar bara rapporterade, uppmätta eller verifierade värden | Förväntade värden ska inte kunna presenteras som uppnådda |
| 2026-12-08 | Sponsring i demon skapar en utfästelse (pledge); fakturering sker först när insamlingen stängs | Speglar allt-eller-inget och gör återbetalning enkel |
| 2026-12-08 | Diplom och slutrapport som PDF genereras i webbläsaren med @react-pdf/renderer; SoMe-bilder som PNG via html-to-image | Ingen server eller betald tjänst behövs, filerna laddas ner direkt |
| 2026-12-08 | Allt marknadsföringsmaterial (diplom, plakett, SoMe, rapport) byggs från samma data i `src/data/materials.ts` | Siffrorna stämmer alltid överens mellan material och dashboard |
| 2026-12-08 | Demoklockan flyttas fram vid statusbyten (planering +7, genomförande +30, färdigställt +45, milstolpe +14, resultat +30 dagar) | Datum i portal, diplom och rapport blir trovärdiga när flödet visas live |
| 2026-12-08 | Insamlingen kan avslutas i förtid när miniminivån är nådd | Initiativtagaren ska inte behöva vänta ut kampanjen för att börja bygga |
