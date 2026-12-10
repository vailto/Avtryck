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
    "Efter skolan spelar barnen spontanfotboll på Kvarnbackens IF:s konstgräsplan. När lagträningen börjar måste ledarna be dem kliva av mitt i matchen. Det tar emot. Föreningen vill ju att barnen ska komma dit och spela.",
    "Finns det någon annan plats där de kan spela klart? Alldeles i närheten, mellan husen i Backa, ligger en gammal grusplan som blir lerig när det regnar.",
  ],
  question: "Skulle Kvarnbackens IF och de boende kunna rusta upp den tillsammans?",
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
      "Få rapport, material och uppföljning när projektet är klart.",
    ],
  },
];

/** Avtrycks del i det finstilta. Procentsatsen och affärsmodellen visas bara på investerarsidan. */
export const FEE_BUDGET_LABEL = "Granskning, spridning och rapporter (Avtryck)";

/** Värdet för företagen. Det som får företag att gå in och komma tillbaka. */
export const companyValue = [
  {
    title: "Rapporter",
    body: "Slutrapport med före och efter, ert bidrag och levererade motprestationer. Underlag till hållbarhetsredovisningen.",
  },
  {
    title: "Marknadsföring",
    body: "SoMe-paket, plakett och skylt på plats. Avtryck delar projektet i egna kanaler och taggar er.",
  },
  {
    title: "Reportage",
    body: "Artikelserie från byggstart till invigning, och ett reportage när projektet följs upp.",
  },
  {
    title: "Uppföljning",
    body: "Efter tre år: vad förändrades på platsen? Svaren blir ett nytt underlag att dela.",
  },
];
