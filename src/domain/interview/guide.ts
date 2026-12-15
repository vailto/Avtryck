/**
 * Intervjuguiden för företagsintervjuerna: nuläge (sponsorskap och vad de ger),
 * vad som fungerar, var mervärdet kan finnas, krångel, scenario och avslutning.
 *
 * Allt innehåll ligger här så att frågorna kan justeras utan att gränssnittet eller analysen ändras.
 * Id:n får inte bytas när intervjuer redan är sparade, eftersom svaren lagras per id.
 * Nya frågor kan läggas till fritt; gamla svar på borttagna frågor ligger kvar i databasen men visas inte.
 */

export type Option = { id: string; label: string };

export type ChoiceSpec = {
  /** Flera val eller ett val. */
  multi: boolean;
  options: Option[];
};

/**
 * Hur en följdfråga besvaras med ett tryck.
 * - yes_no: Ja, Nej, Vet ej
 * - yes_partly_no: Ja, Delvis, Nej
 * - agree5: påstående, 1 Instämmer inte alls … 5 Instämmer helt, och Vet ej
 * - scale5: skala 1–5 med egna ändpunkter
 * - single / multi: egna alternativ
 */
export type AnswerKind = "yes_no" | "yes_partly_no" | "agree5" | "scale5" | "single" | "multi";

/** Visas bara när en annan delfråga har ett visst svar, t.ex. fördjupning för valda skäl. */
export type ShowIf = { itemId: string; optionId: string };

export type FollowUp = {
  /** Saknas id är följdfrågan bara ett stöd för samtalet och besvaras i anteckningen. */
  id?: string;
  text: string;
  kind?: AnswerKind;
  options?: Option[];
  showIf?: ShowIf;
  /**
   * Väljs bland svaren på en annan flervalsfråga, t.ex. viktigaste området bland de valda.
   * Visas bara när fler än ett alternativ valts där.
   */
  pickFrom?: string;
  /** Högst så här många val (flerval). */
  max?: number;
};

export type GuideQuestion = {
  id: string;
  text: string;
  followUps: FollowUp[];
  showIf?: ShowIf;
};

/**
 * Är villkoret uppfyllt? Delfrågan som villkoret pekar på måste själv vara synlig,
 * så att t.ex. fördjupningen om skäl försvinner om svaret ändras till att de inte sponsrar.
 */
export function conditionMet(choices: Record<string, string[]>, cond: ShowIf | undefined): boolean {
  if (!cond) return true;
  return (choices[cond.itemId] ?? []).includes(cond.optionId) && itemVisible(choices, cond.itemId);
}

export type GuideSection = {
  id: string;
  title: string;
  /** Kort stöd till intervjuaren, visas under rubriken. */
  lead: string;
  questions: GuideQuestion[];
};

export const AGREE_OPTIONS: Option[] = [
  { id: "1", label: "Instämmer inte alls" },
  { id: "2", label: "Instämmer delvis inte" },
  { id: "3", label: "Varken eller" },
  { id: "4", label: "Instämmer delvis" },
  { id: "5", label: "Instämmer helt" },
  { id: "unknown", label: "Vet ej" },
];

/** Svarsalternativen för en följdfråga. */
export function answerOptions(fu: FollowUp): Option[] {
  switch (fu.kind) {
    case "yes_no":
      return [
        { id: "yes", label: "Ja" },
        { id: "no", label: "Nej" },
        { id: "unknown", label: "Vet ej" },
      ];
    case "yes_partly_no":
      return [
        { id: "yes", label: "Ja" },
        { id: "partly", label: "Delvis" },
        { id: "no", label: "Nej" },
      ];
    case "agree5":
      return AGREE_OPTIONS;
    default:
      return fu.options ?? [];
  }
}

// ---------------------------------------------------------------------------
// Företagsuppgifter
// ---------------------------------------------------------------------------

export const INDUSTRIES = [
  "Bygg och fastighet",
  "Handel",
  "Bank, finans och försäkring",
  "Tillverkning och industri",
  "IT och tech",
  "Konsult och tjänster",
  "Transport och logistik",
  "Energi och miljö",
  "Hotell, restaurang och besöksnäring",
  "Vård och hälsa",
  "Media och kommunikation",
  "Annan bransch",
] as const;

export const ROLES = [
  "VD / ägare",
  "Marknadschef",
  "Hållbarhetsansvarig",
  "HR-chef",
  "Ekonomichef / CFO",
  "Försäljningschef",
  "Annan roll",
] as const;

export const GEOGRAPHIES = ["Lokalt", "Regionalt", "Nationellt", "Internationellt"] as const;

// ---------------------------------------------------------------------------
// Svarsalternativ
// ---------------------------------------------------------------------------

export const SPONSOR_TYPES: Option[] = [
  { id: "club", label: "Förening" },
  { id: "event", label: "Evenemang" },
  { id: "project", label: "Projekt eller insamling" },
  { id: "org", label: "Organisation" },
  { id: "athlete", label: "Enskild idrottare" },
];

/** Beloppsspann per år. min och max i kronor, max null = uppåt öppet. */
export const AMOUNT_RANGES: (Option & { minKr: number; maxKr: number | null })[] = [
  { id: "lt25", label: "Under 25 000 kr", minKr: 0, maxKr: 25_000 },
  { id: "25-100", label: "25 000–100 000 kr", minKr: 25_000, maxKr: 100_000 },
  { id: "100-250", label: "100 000–250 000 kr", minKr: 100_000, maxKr: 250_000 },
  { id: "250-500", label: "250 000–500 000 kr", minKr: 250_000, maxKr: 500_000 },
  { id: "500-1000", label: "500 000–1 miljon kr", minKr: 500_000, maxKr: 1_000_000 },
  { id: "gt1000", label: "Över 1 miljon kr", minKr: 1_000_000, maxKr: null },
];

export const AGREEMENT_FORMS: Option[] = [
  { id: "written", label: "Skriftligt avtal" },
  { id: "verbal", label: "Muntligt" },
  { id: "none", label: "Inget avtal" },
];

export const AGREEMENT_LENGTHS: Option[] = [
  { id: "once", label: "En gång" },
  { id: "year", label: "Ett år" },
  { id: "years", label: "Flera år" },
  { id: "ongoing", label: "Löpande" },
];

export const REASONS: Option[] = [
  { id: "goodwill", label: "Goodwill i närområdet" },
  { id: "customers", label: "Nå potentiella kunder" },
  { id: "relation", label: "Personlig koppling" },
  { id: "customer_ask", label: "En kund bad oss" },
  { id: "youth", label: "Barn och unga" },
  { id: "personal", label: "Personligt engagemang" },
  { id: "brand", label: "Stärka varumärket" },
  { id: "employer", label: "Attraktiv arbetsgivare" },
  { id: "society", label: "Bidra till samhället" },
];

/** Vad företaget får tillbaka för sponsringen. */
export const RETURNS: Option[] = [
  { id: "exposure", label: "Exponering på arena, skyltar och tröjor" },
  { id: "digital", label: "Digital exponering" },
  { id: "events", label: "Event och biljetter" },
  { id: "hospitality", label: "Loge eller hospitality" },
  { id: "travel", label: "Resor" },
  { id: "partner", label: "Partner- eller titelstatus" },
  { id: "network", label: "Nätverksträffar" },
  { id: "media", label: "Bilder och film" },
  { id: "visit", label: "Besök eller föreläsning från föreningen" },
  { id: "report", label: "Återrapport" },
  { id: "staff", label: "Aktivitet för personalen" },
  { id: "naming", label: "Namn på något" },
  { id: "nothing", label: "Inget särskilt" },
];

export const RETURN_BY_ID = new Map(RETURNS.map((r) => [r.id, r]));

export const BENEFITS: Option[] = [
  { id: "new_customers", label: "Nya kunder" },
  { id: "existing_customers", label: "Vårda befintliga kunder" },
  { id: "brand", label: "Stärkt varumärke" },
  { id: "goodwill", label: "Goodwill lokalt" },
  { id: "staff", label: "Personalvård och stolthet" },
  { id: "recruitment", label: "Rekrytering" },
  { id: "contacts", label: "Affärskontakter" },
  { id: "pride", label: "Stolthet" },
  { id: "none", label: "Ingen tydlig nytta" },
];

export const VALUE_OPTIONS: Option[] = [
  { id: "1", label: "Inget värde" },
  { id: "2", label: "Litet" },
  { id: "3", label: "Visst" },
  { id: "4", label: "Stort" },
  { id: "5", label: "Mycket stort värde" },
];

/** Var sponsorskapet värt pengarna? Sparas i Sponsorship.satisfaction. */
export const SATISFACTION_OPTIONS: Option[] = [
  { id: "1", label: "Inte alls" },
  { id: "2", label: "Knappt" },
  { id: "3", label: "Delvis" },
  { id: "4", label: "Ja" },
  { id: "5", label: "Absolut" },
];

export const ORIGINS: Option[] = [
  { id: "asked", label: "Vi blev tillfrågade" },
  { id: "sought", label: "Vi sökte själva" },
  { id: "personal", label: "Via någon i företaget" },
  { id: "customer", label: "Via en kund eller partner" },
];

export const RENEW: Option[] = [
  { id: "yes", label: "Ja" },
  { id: "maybe", label: "Kanske" },
  { id: "no", label: "Nej" },
];

// ---------------------------------------------------------------------------
// Sponsorskap: ett kort per förening, evenemang eller initiativ
// ---------------------------------------------------------------------------

export const SURVEY_PURPOSE =
  "Vi vill förstå hur ni sponsrar i dag och vad ni vill få ut av det.";

/** Delfrågor som ställs för varje motprestation företaget får. Svaren sparas som ret.<motprestation>.<nyckel>. */
export const RETURN_QUESTIONS: { key: "value" | "benefit" | "used" | "seen"; text: string; kind: AnswerKind; options?: Option[] }[] = [
  { key: "value", text: "Hur värdefullt är det för er?", kind: "scale5", options: VALUE_OPTIONS },
  { key: "benefit", text: "Vilken nytta ger det?", kind: "multi", options: BENEFITS },
  { key: "used", text: "Använder ni det aktivt?", kind: "yes_partly_no" },
  { key: "seen", text: "Ser ni vad det ger er?", kind: "yes_partly_no" },
];

export function returnItemId(returnId: string, key: string): string {
  return `ret.${returnId}.${key}`;
}

/** Delfrågorna för en motprestation, som vanliga klickrader. */
export function returnItems(returnId: string): (FollowUp & { id: string })[] {
  return RETURN_QUESTIONS.map((q) => ({ id: returnItemId(returnId, q.key), text: q.text, kind: q.kind, options: q.options }));
}

// ---------------------------------------------------------------------------
// Frågor som klickas i
// ---------------------------------------------------------------------------

/** Id för delfrågor som analysen sammanställer särskilt. */
export const ITEM_IDS = {
  sponsorsToday: "today_any",
  whyNot: "why_not",
  missing: "missing",
  challenges: "challenges",
  renewDrivers: "renew_drivers",
  best: "best",
  worst: "worst",
  top3: "outcome_top3",
  least: "outcome_least",
  offerTop3: "offer_top3_pick",
  justify: "justify",
  hinders: "hinders",
  decider: "decider",
  followUpOk: "followup_ok",
  wantsResults: "wants_results",
} as const;

const single = (id: string, text: string, options: Option[]): FollowUp => ({ id, text, kind: "single", options });
const multi = (id: string, text: string, options: Option[]): FollowUp => ({ id, text, kind: "multi", options });
const YES_NO: Option[] = [
  { id: "yes", label: "Ja" },
  { id: "no", label: "Nej" },
];

export const TODAY_SECTION: GuideSection = {
  id: "today",
  title: "Nuläge",
  lead: "Ett kort per sponsorskap.",
  questions: [
    {
      id: "today",
      text: "Sponsrar ni något idag?",
      followUps: [
        single(ITEM_IDS.sponsorsToday, "Sponsrar ni något idag?", YES_NO),
        {
          ...multi(ITEM_IDS.whyNot, "Varför inte?", [
            { id: "not_asked", label: "Ingen har frågat" },
            { id: "no_budget", label: "Budget saknas" },
            { id: "hard_choose", label: "Svårt att välja" },
            { id: "no_value", label: "Ser inget värde" },
            { id: "time", label: "Har inte tid" },
            { id: "other_ways", label: "Stöttar på annat sätt" },
          ]),
          showIf: { itemId: ITEM_IDS.sponsorsToday, optionId: "no" },
        },
      ],
    },
  ],
};

export const MISSING_SECTION: GuideSection = {
  id: "missing",
  title: "Vad fungerar?",
  lead: "",
  questions: [
    {
      id: "missing",
      text: "Vad saknar ni?",
      followUps: [
        multi(ITEM_IDS.missing, "Välj alla som stämmer", [
          { id: "material", label: "Material att använda själva" },
          { id: "money", label: "Besked om vad pengarna gjorde" },
          { id: "effect", label: "Mätbar effekt" },
          { id: "companies", label: "Kontakt med andra företag" },
          { id: "staff", label: "Att involvera personalen" },
          { id: "finance", label: "Underlag för ekonomi och avdrag" },
          { id: "lasting", label: "Något bestående att visa upp" },
          { id: "contact", label: "En tydlig kontaktperson" },
          { id: "local", label: "Lokal förankring" },
          { id: "nothing", label: "Inget" },
        ]),
      ],
    },
    {
      id: "renew_drivers",
      text: "Vad avgör om ni fortsätter?",
      followUps: [
        multi(ITEM_IDS.renewDrivers, "Välj alla som stämmer", [
          { id: "relation", label: "Personlig relation" },
          { id: "visible", label: "Att vi syns" },
          { id: "customers", label: "Att kunderna reagerar" },
          { id: "staff", label: "Att personalen engagerar sig" },
          { id: "proof", label: "Att vi ser vad pengarna gör" },
          { id: "price", label: "Priset" },
          { id: "club", label: "Hur föreningen sköter sig" },
          { id: "easy", label: "Att det är enkelt" },
          { id: "results", label: "Föreningens resultat" },
          { id: "habit", label: "Vana" },
        ]),
      ],
    },
    {
      id: "challenges",
      text: "Vad är krångligt?",
      followUps: [
        multi(ITEM_IDS.challenges, "Välj alla som stämmer", [
          { id: "requests", label: "Många förfrågningar" },
          { id: "serious", label: "Svårt att veta vad som är seriöst" },
          { id: "internal", label: "Svårt att visa värdet internt" },
          { id: "deduction", label: "Oklart med avdrag" },
          { id: "followup", label: "Hinner inte följa upp" },
          { id: "use", label: "Hinner inte använda det vi får" },
          { id: "say_no", label: "Svårt att säga nej" },
          { id: "nothing", label: "Inget krångel" },
        ]),
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// Bästa och sämsta sponsorskapet
// ---------------------------------------------------------------------------

export const EXPERIENCE_SECTION: GuideSection = {
  id: "experience",
  title: "Bästa och sämsta",
  lead: "Nu eller tidigare.",
  questions: [
    {
      id: "best",
      text: "Vad gjorde det bästa bra?",
      followUps: [
        multi(ITEM_IDS.best, "Välj alla som stämmer", [
          { id: "visible", label: "Vi syntes" },
          { id: "customers", label: "Kunderna lade märke till det" },
          { id: "staff", label: "Personalen engagerade sig" },
          { id: "proof", label: "Vi såg vad pengarna gjorde" },
          { id: "relation", label: "Bra relation med föreningen" },
          { id: "easy", label: "Enkelt, lite eget arbete" },
          { id: "cause", label: "Något vi brann för" },
          { id: "lasting", label: "Något som blev kvar" },
          { id: "network", label: "Nya kontakter" },
          { id: "material", label: "Bra material" },
        ]),
      ],
    },
    {
      id: "worst",
      text: "Vad gjorde det sämsta dåligt?",
      followUps: [
        multi(ITEM_IDS.worst, "Välj alla som stämmer", [
          { id: "invisible", label: "Vi syntes inte" },
          { id: "no_feedback", label: "Ingen återkoppling" },
          { id: "time", label: "Tog mycket tid" },
          { id: "charity", label: "Kändes som en ren gåva" },
          { id: "badly_run", label: "Föreningen skötte det dåligt" },
          { id: "no_effect", label: "Ingen märkbar effekt" },
          { id: "expensive", label: "För dyrt" },
          { id: "broken", label: "Löften hölls inte" },
          { id: "none", label: "Inget dåligt" },
        ]),
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// Vad vill ni få ut? Neutrala resultat, inte Avtrycks funktioner
// ---------------------------------------------------------------------------

/** Läses upp före resultatfrågorna. Beskriver, frågar inte. */
export const OUTCOMES_INTRO = "Säg hur viktigt varje sak är för er, oavsett om ni får det i dag.";

export const OUTCOMES: { id: string; label: string }[] = [
  { id: "reputation", label: "Gott rykte lokalt" },
  { id: "visibility", label: "Synas" },
  { id: "new_customers", label: "Nya kunder" },
  { id: "existing_customers", label: "Vårda kunder" },
  { id: "staff_pride", label: "Stolt personal" },
  { id: "recruitment", label: "Rekrytering" },
  { id: "sustainability", label: "Hållbarhetsarbetet" },
  { id: "cause", label: "Stödja något vi gillar" },
  { id: "youth", label: "Barn och unga" },
  { id: "safety", label: "Tryggare område" },
  { id: "network", label: "Träffa företag" },
  { id: "proof", label: "Se vad pengarna gjorde" },
  { id: "lasting", label: "Något som blir kvar" },
  { id: "easy", label: "Lite eget arbete" },
];

export const OUTCOME_BY_ID = new Map(OUTCOMES.map((o) => [o.id, o]));

export function outcomeItemId(outcomeId: string): string {
  return `outcome.${outcomeId}`;
}

export const IMPORTANCE_OPTIONS: Option[] = [
  { id: "1", label: "Inte viktigt" },
  { id: "2", label: "Lite" },
  { id: "3", label: "Ganska" },
  { id: "4", label: "Viktigt" },
  { id: "5", label: "Mycket viktigt" },
  { id: "unknown", label: "Vet ej" },
];

const outcomeOptions = OUTCOMES.map((o) => ({ id: o.id, label: o.label }));

export const OUTCOMES_SECTION: GuideSection = {
  id: "outcomes",
  title: "Vad vill ni få ut?",
  lead: "",
  questions: [
    ...OUTCOMES.map((o) => ({
      id: `outcome_${o.id}`,
      text: o.label,
      followUps: [{ id: outcomeItemId(o.id), text: o.label, kind: "scale5" as const, options: IMPORTANCE_OPTIONS }],
    })),
    {
      id: "outcome_top3",
      text: "Topp 3?",
      followUps: [{ ...multi(ITEM_IDS.top3, "Topp 3", outcomeOptions), max: 3 }],
    },
    {
      id: "outcome_least",
      text: "Minst viktig?",
      followUps: [single(ITEM_IDS.least, "Minst viktig?", outcomeOptions)],
    },
  ],
};

// ---------------------------------------------------------------------------
// Det här skulle ni kunna få: visa vad som är möjligt, efter de spontana svaren
// ---------------------------------------------------------------------------

/** Läses upp före erbjudandefrågorna. Beskriver, frågar inte. */
export const OFFERS_INTRO =
  "Med Avtryck går sponsringen till ett konkret projekt i närområdet, till exempel en idrottsplats. Säg hur värdefull varje del vore för er.";

export const OFFERS: { id: string; label: string }[] = [
  { id: "lasting", label: "Något som finns kvar" },
  { id: "impact_report", label: "Rapport om samhällsnyttan" },
  { id: "finance_report", label: "Ekonomisk redovisning" },
  { id: "esg", label: "Underlag för hållbarhetsrapport" },
  { id: "material", label: "Bilder och film" },
  { id: "social", label: "Färdiga inlägg" },
  { id: "follow", label: "Följa bygget" },
  { id: "opening", label: "Invigning" },
  { id: "staff", label: "Personalen deltar" },
  { id: "network", label: "Träffa andra sponsorer" },
  { id: "signage", label: "Skylt på plats" },
  { id: "certificate", label: "Diplom att visa upp" },
];

export const OFFER_BY_ID = new Map(OFFERS.map((o) => [o.id, o]));

export function offerItemId(offerId: string): string {
  return `offer.${offerId}`;
}

const VALUE_WITH_UNKNOWN: Option[] = [...VALUE_OPTIONS, { id: "unknown", label: "Vet ej" }];

export const OFFERS_SECTION: GuideSection = {
  id: "offers",
  title: "Det här skulle ni kunna få",
  lead: "",
  questions: [
    ...OFFERS.map((o) => ({
      id: `offer_${o.id}`,
      text: o.label,
      followUps: [{ id: offerItemId(o.id), text: o.label, kind: "scale5" as const, options: VALUE_WITH_UNKNOWN }],
    })),
    {
      id: "offer_top3",
      text: "Topp 3?",
      followUps: [{ ...multi(ITEM_IDS.offerTop3, "Topp 3", OFFERS.map((o) => ({ id: o.id, label: o.label }))), max: 3 }],
    },
  ],
};

// ---------------------------------------------------------------------------
// Beslut och hinder
// ---------------------------------------------------------------------------

export const DECISION_SECTION: GuideSection = {
  id: "decision",
  title: "Beslut och hinder",
  lead: "",
  questions: [
    {
      id: "decider",
      text: "Vem beslutar om sponsring?",
      followUps: [
        single(ITEM_IDS.decider, "Vem beslutar om sponsring?", [
          { id: "ceo", label: "VD eller ägare" },
          { id: "marketing", label: "Marknad" },
          { id: "management", label: "Ledningsgrupp" },
          { id: "hr", label: "HR eller hållbarhet" },
          { id: "other", label: "Annan" },
        ]),
      ],
    },
    {
      id: "justify",
      text: "Hur motiverar ni det internt?",
      followUps: [
        multi(ITEM_IDS.justify, "Välj alla som stämmer", [
          { id: "none", label: "Behövs inte" },
          { id: "gut", label: "Magkänsla" },
          { id: "visibility", label: "Synlighet" },
          { id: "customers", label: "Effekt på kunder" },
          { id: "sustainability", label: "Hållbarhetsmål" },
          { id: "staff", label: "Personalens engagemang" },
          { id: "local", label: "Lokalt ansvar" },
          { id: "hard", label: "Det är svårt" },
        ]),
      ],
    },
    {
      id: "hinders",
      text: "Vad hindrar mer sponsring?",
      followUps: [
        multi(ITEM_IDS.hinders, "Välj alla som stämmer", [
          { id: "budget", label: "Budget" },
          { id: "measure", label: "Svårt att mäta effekten" },
          { id: "requests", label: "För många förfrågningar" },
          { id: "find", label: "Svårt att hitta rätt" },
          { id: "time", label: "Tidsbrist" },
          { id: "trust", label: "Osäkert vart pengarna går" },
          { id: "admin", label: "För mycket administration" },
          { id: "nothing", label: "Inget" },
        ]),
      ],
    },
  ],
};

export const CLOSING_SECTION: GuideSection = {
  id: "closing",
  title: "Avslutning",
  lead: "",
  questions: [
    {
      id: "closing",
      text: "Avslutande frågor",
      followUps: [
        single(ITEM_IDS.followUpOk, "Får vi återkomma?", YES_NO),
        single(ITEM_IDS.wantsResults, "Vill ni ta del av resultatet?", YES_NO),
      ],
    },
    { id: "closing_anything_else", text: "Något mer?", followUps: [] },
  ],
};

export const ALL_SECTIONS: GuideSection[] = [TODAY_SECTION, MISSING_SECTION, EXPERIENCE_SECTION, OUTCOMES_SECTION, OFFERS_SECTION, DECISION_SECTION, CLOSING_SECTION];

export const ALL_QUESTIONS = ALL_SECTIONS.flatMap((s) => s.questions.map((q) => ({ ...q, sectionId: s.id, sectionTitle: s.title })));

export const QUESTION_BY_ID = new Map(ALL_QUESTIONS.map((q) => [q.id, q]));

/** Alla fasta delfrågor som går att besvara, med sin huvudfråga. Motprestationernas delfrågor ligger för sig. */
export const ALL_ITEMS = ALL_QUESTIONS.flatMap((q) =>
  q.followUps
    .filter((fu): fu is FollowUp & { id: string } => !!fu.id)
    .map((fu) => ({ ...fu, questionId: q.id, questionText: q.text, questionShowIf: q.showIf, sectionId: q.sectionId, sectionTitle: q.sectionTitle })),
);

export const ITEM_BY_ID = new Map(ALL_ITEMS.map((i) => [i.id, i]));

/** Är delfrågan synlig (och därmed giltig) för de här svaren? Svar på dolda delfrågor räknas inte. */
export function itemVisible(choices: Record<string, string[]>, itemId: string): boolean {
  const it = ITEM_BY_ID.get(itemId);
  if (!it) return false;
  if (it.pickFrom && (choices[it.pickFrom]?.length ?? 0) < 2) return false;
  return conditionMet(choices, it.questionShowIf) && conditionMet(choices, it.showIf);
}

/** Alternativen som visas, t.ex. bara de valda områdena när viktigaste området ska väljas. */
export function visibleOptions(fu: FollowUp, choices: Record<string, string[]>): Option[] {
  const opts = answerOptions(fu);
  if (!fu.pickFrom) return opts;
  const chosen = choices[fu.pickFrom] ?? [];
  return opts.filter((o) => chosen.includes(o.id));
}

/** Text för ett svar, t.ex. "Ja" eller "4 – Stort". */
export function answerText(fu: FollowUp, ids: string[]): string {
  const opts = answerOptions(fu);
  return ids
    .map((id) => {
      const label = opts.find((o) => o.id === id)?.label ?? id;
      return (fu.kind === "agree5" || fu.kind === "scale5") && /^[1-5]$/.test(id) ? `${id} – ${label}` : label;
    })
    .join(", ");
}

/** Svaret på en fast delfråga som läsbar text. Tom sträng om obesvarad eller dold. */
export function itemAnswerText(choices: Record<string, string[]>, itemId: string): string {
  const it = ITEM_BY_ID.get(itemId);
  const ids = choices[itemId] ?? [];
  if (!it || ids.length === 0 || !itemVisible(choices, itemId)) return "";
  return answerText(it, ids);
}

export function optionLabel(options: Option[], id: string | null | undefined): string {
  if (!id) return "";
  return options.find((o) => o.id === id)?.label ?? id;
}
