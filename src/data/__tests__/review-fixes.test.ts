import { describe, expect, it } from "vitest";
import { feeIfClosedNow, fundingTargets } from "@/domain/funding";
import { kr } from "@/domain/money";
import { metricPhrase } from "@/lib/format";
import { exampleBudget, exampleBudgetLines } from "../journey";
import { benefitDelivery } from "../materials";
import { MAIN_PROJECT_ID } from "../seed/catalog";
import { generateDataset } from "../seed/generate";
import { feeExample } from "../selectors";

const data = generateDataset();
const main = data.projects.find((p) => p.id === MAIN_PROJECT_ID)!;

describe("avgiften om insamlingen stängde nu", () => {
  it("är 0 kr under grundnivån och 8 % över den", () => {
    const goal = fundingTargets(main).goal.grossOre;
    expect(feeIfClosedNow(main, goal - 1)).toBe(0);
    expect(feeIfClosedNow(main, kr(1_310_000))).toBe(kr(104_800));
  });

  it("räknas på läget efter Nordvik i investerarexemplet", () => {
    const ex = feeExample(data)!;
    expect(ex.beforeOre).toBe(kr(910_000));
    expect(ex.feeBeforeOre).toBe(0);
    expect(ex.afterOre).toBe(kr(1_310_000));
    expect(ex.feeAfterOre).toBe(kr(104_800));
    expect(ex.netAfterOre).toBe(kr(1_205_200));
  });
});

describe("huvudprojektet", () => {
  it("har samma budget på projektsidan som i projektplanen", () => {
    expect(main.budget.map((b) => [b.label, b.amountOre])).toEqual(exampleBudgetLines().map((b) => [b.label, kr(b.kr)]));
    expect(main.budget.reduce((s, b) => s + b.amountOre, 0)).toBe(exampleBudget().netOre);
  });
});

describe("motprestationer", () => {
  it("märker uppföljningen som planerad och resten som levererat", () => {
    expect(benefitDelivery("Uppföljningsreportage efter tre år", main, "2030-03-01").status).toBe("planned");
    expect(benefitDelivery("Skylt vid planen i tre år", main, "2030-03-01")).toMatchObject({ status: "delivered", href: "#plakett" });
  });
});

describe("resultat i löptext", () => {
  it("upprepar inte enheten och stryker personer före en grupp", () => {
    expect(metricPhrase("personer", "Barn och unga som använder platsen")).toBe("barn och unga använder platsen");
    expect(metricPhrase("besök", "Besök per månad")).toBe("besök per månad");
    expect(metricPhrase("timmar", "Ideella arbetstimmar")).toBe("ideella arbetstimmar");
    expect(metricPhrase("m²", "Ny lekyta")).toBe("m² ny lekyta");
  });
});

describe("lokala sponsorer", () => {
  it("backar huvudprojektet med företag från Västra Götaland och grannlänet", () => {
    const ids = data.sponsorships.filter((s) => s.projectId === MAIN_PROJECT_ID).map((s) => s.companyId);
    for (const id of ids) {
      const c = data.companies.find((x) => x.id === id)!;
      expect(c.regions.some((r) => r === "Västra Götaland" || r === "Halland")).toBe(true);
    }
  });
});
