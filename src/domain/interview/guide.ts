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
  { id: "none", label: "Ingen tydlig nytta" },
];

export const VALUE_OPTIONS: Option[] = [
  { id: "1", label: "Inget värde" },
  { id: "2", label: "Litet" },
  { id: "3", label: "Visst" },
  { id: "4", label: "Stort" },
  { id: "5", label: "Mycket stort värde" },
];

export const SATISFACTION_OPTIONS: Option[] = [
  { id: "1", label: "Inte alls nöjda" },
  { id: "2", label: "Lite" },
  { id: "3", label: "Ganska" },
  { id: "4", label: "Nöjda" },
  { id: "5", label: "Mycket nöjda" },
];

// ---------------------------------------------------------------------------
// Sponsorskap: ett kort per förening, evenemang eller initiativ
// ---------------------------------------------------------------------------

export const SURVEY_PURPOSE =
  "Vi vill förstå hur ni sponsrar i dag, vad ni får tillbaka och vad som fungerar, så att vi kan bygga det som skapar mest värde för företag som er.";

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
  overall: "offer_overall",
  top3: "offer_top3",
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
  lead: "Vad ger företaget i dag och vad får de tillbaka? Lägg till ett kort per sponsorskap.",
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
      text: "Vad saknar ni i det ni får i dag?",
      followUps: [
        multi(ITEM_IDS.missing, "Klicka i allt som stämmer", [
          { id: "material", label: "Material att använda själva" },
          { id: "money", label: "Besked om vad pengarna gjorde" },
          { id: "effect", label: "Mätbar effekt" },
          { id: "companies", label: "Kontakt med andra företag" },
          { id: "staff", label: "Att involvera personalen" },
          { id: "finance", label: "Underlag för ekonomi och avdrag" },
          { id: "lasting", label: "Något bestående att visa upp" },
          { id: "nothing", label: "Inget" },
        ]),
      ],
    },
    {
      id: "challenges",
      text: "Vad är krångligt med sponsring idag?",
      followUps: [
        multi(ITEM_IDS.challenges, "Klicka i allt som stämmer", [
          { id: "requests", label: "Många förfrågningar" },
          { id: "serious", label: "Svårt att veta vad som är seriöst" },
          { id: "internal", label: "Svårt att visa värdet internt" },
          { id: "deduction", label: "Oklart med avdrag" },
          { id: "followup", label: "Hinner inte följa upp" },
          { id: "nothing", label: "Inget krångel" },
        ]),
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// Det här skulle ni kunna få: en neutral fråga per sak Avtryck kan erbjuda
// ---------------------------------------------------------------------------

/** Läses upp före erbjudandefrågorna. Beskriver, frågar inte. */
export const OFFERS_INTRO =
  "Tanken med Avtryck är att sponsringen går till ett konkret projekt i närområdet som finns kvar, till exempel en spontanidrottsplats. Här följer några saker som ett sådant sponsorskap skulle kunna innehålla. Värdera var och en utifrån vad ni själva har nytta av. Det är lika viktigt för oss att höra vad som inte spelar någon roll.";

export const OFFERS: { id: string; label: string; question: string }[] = [
  {
    id: "lasting",
    label: "Något bestående",
    question: "Hur värdefullt är det för er att sponsringen går till något som finns kvar i många år, till exempel en idrottsplats?",
  },
  {
    id: "impact_report",
    label: "Rapport om samhällsnyttan",
    question: "Hur värdefull är en rapport som visar vilka samhällsmål projektet bidragit till, till exempel folkhälsa och trygghet?",
  },
  {
    id: "finance_report",
    label: "Ekonomisk redovisning",
    question: "Hur värdefull är en redovisning av vad pengarna gick till, med underlag för bokföring och avdrag?",
  },
  {
    id: "material",
    label: "Färdigt material",
    question: "Hur värdefullt är färdiga bilder, filmer och inlägg från projektet att använda i er egen marknadsföring?",
  },
  {
    id: "follow",
    label: "Följa projektet",
    question: "Hur värdefullt är det att få följa projektet med uppdateringar från idé till invigning?",
  },
  {
    id: "staff",
    label: "Engagera personalen",
    question: "Hur värdefullt är det att kunna engagera er personal i projektet, till exempel med en arbetsdag på plats?",
  },
  {
    id: "network",
    label: "Lokalt företagsnätverk",
    question: "Hur värdefullt är det att träffa andra företag som sponsrar samma projekt?",
  },
  {
    id: "signage",
    label: "Synlighet på plats",
    question: "Hur värdefull är en skylt med ert namn vid anläggningen?",
  },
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
  questions: OFFERS.map((o) => ({
    id: `offer_${o.id}`,
    text: o.question,
    followUps: [{ id: offerItemId(o.id), text: o.question, kind: "scale5", options: VALUE_WITH_UNKNOWN }],
  })),
};

export const WHOLE_SECTION: GuideSection = {
  id: "whole",
  title: "Helheten",
  lead: "",
  questions: [
    {
      id: "whole_compare",
      text: "Hur står sig ett sponsorskap med de delar ni värderat högst mot det ni gör i dag?",
      followUps: [
        single(ITEM_IDS.overall, "Hur står sig ett sponsorskap med de delar ni värderat högst mot det ni gör i dag?", [
          { id: "worse", label: "Sämre" },
          { id: "same", label: "Likvärdigt" },
          { id: "better", label: "Bättre" },
          { id: "much_better", label: "Mycket bättre" },
          { id: "unknown", label: "Vet ej" },
        ]),
      ],
    },
    {
      id: "whole_top3",
      text: "Vilka tre av delarna är viktigast för er?",
      followUps: [{ ...multi(ITEM_IDS.top3, "Välj högst tre", OFFERS.map((o) => ({ id: o.id, label: o.label }))), max: 3 }],
    },
    { id: "whole_missing", text: "Saknas något som skulle göra sponsringen mer värd för er?", followUps: [] },
  ],
};

export const CLOSING_SECTION: GuideSection = {
  id: "closing",
  title: "Avslutning",
  lead: "Runda av och fånga det som inte kom fram tidigare.",
  questions: [
    {
      id: "closing",
      text: "Avslutande frågor",
      followUps: [
        single(ITEM_IDS.decider, "Vem beslutar om sponsring?", [
          { id: "ceo", label: "VD eller ägare" },
          { id: "marketing", label: "Marknad" },
          { id: "management", label: "Ledningsgrupp" },
          { id: "hr", label: "HR eller hållbarhet" },
          { id: "other", label: "Annan" },
        ]),
        single(ITEM_IDS.followUpOk, "Får vi återkomma?", YES_NO),
        single(ITEM_IDS.wantsResults, "Vill ni ta del av resultatet?", YES_NO),
      ],
    },
    { id: "closing_anything_else", text: "Finns det något mer ni vill berätta?", followUps: [] },
  ],
};

export const ALL_SECTIONS: GuideSection[] = [TODAY_SECTION, MISSING_SECTION, OFFERS_SECTION, WHOLE_SECTION, CLOSING_SECTION];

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
