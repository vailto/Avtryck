import type { TourStage } from "./store";

/** En artikel i artikelserien om grusplanen i Backa. Texterna är påhittade exempel. */
export interface Article {
  id: "fore" | "under" | "efter";
  /** När i projektet artikeln publiceras. */
  phase: string;
  title: string;
  lead: string;
  body: string[];
  /** Grusplanens läge när artikeln är publicerad. */
  publishedAt: TourStage;
}

/**
 * Artikelserien före, under och efter bygget, som ingår från Gold (`articles` i `src/data/offer.ts`).
 * Avtryck skriver artiklarna utifrån föreningens svar; de publiceras på projektsidan och kan delas av sponsorerna.
 */
export const backaArticles: Article[] = [
  {
    id: "fore",
    phase: "Före bygget",
    title: "Grusplanen i Backa blir konstgräs, och barnen får en egen plan",
    lead: "Kvarnbackens IF och de boende i Backa har länge velat göra något åt den leriga grusplanen mellan husen. Nu är pengarna på plats.",
    body: [
      "När Nordvik gick in som Main Partner nådde insamlingen byggstart. Planen blir en konstgräsplan för spontanspel, utan bokning, där barnen kan gå ner med en boll när de vill.",
      "Föreningen och de boende står för det ideella arbetet: invigningen, skötseln och en grupp vuxna som finns på plats de första kvällarna.",
    ],
    publishedAt: "backed",
  },
  {
    id: "under",
    phase: "Under bygget",
    title: "Markarbetet är klart, nu läggs gräset",
    lead: "Under hösten har grusplanen grävts ur och dränerats. Barnen följer bygget från staketet.",
    body: [
      "Föreningen svarade på Avtrycks frågor under bygget, och svaren blev uppdateringar på projektsidan och inlägg där sponsorerna taggas.",
      "Marken höll för konstgräs, som markundersökningen visade i november. Bygglovet var klart innan insamlingen stängde, så bygget kunde börja direkt.",
    ],
    publishedAt: "completed",
  },
  {
    id: "efter",
    phase: "Efter invigningen",
    title: "Barnen spelar klart",
    lead: "Planen i Backa är invigd. Nu behöver ingen kliva av när lagträningen börjar.",
    body: [
      "Barn, föräldrar och grannar kom till invigningen. Föreningen räknar med 400 till 700 besök i månaden och följer upp hur planen används i tre år.",
      "Nordvik och de andra sponsorerna finns med på plaketten vid planen och i materialet de kan dela i egna kanaler.",
    ],
    publishedAt: "completed",
  },
];

const ORDER: TourStage[] = ["start", "backed", "completed"];

/** Är artikeln publicerad i grusplanens nuvarande läge? */
export function isPublished(article: Article, stage: TourStage): boolean {
  return ORDER.indexOf(stage) >= ORDER.indexOf(article.publishedAt);
}
