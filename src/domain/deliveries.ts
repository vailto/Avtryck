import { addYears, FOLLOW_UP_YEARS } from "./execution";
import type { IsoDate } from "./types";

/**
 * Leveransstatus för företagets motprestationer och rapporter.
 * Status räknas fram ur projektets läge, så att översikten och materialet alltid visar samma sak.
 */

/** Hur en leverabel levereras. */
export type DeliveryKind =
  | "at-start" // när grundnivån är nådd och avtalet gäller
  | "ongoing" // löper från att grundnivån är nådd
  | "on-site" // på plats från invigningen och sedan löpande, t.ex. skylten
  | "at-completion" // vid eller strax efter invigningen
  | "articles" // artikelserien, publiceras under bygget
  | "follow-up"; // efter invigningen

export type DeliveryState = "delivered" | "ongoing" | "upcoming";

export const deliveryStateLabel: Record<DeliveryState, string> = {
  delivered: "Levererat",
  ongoing: "Löpande",
  upcoming: "Återstår",
};

export interface ProjectStage {
  /** Grundnivån är nådd, så avtalet gäller och projektet blir av. */
  fundingReached: boolean;
  /** Bygget har börjat. */
  started: boolean;
  completedAt?: IsoDate;
}

export function deliveryState(kind: DeliveryKind, stage: ProjectStage, today: IsoDate): { state: DeliveryState; at?: IsoDate } {
  const done = Boolean(stage.completedAt);
  switch (kind) {
    case "at-start":
      return { state: stage.fundingReached || done ? "delivered" : "upcoming" };
    case "ongoing":
      return { state: stage.fundingReached || done ? "ongoing" : "upcoming" };
    case "on-site":
      return { state: done ? "ongoing" : "upcoming" };
    case "at-completion":
      return { state: done ? "delivered" : "upcoming" };
    case "articles":
      return { state: done ? "delivered" : stage.started ? "ongoing" : "upcoming" };
    case "follow-up": {
      if (!stage.completedAt) return { state: "upcoming" };
      const at = addYears(stage.completedAt, FOLLOW_UP_YEARS);
      return today >= at ? { state: "delivered", at } : { state: "upcoming", at };
    }
  }
}

/** Antal per status, för översiktens sammanfattning. */
export function countDeliveries(states: DeliveryState[]): Record<DeliveryState, number> {
  return {
    delivered: states.filter((s) => s === "delivered").length,
    ongoing: states.filter((s) => s === "ongoing").length,
    upcoming: states.filter((s) => s === "upcoming").length,
  };
}
