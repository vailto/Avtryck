# Färdplan

Det här är Avtrycks enda plan och backlogg. Allt som ska göras, valideras eller bara är en idé står här, i prioritetsordning. Beslut som redan är tagna står i `DECISIONS.md`. Produktens riktning och prioriteringsordning står i `PRODUCT_VISION.md`.

Hur planen läses:

- **Horisont 1** är det vi gör nu.
- **Horisont 2** är frågor som ska besvaras innan något av det långsiktiga byggs. Alla öppna frågor står där, och bara där.
- **Horisont 3** är den riktiga plattformen efter demon.
- **Horisont 4** är långsiktiga produktidéer. De är dokumenterade, inget byggs nu, och funktioner, paket och priser är öppna.

Avdrag utlovas inte någonstans, varken i demon eller i ett erbjudande, förrän avdragsrätten är validerad.

## Klart

- **Grund och gyllene flödet** (fas 1–5, 8–9 december): affärslogik med tester, demodata, hela flödet från ansökan till slutrapport, granskning, profiler, finansiering i nivåer, WCAG AA.
- **Demon som säljer** (godkänd av PO 8 december, områdena 1–8): varumärke och visuellt lyft, startsidan, företagets översikt med hållbarhetsrapport och employer branding, marknadsföringsbiblioteket, referenscase, För föreningar med kalkylator, Bakom kulisserna för investerare, guiden och mobilvyn.
- **Guiden i åtta steg** (10 december): från mål till resultat, med nuläge och mål, motprestationer och treårsuppföljning.
- **Granskningen 10 december åtgärdad** (PR 5 och 6): budget från offerterna, avgiftsexemplet, märkta demosiffror, ett namn på huvudprojektet, "förening" i gränssnittet, tre år överallt, lokala företag backar lokala projekt, Om Avtryck skild från investerarsidan.

## Horisont 1: demon klar att visa

Målet är fortfarande en professionell demo som säljer idén till föreningar, företag och investerare, inte en produktionsklar plattform.

**Väntar på PO**

- **Kontaktvägen** i inbjudan (`brand.contact.href`). Knappen syns inte förrän den är ifylld.
- **Foton för de projekt som fortfarande har illustration** (se `bilder/bildlista.md` i projektmappen).
- **Före och efter i biblioteket**, per projekt. Backaplanen har det redan i rundturen; övriga projekt behöver riktiga foton.

**Kvar från granskningen 10 december** (punkterna 12, 15, 16, 20, 22, 23 och kodkvalitet)

- Nivånamnen följer inte beloppen mellan projekt (Platinum kan kosta mindre än Gold på ett annat projekt). Inför fasta nivåintervall i seeden.
- Netto och brutto blandas mellan portalen och projektsidan, och bruttobeloppen blir udda (1 526 316 kr).
- Folkhälsomålets källa: etiketten säger propositionen, länken går till betänkandet. Låt båda peka på samma dokument.
- Dator, guidens steg 5: kontrollera att panelen inte täcker affärsrutans tredje kort.
- Generiska uppdateringar ("Arbetet är i full gång") visas också på genomförda projekt.
- Kod: nullkontroll i stället för `find(...)!`, ett test som jämför huvudprojektets budget med offerterna, dela upp komponenter över 500 rader när de ändå ändras.

## Horisont 2: validera erbjudandet

Svaren här styr hur erbjudandet, paketen och priserna utformas. Inget i horisont 4 byggs innan de viktigaste frågorna är besvarade.

**Den viktigaste frågan, till potentiella sponsorer:** ”Om ni överväger att lägga 100 000 kr på ett lokalt projekt, vad behöver ni få ut av samarbetet för att kunna motivera investeringen internt? Och vad skulle få er att vilja göra det igen nästa år?”

Övriga frågor att validera:

1. **Partnernivåer och vad de innehåller.** Vad ett företag köper, när det levereras och hur länge det gäller. Vad sponsorn får medan projektet väntar på bygglov eller byggstart. Demon har ett utgångsläge sedan 11 december: grundpaket på alla nivåer, utökade leverabler per nivå och premiumpaket som tillval (`src/data/offer.ts`). Ska nivåbeloppen vara lägsta belopp, så att ett företag kan gå in med mer än nivån, som Sörbacka i exemplet?
2. **Värdering av motprestationer.** En modell som anger omfattning, avtalsperiod och underlag för marknadsvärdet, så att dokumenterade motprestationer kan motsvara partnerpriset.
3. **Avdragsrätt för partnerpaket.** Ett paket ska inte automatiskt utlova fullt avdrag. Ekonomibilagan i 4.6 ger företagets ekonomiavdelning underlag att själv bedöma avdrag och periodisering.
4. **Vad avgiften täcker.** Om Avtryck visar ett utgångsläge (i avgiften, i projektets budget, säljs separat). Stämmer gränsen?
5. **Tillägg som säljs separat.** Vill föreningar köpa marknadsföring av sitt projekt, och företag köpa sponsorpaket? Båda är intäkter och marknadsför samtidigt Avtryck.
6. **Överskott.** Återbetalning i proportion till insatsen, eller erbjudande att flytta överskottet till ett liknande projekt (väntar enligt beslut 8 december).
7. **Uppföljning utan räkning av alla besökare.** Räcker en fråga före (”Hur används platsen i dag, och vad skulle göra att fler vill använda den?”), en fråga efter (”Vad har ni märkt sedan …?”) och en bild före och efter från samma plats för att sponsorn ska vara nöjd? När behövs en uppskattning av användningen, och vilket underlag kan föreningar ta fram själva?
8. **Avgiftsmodell med servicenivåer (förslag 10 december).** Dagens 8 % av insamlat bruttobelopp ersätts av 3 % för initiativtagaren (dras från sponsorbeloppet) och 3 eller 5 % för företaget (läggs ovanpå), vilket ger Avtryck 6–8 % av sponsorbeloppet. Hela förslaget står i 4.6. Demon och `FINANCIAL_RULES.md` ändras inte förrän modellen är validerad. Exempelrapportens premiumpaket på 5 000 kr för 100 000 kr motsvarar 5 %-nivån och valideras med förslaget.

## Horisont 3: plattformen efter demon

Väntar medvetet tills demon har gjort sitt jobb:

- Riktig databas (PostgreSQL) och inloggning.
- Riktiga betalningar via betalpartner och ekonomihantering.
- Avancerad admin.
- Kartvy, matchning av sponsorer och partnerstatus.
- Externa integrationer och automatiserad materialproduktion.

## Horisont 4: långsiktig produkt

Den viktigaste affärsfrågan är vad som får ett företag att vilja gå in med pengar och sedan göra det igen. Företaget ska redan före beslutet förstå vad stödet kan möjliggöra lokalt och vilket värde engagemanget ger den egna verksamheten. Avtrycks uppgift är både att synliggöra det värdet och att faktiskt skapa det.

Grundtanken är att samma uppgifter används flera gånger. Föreningen lämnar en uppgift en gång och får hjälp med projektplanering, sponsoranskaffning och återrapportering. En bild, ett sponsorsvar och några uppföljda mått ska kunna bli en tidslinjepost, en sponsoruppdatering, en artikel, ett socialt inlägg och en partnerrapport, utan att föreningen gör samma jobb flera gånger.

### 4.1 Vad företaget köper

- **Fasta partnernivåer** där företaget före beslutet ser vad som ingår, när det levereras och hur länge det gäller. Exempel med en konstgräsplan: 250 000 kr kan ge namnrättighet eller skyltning under en avtalad period, en artikelserie från byggstart till invigning, synlighet på projektsidan och återkommande uppföljningar.
- **Motprestationer som går att värdera och följa upp.** För varje del anger Avtryck omfattning, avtalsperiod, underlag för marknadsvärdet och vad som faktiskt levererats. Företaget får en rapport med till exempel publicerade artiklar, bilder på skyltning och faktisk räckvidd (se 4.6).
- **Sponsorpaket och marknadsföring som tillägg** för företag och föreningar (se fråga 5 i horisont 2).

### 4.2 Enkelt för föreningen

- **Initiativresan:** idé utan budget, behovet i delar, offerter på allt eller delar, budget ur valda offerter och egna poster, sedan insamling. Firmor som lämnat offert bjuds in som partners, utan att det påverkar valet av leverantör. Visas som demo på `/initiativtagare/ide` och `/initiativtagare/offerter`; att spara idéer, ta emot riktiga offerter och matcha mål och bidrag återstår.
- **Återanvändbara upplägg** för olika projekttyper och storlekar. Föreningen får en enkel plan med milstolpar, ansvarig och nästa uppgift. När belysningen monteras kan uppgiften vara ”Ta en bild och berätta vad ni nu kan göra på kvällarna.”
- På sikt automatiserar Avtryck frågor, påminnelser och utkast, med granskning före publicering.

### 4.3 Nuläge, mål och målbibliotek

- **Nuläge och mål redan i projektplaneringen.** Hjälp föreningen välja ett fåtal mått som säger något om nyttan och är rimliga att följa upp. Om nuläget är okänt föreslår plattformen ett enkelt sätt att ta reda på det. Spara källa, period och mätmetod, så att företaget senare kan visa vad det bidrog med, vilket mål projektet hade och vad som uppnåddes.
- **Databas med kommunala och nationella mål.** Avtryck kopplar initiativet till relevanta, beslutade mål utifrån kommun, målgrupp och vad projektet ska förändra. Varje koppling har en kort motivering och en hänvisning till originalkällan, gärna med sida eller avsnitt. Giltighetstid och version sparas. Börja med nationella mål och de kommuner där Avtryck har projekt. Inga mål eller källor hittas på i demon innan biblioteket finns.
- **Målen styr frågorna.** Backaplanen i demon visar mönstret: före projektet frågar Avtryck ”Hur används grusplanen i dag, och vad skulle göra att fler vill spela här?” och efter upprustningen ”Vad har ni märkt sedan planen fick konstgräs?” Svaren visas med en bild före och efter från samma plats. Uppskattas användningen visas ett avrundat tal eller intervall med ”Så har vi räknat”: förväntat före projektet, uppskattat när det finns underlag efteråt. Saknas underlag räcker det att visa vad som byggts och vad de boende har sett. Sponsorn får sitt bidrag i kronor och sin andel av finansieringen, inte en andel av resultaten.
- **Forskning per projekttyp och kommun:** spontanidrott och fysisk aktivitet, kommunala idrotts- och hållbarhetsmål, nationella mål. Forskningen förklarar varför en satsning är relevant; projektets egna uppgifter visar vad som hände på platsen.

### 4.4 Material och spridning under hela projektet

- **Artikelserie** för större byggen, från beslut och första spadtag till invigning och uppföljning. Vid varje tillfälle får företaget bilder, citat och färdigt material för LinkedIn, nyhetsbrev och intern kommunikation. Före beslutet ska det gå att se vad som ingår, när materialet kommer, var företaget syns och vilka målgrupper det kan nå. Följ upp faktisk räckvidd där det går.
- **Publicering i Avtrycks egna kanaler** som taggar föreningen och sponsorerna och länkar till projektet. Under insamlingen får föreningen ett färdigt inlägg att dela för att nå fler sponsorer, och företagen kan dela samma inlägg. Vid milstolpar och efter uppföljningen får båda en ny anledning att dela. Varje delning kan leda nästa företag direkt till ett projekt som söker fler partners.
- **Före och efter** per projekt i biblioteket (se horisont 1).

### 4.5 Treårsuppföljning, reportage och bestående referenser

- **Treårsuppföljning.** När projektet avslutas schemalägger Avtryck en uppföljning. Inför treårsdagen får sponsorerna några korta frågor och kan bifoga en bild. Föreningen följer upp samma mått som vid projektstart. Avtryck gör ett artikelutkast som publiceras efter granskning och skickas till sponsorerna och föreningen, så att de kan dela det.
- **Två slags reportage:**
  - *Projektreportage* följer ett initiativ och företagen bakom det: hur behovet såg ut, vad varje partner bidrog med, hur till exempel planen används tre år senare jämfört med föreningens mål, med uppmätta resultat och källa, och varför sponsorerna gick med.
  - *Företagsreportage* följer en sponsor över flera initiativ: varför företaget engagerar sig genom Avtryck, hur det väljer projekt, varför det bidrog igen och status och resultat för varje projekt.
- **Alla projekt lever kvar på Avtryck.** Projektsidan finns kvar efter att projektet och partneravtalet avslutats och visar vilka som bidrog, under vilken period, vad som genomfördes och vad uppföljningen visade. Reportagen länkas från både projektets och företagets sida. Sponsorn kan använda projektet som referens, och en annan förening kan se hur ett liknande initiativ planerades, finansierades och följdes upp.

### 4.6 Sponsorrapport med hållbarhetsmål och bokföringsunderlag

Föreslaget av Astra och Martin 10 december. Bara dokumenterat för senare prioritering.

**Varför det är viktigt.** En sponsor ska enkelt kunna svara på fem frågor efter ett projekt: Vad bidrog vi till? Vilken nytta gjorde det? Vad fick vi enligt avtalet? Vad levererades faktiskt? Hur har det värderats? I dag behöver företaget ofta samla ihop svaren från föreningen, marknadsavdelningen och ekonomiavdelningen. Avtrycks mervärde är att underlaget samlas in under projektets gång. Initiativtagaren lämnar en uppdatering en gång, och Avtryck använder den i varje sponsors egen rapport, tillsammans med företagets belopp, avtal och motprestationer.

**1. Sponsorrapport för kommunikation och hållbarhet**

- Företagets bidrag i kronor, dess andel av finansieringen och vad projektet som helhet åstadkommit. Om företaget finansierat något särskilt, exempelvis belysningen, ska det framgå.
- Behovet före projektet och vad som förändrats efteråt, gärna med bilder från samma plats och en kort kommentar från de boende. Förväntad eller uppskattad nytta märks, och det visas hur uppskattningen gjorts. Besök och andra gemensamma resultat fördelas inte mellan sponsorer efter finansieringsandel (se 4.3).
- Koppling till företagets egna hållbarhetsmål och relevanta globala eller svenska mål, förklarad med en konkret mening och källa. För Backa kan exempelvis FN:s delmål 11.7 kopplas till att en grusplan i bostadsområdet rustats upp för spontanspel och är öppen utan bokning. Målen hämtas ur målbiblioteket (4.3).
- Avtalad och levererad exponering sida vid sida. För en skylt: placering, tidsperiod och foto. För ett inlägg: kanal, publiceringsdatum, länk och faktisk räckvidd när den finns.
- Vilka bilder, citat och filmer sponsorn får använda, i vilka kanaler och hur länge. När nästa uppföljning sker och vad som återstår att leverera.

**2. Ekonomibilaga att ladda ner**

- Avtal, beställarreferens, kostnadsställe, projektnummer och datum för bekräftad projektstart. Originalfakturor, eventuell moms, betalningar och kreditfakturor kopplade till rätt projekt och motpart.
- Varje motprestation på en egen rad med avtalad leverans, period, status, leveransbevis och grund för värderingen. För en skylt kan underlaget vara en prislista för en jämförbar skyltplats. Företagets ekonomiavdelning ska kunna bedöma avdrag och periodisering med stöd av bilagan. Ingen nivå marknadsförs med löfte om fullt skatteavdrag.
- Ekonomi väljer ett bokslutsdatum och ser vad som var fakturerat, betalt och levererat just då. En nedladdad, daterad sammanställning ska gå att stämma av även om fler leveranser tillkommer senare.
- Sponsorns kostnad och initiativtagarens avräkning hålls isär: företagets avgift läggs ovanpå sponsorbeloppet och initiativtagarens avgift dras från det (se avgiftsmodellen nedan). Avgifterna tas ut först när grundfinansieringen är säkrad och projektstarten bekräftad.

**3. Föreslagen avgiftsmodell (förslag att validera, fråga 8 i horisont 2)**

Dagens projektavgift på 8 % ersätts av 3 % för initiativtagaren och 3 eller 5 % för företaget. Båda avgifterna beräknas på sponsorbeloppet. Demon och `FINANCIAL_RULES.md` ändras inte förrän modellen är validerad.

- **Initiativtagaren betalar 3 %** för plattformen och projektstödet: bland annat projektsidan, finansieringen, projektuppdateringarna och stödet för uppföljning. Avgiften dras från det insamlade beloppet. Projektets finansieringsmål behöver ta höjd för de 3 % så att pengarna räcker till genomförandet.
- **Företaget väljer en servicenivå**, och avgiften läggs ovanpå sponsorbeloppet. Båda nivåerna innehåller den personliga sponsorrapporten och bokföringsunderlaget ovan.

| Företagets val | Vad företaget får |
| --- | --- |
| 3 %: Vi kommunicerar själva | Rapporten, bokföringsunderlaget och tillgång till projektmaterial som företaget får använda. Företaget skriver och publicerar själv i sina kanaler. |
| 5 %: Avtryck hjälper oss att synas | Allt på 3 %-nivån, och dessutom avtalad hjälp med kommunikationen, exempelvis ett företagsanpassat inlägg med bild, publicering i Avtrycks kanal och dokumentation av exponeringen. Exakt vad som ingår ska synas innan företaget bestämmer sig. |

**Valet görs i två steg.** Först väljer företaget vad det vill sponsra och med vilket belopp. Sedan väljer det hur mycket hjälp det vill ha av Avtryck. Om projektet har en partnernivå, exempelvis Main Partner, styr den vilka rättigheter sponsorn får i själva projektet. Servicenivån styr vad Avtryck hjälper sponsorn att göra med dessa rättigheter.

**Exempel med 100 000 kr i sponsring**

| | Företaget väljer 3 % | Företaget väljer 5 % |
| --- | --- | --- |
| Sponsorbelopp som räknas mot insamlingsmålet | 100 000 kr | 100 000 kr |
| Företagets avgift till Avtryck | 3 000 kr | 5 000 kr |
| Företaget betalar totalt | 103 000 kr | 105 000 kr |
| Initiativtagarens avgift, som dras från sponsorbeloppet | 3 000 kr | 3 000 kr |
| Kvar till projektet | 97 000 kr | 97 000 kr |
| Avtrycks totala intäkt före kostnader | 6 000 kr | 8 000 kr |

Beloppen är före eventuell moms. 6–8 % är Avtrycks sammanlagda intäkt från båda parter, räknad på sponsorbeloppet.

- **När avgifterna betalas.** Företaget gör först ett villkorat åtagande. Fakturering sker när grundfinansieringen är säkrad och initiativtagaren har bekräftat projektstart. Om projektet ställs in före start betalar varken företaget eller initiativtagaren någon avgift.
- **Avdrag.** På 5 %-nivån köper företaget mer kommunikation och exponering. Båda nivåerna ger ekonomiavdelningen underlag för att bedöma avdragsrätten. Avtryck utlovar ingen viss avdragsprocent.
- Exakt betal- och fakturalösning är en separat fråga som kan utredas senare.

**4. Så kan det visas i demon**

Nordvik förhandsvisar ett exempel på sin rapport redan när företaget väljer att sponsra. Efter projektet finns två tydliga val: ”Visa sponsorrapport” och ”Ladda ner underlag till ekonomi”. Rapport och ekonomibilaga ingår på både 3- och 5-procentsnivån. På den högre nivån får företaget dessutom hjälp med innehåll, publicering och exponering.

**Senare:** en årsöversikt där företag som stöttat flera projekt ser sina samlade kostnader, vilka platser och hållbarhetsmål projekten berör, vad som levererats och vad som återstår. Den återanvänder samma projektunderlag, så att föreningen slipper rapportera samma sak flera gånger.

### 4.7 Årets Avtryck

Utforska en årlig utmärkelse, inspirerad av hur Gasell uppmärksammar företag. Möjliga kategorier: årets möjliggörare, lokala samarbetspartner, långsiktiga engagemang och initiativ. Öppna kriterier och dokumenterade insatser ska göra det möjligt även för ett mindre företag att uppmärksammas. Föreningen och projektet lyfts tillsammans med företaget, med en konkret motivering.
