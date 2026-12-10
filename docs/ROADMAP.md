# Färdplan

1. **Grund** – repo, designsystem, affärslogik med tester, demodata, Demo Mode-skal. *(klar)*
2. **Gyllene flödet, del 1** (demosteg 1–8) – startsida, Upptäck med sök och filter, projektsida, backa ett projekt, företagets dashboard. *(klar)*
3. **Gyllene flödet, del 2** (demosteg 9–20) – initiativtagarportal, uppdatering, färdigställande, rapportera nytta, diplom (PDF), plakett, SoMe, filmförhandsvisning, slutrapport (PDF), impact dashboard. *(klar)*
   - *Kontrollpunkt: första visningsbara demo.*
4. **Bredd** – projektansökan, admingranskning, profiler, under- och överfinansiering som scenarier. *(klar)*
5. **Polering** – tillgänglighet (WCAG AA), visuell granskning på desktop, genrep och demomanus. *(klar)* Mobilvyn gjordes 10 december: överblick på mobil, detaljer på dator.

## Nästa fas: demon som säljer (godkänd av PO 8 december)

Målet är en professionell demo som säljer idén till föreningar, företag och investerare, inte en produktionsklar plattform. Ett område i taget, med visuell granskning innan nästa.

1. **Visuell grund och varumärke** – logotyp, typografi, foton för alla projekt, fast meny, gemensamma komponenter och grafer.
2. **Startsidan** – säljer hela idén för båda sidor, med genomförda projekt som bevis.
3. **Företagets upplevelse** – dashboard med grafer och karta, employer branding och hållbarhetsrapport, ett andra demoföretag, offentlig profil att länka till.
4. **Marknadsföringsbiblioteket** – materialet i miljö, årlig impact report, pressmaterial, partnermärke, före och efter.
5. **Genomförda projekt som referenscase** – berättelsen från idé till resultat.
6. **Nyttan för initiativtagaren** – det här slipper ni, kalkylator för avgiften, portal som visar att information återanvänds.
7. **Investerarvyn** – via demoläget, byggd efter investerarpresentationen, utan påhittade prognoser.
8. **Demoflöden och mobil.**

Beslut: guiden är en enda kedja. Foton väntar. Grafisk profil och logotyp tas fram av PO och byts in senare. Bakom kulisserna är öppen för alla. Kalkylatorn använder investerarpresentationens exempel som ändringsbart förval. Fler intäktsströmmar visas som ej verifierade möjligheter, utan belopp.

Väntar medvetet: riktiga betalningar, inloggning, ekonomihantering, avancerad admin, automatiserad materialproduktion, externa integrationer.

Efter demon: riktig databas (PostgreSQL) och inloggning, kartvy, matchning, partnerstatus, betalpartner.

## Backlogg

- **Marknadsföring för initiativtagare.** Föreningen kan köpa till marknadsföring av sitt projekt för att nå fler sponsorer.
- **Sponsorpaket för företag.** Företagen kan köpa till olika sponsorpaket. Hur fasta partnernivåer och värderade motprestationer kan fungera beskrivs under Långsiktigt sponsorvärde nedan.
- Båda är intäkter för Avtryck och marknadsför samtidigt Avtryck: kunden betalar för reklamen, och reklamen bär Avtrycks namn.
- **Före och efter i biblioteket.** Jämförelse per projekt mellan platsen före och det som byggdes. Väntar på riktiga foton från PO.
- **Initiativresan.** Idéstadie med gillningar och engagemang, projektplan med offerter och budget, sedan insamling. Firmor som lämnat offert bjuds in som partners. Förhandsvisas på `/for-foreningar`.
- **Uppföljningsartiklar tre år senare.** När ett projekt avslutas planerar Avtryck en uppföljning. Inför treårsdagen får sponsorerna automatiskt några korta frågor och kan skicka med en bild. Avtryck tar fram ett artikelutkast från svaren och föreningens uppföljning. Efter granskning publicerar Avtryck artikeln och skickar länken till de medverkande så att de kan dela den.
  - **Ett initiativ och företagen bakom det.** Hur används till exempel fotbollsplanen i dag, hur blev det jämfört med föreningens mål och vad bidrog varje partner med? Redovisa uppmätta resultat med källa och låt sponsorerna berätta varför de gick med.
  - **Ett företag och initiativen det stöttat.** Samla flera projekt i ett reportage. Fråga företaget varför det engagerar sig genom Avtryck, hur det väljer initiativ och varför det valt att bidra igen. Visa status och tillgängliga resultat för varje projekt.
  - **Bestående referenser.** Alla projektsidor ligger kvar på Avtryck. Länka artiklarna från både projektsidorna och företagets partnersida så att sponsorn kan använda dem som referenser och andra föreningar kan inspireras.

## Långsiktig produkt- och affärsplanering (PO 10 december)

Ska bara dokumenteras, inget byggs nu. Funktioner, paket och priser är fortfarande öppna frågor.

Den viktigaste affärsfrågan är vad som får ett företag att vilja gå in med pengar och sedan göra det igen. Företaget ska redan före beslutet förstå vad stödet kan möjliggöra lokalt och vilket värde engagemanget ger den egna verksamheten. Avtrycks uppgift är både att synliggöra det värdet och att faktiskt skapa det.

1. **Marknadsföringsvärde under hela projektet.** För ett större bygge kan det vara en artikelserie från beslut och första spadtag till invigning och uppföljning. Vid varje tillfälle kan företaget få bilder, citat och färdigt material för exempelvis LinkedIn, nyhetsbrev och intern kommunikation. Före beslutet ska det gå att förstå vad som ingår, när materialet kommer, var företaget får synas och vilka målgrupper det kan nå. Följ upp faktisk räckvidd där det går.
2. **Enkelt arbete för initiativtagaren.** Återanvändbara upplägg för olika projekttyper och storlekar. Föreningen får en enkel plan med milstolpar, ansvarig och nästa uppgift. När belysningen monteras kan uppgiften vara så enkel som ”Ta en bild och berätta vad ni nu kan göra på kvällarna.” Samma svar ska kunna användas till projektets tidslinje, en sponsoruppdatering och ett artikelutkast. På sikt kan Avtryck automatisera frågor, påminnelser och utkast, med möjlighet att granska materialet före publicering.
3. **Nuläge, mål och uppföljning redan i projektplaneringen.** Hjälp föreningen välja ett fåtal mått som säger något om nyttan och är rimliga att följa upp. För en idrottsplan kan Avtryck fråga hur mycket tid som är bokad av lag, hur många timmar som är öppna för spontanspel och hur många som använder platsen vid några bestämda tider. Om nuläget är okänt kan plattformen föreslå ett enkelt sätt att ta reda på det. Spara källa, period och mätmetod så att företaget senare kan visa vad det bidrog med, vilket mål projektet hade och vad som faktiskt uppnåddes tillsammans.
4. **Forskning och samhällsmål på plattformen.** Bygg på sikt upp ett källbelagt underlag per projekttyp och kommun: forskning om spontanidrott och fysisk aktivitet, kommunala idrotts- och hållbarhetsmål samt relevanta nationella mål och initiativ. Använd kunskapen för att ställa bättre frågor till föreningen och sätta projektet i ett större sammanhang. Forskningen kan förklara varför en satsning är relevant. Projektets egna uppgifter visar vad som hände på den aktuella platsen.
5. **Uppmärksamhet i Avtrycks egna kanaler.** Utforska återkommande reportage och en årlig utmärkelse, exempelvis Årets Avtryck, inspirerad av hur Gasell uppmärksammar företag. Möjliga kategorier: årets möjliggörare, lokala samarbetspartner, långsiktiga engagemang och initiativ. Öppna kriterier och dokumenterade insatser ska göra det möjligt även för ett mindre företag att uppmärksammas. Lyft föreningen och projektet tillsammans med företaget och berätta konkret varför de får erkännandet. Reportagen kan vara av två slag:
   - *Projektreportage* följer ett initiativ och företagen bakom det. Hur såg behovet ut, vad bidrog varje partner med och hur används exempelvis planen tre år senare?
   - *Företagsreportage* följer i stället en sponsor över flera initiativ. Varför engagerar sig företaget genom Avtryck, varför valde det just de här projekten och vad har hänt i vart och ett?

### Målbibliotek, målstyrda frågor och spridning (PO 10 december)

Långsiktig produktidé som bara dokumenteras. Den bygger vidare på punkt 3, 4 och 1 ovan.

- **Databas med kommunala och nationella mål.** När en förening beskriver sitt initiativ ska Avtryck automatiskt kunna koppla det till relevanta, beslutade mål utifrån kommun, målgrupp och vad projektet ska förändra. Varje koppling har en kort motivering och en hänvisning till originalkällan, gärna med sida eller avsnitt. Giltighetstid och version sparas, så att hänvisningen går att följa när ett program uppdateras. Börja med relevanta nationella mål och de kommuner där Avtryck har projekt.
- **Målen styr vilka frågor föreningen får.** Om en förening i Göteborg söker pengar till belysning på en fotbollsplan kan Avtryck fråga: ”Ska kvällstiderna bokas av lag eller vara öppna för spontanspel?” Svaret avgör vilka mål som passar och vad som är meningsfullt att följa upp. Vid öppet spel kan nästa fråga vara: ”Hur många kvällstimmar i veckan kan vem som helst spela gratis i dag, och hur många vill ni nå efter upprustningen?” Då får projektet ett nuläge, ett mål och en enkel uppföljning. Relevant forskning kan förklara varför satsningen är intressant. Föreningens egna uppgifter visar vad projektet faktiskt åstadkommit.
- **Samma underlag för löpande publicering och spridning.** På sikt kan Avtryck skapa och publicera inlägg i egna sociala kanaler, tagga initiativtagaren och berörda sponsorer och länka till projektet. Under insamlingen får föreningen ett färdigt inlägg att dela för att nå fler sponsorer, och företagen kan dela samma inlägg för att visa vad de är med och möjliggör. Vid milstolpar och efter uppföljningen får båda en ny anledning att dela, samtidigt som Avtryck når deras nätverk. Underlaget ska också kunna återanvändas i artikelserier och i företagsinlägg som samlar de projekt ett företag backat, aktuell status och dokumenterade resultat.
- **Affärsvärdet för Avtryck.** Föreningen lämnar en uppgift en gång och får hjälp med projektplanering, sponsoranskaffning och återrapportering. Företaget får trovärdigt material att använda under hela samarbetet. Varje delning kan leda nästa intresserade företag direkt till ett projekt som söker fler partners.

### Långsiktigt sponsorvärde (PO 10 december)

Bara planering. Bygger vidare på punkt 1, 3 och 5 ovan och på Sponsorpaket för företag i backloggen.

Grundtanken är att samma uppgifter ska kunna användas flera gånger. En bild, ett sponsorsvar och några uppföljda mått ska kunna bli underlag för en artikel, ett socialt inlägg och en partnerrapport, utan att föreningen behöver göra samma jobb tre gånger.

1. **Vad företaget faktiskt köper.** Fasta partnernivåer där företaget före beslutet kan se vad som ingår, när det levereras och hur länge det gäller. Exempel med en konstgräsplan: ett företag som går in med 250 000 kr kan få namnrättighet eller skyltning under en avtalad period, en artikelserie från byggstart till invigning, synlighet på projektsidan och återkommande uppföljningar. Beskriv också vad sponsorn får redan medan projektet väntar på bygglov eller byggstart.
2. **Motprestationer som går att värdera och följa upp.** Målet är att kunna erbjuda dokumenterade motprestationer som motsvarar hela partnerpriset. För varje del ska Avtryck kunna ange omfattning, avtalsperiod, underlag för marknadsvärdet och vad som faktiskt levererats. Företaget ska kunna få en rapport med till exempel publicerade artiklar, bilder på skyltning och faktisk räckvidd. Ett partnerpaket ska inte automatiskt utlova fullt avdrag.
3. **Enkel treårsuppföljning.** När projektet avslutas schemalägger Avtryck en uppföljning. Inför treårsdagen får sponsorerna några korta frågor och kan bifoga en bild. Föreningen följer upp samma mått som vid projektstart (punkt 3 ovan), till exempel bokade timmar och tid för spontanspel. Avtryck gör ett artikelutkast av svaren och resultaten. Efter granskning publiceras artikeln och skickas till sponsorerna och initiativtagaren. På sikt kan Avtryck också publicera i egna sociala kanaler och tagga de medverkande, så att de enkelt kan dela inlägget vidare.
4. **Alla projekt lever kvar på Avtryck.** Projektsidan finns kvar även efter att projektet och partneravtalet avslutats. Den visar vilka som bidrog, under vilken period, vad som genomfördes och vad uppföljningen visade. Reportagen länkas från både projektets och företagets sida. Sponsorn kan då använda projektet som referens vid nya kundmöten, och en annan förening kan se hur ett liknande initiativ planerades, finansierades och följdes upp.

**Att validera med potentiella sponsorer:** ”Om ni överväger att lägga 100 000 kr på ett lokalt projekt, vad behöver ni få ut av samarbetet för att kunna motivera investeringen internt? Och vad skulle få er att vilja göra det igen nästa år?” Svaren ska styra hur erbjudandet så småningom utformas.

**Att validera också:** en modell för att värdera motprestationerna, och frågan om avdragsrätt för partnerpaket.
