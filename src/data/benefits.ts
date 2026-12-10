/**
 * Innehåll för sidan För föreningar (vad föreningen slipper, vad som återanvänds) och kalkylatorns förval på investerarsidan.
 * Förvalen i kalkylatorn är ett räkneexempel från investerarpresentationen, inte uppmätta värden.
 */
import { kr } from "@/domain/money";

export const calculatorDefaults = {
  viaAvtryckOre: kr(1_600_000),
  ownFundraisingOre: kr(1_500_000),
  ownHours: 350,
  avtryckHours: 60,
};

export const avoided: { title: string; own: string; avtryck: string }[] = [
  {
    title: "Hitta finansiärer",
    own: "Leta fonder och ringa runt till företag, ett i taget.",
    avtryck: "Projektet syns för företag i regionen, och Avtryck hjälper er att nå dem.",
  },
  {
    title: "Ansökningar",
    own: "En ny ansökan för varje fond, med egna mallar och frister.",
    avtryck: "En ansökan. Avtryck granskar den och hjälper er att göra den tydlig.",
  },
  {
    title: "Avtal och fakturor",
    own: "Skriva sponsoravtal, skicka fakturor och jaga betalningar.",
    avtryck: "Avtal, fakturering och betalning sköts av Avtryck. Ni får en utbetalning.",
  },
  {
    title: "Motprestationer",
    own: "Ta fram skyltar, diplom och inlägg till varje sponsor.",
    avtryck: "Diplom, plakett, SoMe-paket och pressmeddelande tas fram åt er ur projektets uppgifter.",
  },
  {
    title: "Rapportering",
    own: "Rapportera till varje fond och sponsor på deras sätt.",
    avtryck: "En slutrapport som når alla partners samtidigt.",
  },
  {
    title: "Risk",
    own: "Börja bygga innan alla pengar är säkra.",
    avtryck: "Allt eller inget. Inget betalas ut förrän grundnivån är nådd.",
  },
];

/** Uppgifterna föreningen lämnar en gång, och var de används igen. */
export const reuseFlow: { input: string; outputs: string[] }[] = [
  { input: "Projektets namn, plats och beskrivning", outputs: ["Projektsida", "Plakett", "Diplom", "Pressmeddelande"] },
  { input: "Budget och offerter", outputs: ["Finansieringsnivåer", "Granskning", "Slutrapport"] },
  { input: "Förväntade resultat", outputs: ["Projektsida", "Sponsorernas översikt", "Resultat mot löfte"] },
  { input: "Uppdateringar och mätningar", outputs: ["Tidslinje", "Sponsorernas översikt", "Impact report", "Slutrapport"] },
];

export const givebacks: { title: string; body: string }[] = [
  { title: "Granskningsstämpel", body: "Projektet är granskat av Avtryck, vilket gör det tryggare för företag att gå in." },
  { title: "Egen projektsida", body: "En sida att länka till från hemsidan, sociala medier och kommunen." },
  { title: "Föreningsprofil", body: "Genomförda projekt och resultat samlas, och gör nästa insamling lättare." },
  { title: "Mallar för rapportering", body: "Färdiga mätpunkter per typ av projekt, så att ni vet vad ni ska följa upp." },
];
