/**
 * Presentationen av Avtryck: problemet, vad Avtryck är, hur det fungerar och värdet för företagen.
 * Används på `/presentation` och i guidens första steg. Bara påståenden som demon visar eller som är märkta som plan.
 */

export const problems = {
  initiator: {
    title: "Initiativtagaren",
    points: [
      "Tid och kompetens saknas för att paketera och sälja in ett projekt.",
      "Finansieringen hänger på personliga kontakter med några få företag.",
      "Sponsorkontakter, rapporter och kommunikation tar tid från verksamheten.",
    ],
  },
  company: {
    title: "Företaget",
    points: [
      "Förfrågningar är svåra att jämföra och prioritera.",
      "Sponsringen ger sällan något att visa upp efteråt.",
      "Resultat och dokumentation sprids ut på olika kontaktpersoner.",
    ],
  },
};

/** Öppningen: berättelsen om barnen i Backa (välkomstrutan) och varför Avtryck finns (guidens första steg). */
export const backaStory = {
  image: { src: "/images/foto/backa-fore.webp", alt: "Grusplan med två rostiga mål mellan flerfamiljshus i Backa", caption: "Den leriga grusplanen mellan husen i Backa" },
  paragraphs: [
    "Varje eftermiddag får barnen kliva av Kvarnbackens plan när lagträningen börjar. Hundra meter bort ligger en lerig grusplan som ingen använder.",
  ],
  cta: "Föreningen har idén men inte pengarna. Följ hur den blir av.",
  why: {
    title: "Fler barn och unga ska kunna röra på sig tillsammans.",
    body: "Därför finns Avtryck. Vi hjälper människor med en lokal idé, som Kvarnbackens IF och de boende i Backa, att hitta stöd och företag som vill bidra.",
  },
};

/** Det som gör Avtryck till något annat än en insamlingssida. */
export const pillars = [
  { title: "Granskade projekt", body: "Elva kontrollpunkter innan ett projekt får samla in pengar." },
  { title: "Allt eller inget", body: "Når projektet inte grundnivån dras inga pengar. Ingen betalar för ett halvt projekt." },
  { title: "Hjälp hela vägen", body: "Avtryck tar fram budget, material och rapporter, så att initiativtagaren kan lägga tiden på bygget." },
];

/** Hur det fungerar, från båda håll. */
export const lanes = [
  {
    title: "För initiativtagaren",
    lead: "En förening, en grupp boende eller ett företag med en idé för sin plats.",
    steps: [
      "Beskriv idén. Avtryck hjälper till med budget, utgångsläge och mål.",
      "Avtryck granskar planen innan insamlingen öppnar.",
      "Insamlingen startar, och firmorna som lämnat offert bjuds in som partner.",
      "Bygg och svara på en enkel fråga i taget. Avtryck gör material av svaren.",
    ],
  },
  {
    title: "För företaget",
    lead: "Lokala företag som vill att deras sponsring ska synas och märkas.",
    steps: [
      "Hitta granskade projekt nära er egen verksamhet.",
      "Se vad partnernivån ger innan ni bestämmer er.",
      "Följ bygget genom uppdateringar och inlägg där ni taggas.",
      "Få rapporter om nyttan och pengarna, och en uppföljning efter tre år.",
    ],
  },
];

/** Avtrycks del i det finstilta. Procentsatsen och affärsmodellen visas bara på investerarsidan. */
export const FEE_BUDGET_LABEL = "Granskning, spridning och rapporter (Avtryck)";

/**
 * Vad företaget får, sagt på ett ställe. Startsidan, För företag, presentationen och guiden läser härifrån,
 * så att värdet beskrivs likadant överallt.
 */
export const companyValueHeadline = "Ni betalar för något som blir av, syns i flera år och går att redovisa krona för krona.";

export const companyValue: { title: string; short: string; body: string; href?: string; linkLabel?: string }[] = [
  {
    title: "Ett projekt ni kan lita på",
    short: "Granskade projekt, och inga pengar dras under grundnivån",
    body: "Granskat i elva punkter innan insamlingen öppnar. Inga pengar dras om projektet inte når grundnivån.",
  },
  {
    title: "Motprestationer bestämda i förväg",
    short: "Motprestationer som är specade innan ni bestämmer er",
    body: "Ni ser exakt vad partnernivån ger innan ni bestämmer er, och varje motprestation bockas av när den är levererad.",
  },
  {
    title: "Synlighet hela vägen",
    short: "Artikelserie, taggade inlägg, plakett och färdigt material",
    body: "En artikelserie från byggstart till invigning, inlägg där ni taggas vid varje milstolpe, en plakett på plats och färdigt material för era egna kanaler.",
  },
  {
    title: "Rapporter om nyttan och pengarna",
    short: "Slutrapport, ekonomisk rapport och underlag till hållbarhetsredovisningen",
    body: "En slutrapport med före och efter, och en ekonomisk rapport som visar vart pengarna gick mot budgeten. Dessutom underlag till bokföringen och hållbarhetsredovisningen.",
    href: "/for-foretag/exempelrapport",
    linkLabel: "Se en exempelrapport",
  },
  {
    title: "Uppföljning efter tre år",
    short: "Uppföljning efter tre år, med ett nytt reportage att dela",
    body: "Vad förändrades på platsen? Avtryck mäter igen, och svaret blir ett nytt reportage att dela.",
  },
];
