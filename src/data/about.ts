import { FileText, Repeat, ShieldCheck } from "lucide-react";

/** Innehåll för Om Avtryck som också används på investerarsidan Bakom kulisserna. */

/** Källor till texten Varför Avtryck finns. Kontrollerade mot utgivarnas egna sidor. */
export const whySources = [
  {
    label: "Folkhälsomyndigheten: Skolbarn som är fysiskt aktiva rapporterar bättre psykisk hälsa (2021)",
    href: "https://www.folkhalsomyndigheten.se/publikationer-och-material/publikationsarkiv/s/skolbarn-som-ar-fysiskt-aktiva-rapporterar-battre-psykisk-halsa-/",
  },
  {
    label: "Riksidrottsförbundet: Vår idrott – eller deras? Unga idrottares perspektiv på delaktighet (FoU-rapport 2022:2)",
    href: "https://www.rf.se/download/18.7e76e6bd183a68d7b71148a/1664975790750/FOU2022_2%20V%C3%A5r%20idrott%20%E2%80%93%20eller%20deras.pdf",
  },
];

/** Därför vågar företag och föreningar använda Avtryck. */
export const trustPoints = [
  {
    icon: ShieldCheck,
    title: "Granskning före publicering",
    body: "Elva kontrollpunkter innan ett projekt får samla in pengar.",
  },
  {
    icon: Repeat,
    title: "Allt eller inget",
    body: "Når projektet inte grundnivån dras inga pengar. Ingen sponsor betalar för ett halvt projekt.",
  },
  {
    icon: FileText,
    title: "Öppen budget och rapportering",
    body: "Budget, avgift, uppdateringar och resultat syns för alla partners.",
  },
];

/** Så fungerar det, i fyra steg. */
export const aboutSteps = [
  { title: "Föreningen beskriver projektet", body: "Behov, offerter, budget och vad som ska bli bättre. En ansökan räcker." },
  { title: "Avtryck granskar", body: "Elva kontrollpunkter innan insamlingen öppnar." },
  { title: "Företag i närheten går in", body: "De väljer en partnernivå. Pengarna dras först när grundnivån är nådd." },
  { title: "Projektet blir av och följs upp", body: "Föreningen bygger och rapporterar, och partners får material och en slutrapport." },
];
