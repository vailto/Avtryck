import { netFromGross, platformFee, type Ore } from "./money";

export interface FundingComparisonInput {
  /** Det företagen ger via Avtryck, före avgift. */
  viaAvtryckOre: Ore;
  /** Det föreningen bedömer att den hade fått ihop på egen hand. */
  ownFundraisingOre: Ore;
  /** Föreningens arbetstimmar för egen insamling: ansökningar, samtal, avtal, fakturor, rapporter. */
  ownHours: number;
  /** Föreningens arbetstimmar med Avtryck: ansökan, uppdateringar, slutrapport. */
  avtryckHours: number;
}

/** Jämför egen insamling med insamling via Avtryck. Ren räkning, inga antaganden utöver indata. */
export function compareFunding(i: FundingComparisonInput) {
  const feeOre = platformFee(i.viaAvtryckOre);
  const netOre = netFromGross(i.viaAvtryckOre);
  return {
    feeOre,
    netOre,
    /** Hur mycket mer (eller mindre) projektet får via Avtryck jämfört med egen insamling. */
    differenceOre: netOre - i.ownFundraisingOre,
    hoursSaved: Math.max(0, i.ownHours - i.avtryckHours),
  };
}
