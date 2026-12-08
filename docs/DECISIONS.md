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
| 2026-12-08 | En ansökan blir direkt ett projekt med granskningsstatus "submitted" och får nivåer, budget och mätpunkter från standardmallarna | Samma datamodell från ansökan till slutrapport; föreningen behöver inte fylla i allt själv |
| 2026-12-08 | Godkännande kräver att alla elva granskningskontroller är ok eller ej aktuella; komplettering och avslag kräver kommentar | Föreningen ska alltid veta varför och vad som saknas |
| 2026-12-08 | Insamlingen startar den dag Avtryck godkänner projektet, med den längd föreningen valt | Ingen tid går förlorad mellan ansökan och publicering |
| 2026-12-08 | Profilsidor: föreningar på `/foreningar/[namn]`, företag på `/partner/[namn]`. Företagsprofilen visar nivå och resultat men inga belopp per projekt | Belopp per företag är affärsinformation; nivån räcker för att visa engagemanget |
| 2026-12-08 | Finansiering i nivåer: grundnivån är allt eller inget, utbyggnadsnivåer ovanpå, procent räknas mot högsta nivån och insamlingen får gå över den. Tak tas bort. Föreningen kan lägga till nivåer under insamlingen | PO, med Kickstarter som förebild |
| 2026-12-08 | Återbetalning av överskott och erbjudande att flytta det till liknande projekt väntar | PO: avvakta så länge |
| 2026-12-08 | Huvudprojektets grundnivå är 1,2 mnkr netto (belysning 1,3 mnkr, komplett 1,45 mnkr) så att Nordviks Main Partner-sponsring gör att projektet blir av | Det starkaste ögonblicket i säljdemon |
| 2026-12-08 | Mobilvyn skjuts upp; demon visas på dator | PO: kan lösas senare |
| 2026-12-08 | Mörkare färger för diskret text (#696e69) och varning (#8f5a16) samt diplomets guld (#75642f) | Alla sidor klarar WCAG AA-kontrast enligt axe |
| 2026-12-08 | Demon ska stå på egen hand som en demo av plattformen, inte som ett säljmanus. Välkomstvy med val av perspektiv, en guide per roll och nedtonade demoverktyg (rollbyte ser ut som ett konto, händelser ligger under "Spela upp händelser") | PO: den som får länken ska kunna utforska själv, och det ska kännas som den riktiga tjänsten |
| 2026-12-08 | Investerarrundtur i guiden och sidan `/bakom-kulisserna` med affärsmodell, spridningsloop, förtroende och vägen framåt (manuellt först, referensprojekt, automatisera). Rollen byts automatiskt i varje steg | PO: investerare ska se både föreningens och företagets flöde och det som sker bakom kulisserna |
| 2026-12-08 | PO:s bildpaket används: illustrationer för fotbollsplan, utegym och grön mötesplats på sex projekt, fotot med barn på planen som startsidans bild och materialmockups (SoMe, diplom, plakett, slutrapport) som exempelbilder på Bakom kulisserna. Lagringsversionen höjs så att sparade demodata får bilderna | Riktiga bilder gör demon trovärdigare |
| 2026-12-08 | Säljsida mot företag på `/for-foretag` (plakett, SoMe, diplom, film, mätbar nytta, slutrapport, partnernivåer, Nordvik som exempel) och kolumnen Framsteg i företagets översikt (insamling mot grundnivån, klara delmål eller klart) | PO: företagen ska se vad de får och hur deras projekt ligger till |
| 2026-12-08 | Initiativresan idé → projektplan (offerter, budget) → finansiering → genomfört visas på `/for-foreningar` som förhandsvisning med exempel; idé och projektplan är markerade som kommande. Alla som lämnat offert får samma erbjudande att bli partner, och det påverkar inte valet av leverantör | PO; erbjudandet får inte påverka upphandlingen |
| 2026-12-08 | Demons huvudrundtur är en enda kedja i elva steg som följer fotbollsprojektet: idé, projektplan, firmorna bjuds in, granskning, insamling, Nordvik backar, Nordviks översikt, föreningen bygger, material, säljsidan för företag och Bakom kulisserna. Guiden byter roll själv, har Nästa-knapp och kan spela upp händelser i rätt steg. Rollrundturerna finns kvar | PO: en kedja att följa i pitchen |
| 2026-12-08 | Guiden visar bara kedjan Från idé till invigning. Guide-knappen startar den från steg 1, eller öppnar den där man är om den redan pågår; Föregående och Nästa. Rollval, rollrundturer och fria scenarier tas bort ur guiden och välkomstvyn | PO: en kedja, inget rollval |
| 2026-12-08 | Område 1, grund och startsida: Newsreader för alla huvudrubriker, varumärket samlat i `src/brand/brand.ts` och färgblocket i `globals.css`, fast meny (Projekt, För företag, För föreningar, Om Avtryck) med kontot och dess länkar i en meny till höger, säljblock i `src/components/marketing/blocks.tsx` och en ny startsida: löfte och två vägar, problemet på båda sidor, så fungerar det, nyttan för föreningar och företag, utegymmet som avslutat exempel, nyckeltal, pågående projekt och avslutande uppmaning | PO: demon ska sälja idén till föreningar, företag och investerare; logotyp och grafisk profil kommer senare från PO |
