/**
 * Intervjuguiden för företagsintervjuerna: områden, huvudfrågor, följdfrågor,
 * motprestationer och tjänster för betalningsvilja.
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
};

export type GuideQuestion = {
  id: string;
  text: string;
  followUps: FollowUp[];
  showIf?: ShowIf;
};

/** Är villkoret uppfyllt för de här svaren? Utan villkor: alltid. */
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
// Motprestationer (poängsättning 1–5)
// ---------------------------------------------------------------------------

export type OfferingArea = {
  id: AreaId;
  title: string;
  offerings: { id: string; label: string }[];
};

export type AreaId = "marketing" | "impact" | "finance" | "network" | "people";

export const OFFERING_AREAS: OfferingArea[] = [
  {
    id: "marketing",
    title: "Marknadsföring och exponering",
    offerings: [
      { id: "signage", label: "Fysisk skyltning vid projektet" },
      { id: "digital_exposure", label: "Digital exponering av varumärket" },
      { id: "photos", label: "Professionella bilder" },
      { id: "film", label: "Professionellt filmmaterial" },
      { id: "social_posts", label: "Färdiga inlägg till sociala medier" },
      { id: "storytelling", label: "Artiklar och storytelling" },
      { id: "local_media", label: "Synlighet i lokal media" },
      { id: "usage_rights", label: "Rätt att använda material i egen marknadsföring" },
    ],
  },
  {
    id: "impact",
    title: "Samhällsnytta och hållbarhet",
    offerings: [
      { id: "impact_report", label: "Rapport över konkret samhällsnytta" },
      { id: "kpis", label: "Mätbara resultat och nyckeltal" },
      { id: "sdg", label: "Koppling till relevanta hållbarhetsmål" },
      { id: "long_term_followup", label: "Långsiktig uppföljning av samhällsnyttan" },
      { id: "certification", label: "Avtryck-certifiering" },
      { id: "diploma", label: "Diplom och utmärkelser" },
    ],
  },
  {
    id: "finance",
    title: "Ekonomi och administration",
    offerings: [
      { id: "bookkeeping", label: "Underlag för bokföring" },
      { id: "valuation_docs", label: "Dokumentation och värdering av motprestationer" },
      { id: "deductibility", label: "Underlag för bedömning av avdragsrätt" },
      { id: "quality_assurance", label: "Kvalitetssäkring av projekt" },
      { id: "ongoing_followup", label: "Löpande projektuppföljning" },
      { id: "less_admin", label: "Minskad egen administration" },
    ],
  },
  {
    id: "network",
    title: "Nätverk och affärsnytta",
    offerings: [
      { id: "network_access", label: "Tillgång till ett lokalt företagsnätverk" },
      { id: "network_events", label: "Nätverksträffar och företagsevent" },
      { id: "business_contacts", label: "Nya affärskontakter" },
      { id: "customer_intros", label: "Introduktioner till potentiella kunder" },
      { id: "joint_marketing", label: "Gemensamma marknadsföringsaktiviteter" },
      { id: "company_collabs", label: "Samarbeten med andra företag" },
    ],
  },
  {
    id: "people",
    title: "Medarbetare och kunder",
    offerings: [
      { id: "employer_brand", label: "Stärkt arbetsgivarvarumärke" },
      { id: "employee_engagement", label: "Möjlighet att engagera medarbetare i projekt" },
      { id: "staff_activities", label: "Gemensamma personalaktiviteter" },
      { id: "involve_customers", label: "Möjlighet att involvera företagets kunder" },
    ],
  },
];

export const ALL_OFFERINGS = OFFERING_AREAS.flatMap((a) => a.offerings.map((o) => ({ ...o, areaId: a.id })));

export const OFFERING_BY_ID = new Map(ALL_OFFERINGS.map((o) => [o.id, o]));
export const AREA_BY_ID = new Map(OFFERING_AREAS.map((a) => [a.id, a]));

export const RATING_LABELS: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: "Inget värde",
  2: "Litet värde",
  3: "Visst värde",
  4: "Stort värde",
  5: "Mycket stort värde",
};

// ---------------------------------------------------------------------------
// Betalningsvilja, utgår från ett fiktivt sponsringsbelopp på 100 000 kr
// ---------------------------------------------------------------------------

export const WTP_BASE_KR = 100_000;

export type WtpService = {
  id: string;
  label: string;
  description: string;
  /** Motprestationer som tjänsten motsvarar, för att jämföra upplevt värde med betalningsvilja. */
  offeringIds: string[];
};

export const WTP_SERVICES: WtpService[] = [
  {
    id: "marketing_package",
    label: "Färdigt marknadsföringspaket",
    description: "Skyltning, digital exponering, färdiga inlägg, artiklar och rätt att använda materialet.",
    offeringIds: ["signage", "digital_exposure", "social_posts", "storytelling", "local_media", "usage_rights"],
  },
  {
    id: "photo_film",
    label: "Professionell foto- och filmproduktion",
    description: "Fotograf och filmteam vid projektet, material klart att publicera.",
    offeringIds: ["photos", "film"],
  },
  {
    id: "impact_report",
    label: "Samhällsnytta och hållbarhetsrapport",
    description: "Rapport med mätbara resultat, koppling till hållbarhetsmål och uppföljning.",
    offeringIds: ["impact_report", "kpis", "sdg", "long_term_followup"],
  },
  {
    id: "finance_docs",
    label: "Ekonomiska underlag",
    description: "Underlag för bokföring, värdering av motprestationer och avdragsrätt.",
    offeringIds: ["bookkeeping", "valuation_docs", "deductibility"],
  },
  {
    id: "project_followup",
    label: "Projektuppföljning",
    description: "Kvalitetssäkring och löpande uppföljning av projektet.",
    offeringIds: ["quality_assurance", "ongoing_followup", "less_admin"],
  },
  {
    id: "network_membership",
    label: "Medlemskap i företagsnätverk (per år)",
    description: "Lokalt nätverk med träffar, affärskontakter och samarbeten.",
    offeringIds: ["network_access", "network_events", "business_contacts", "customer_intros", "joint_marketing", "company_collabs"],
  },
  {
    id: "complete_package",
    label: "Komplett paket med samtliga tjänster",
    description: "Allt ovan i ett paket.",
    offeringIds: ALL_OFFERINGS.map((o) => o.id),
  },
];

// ---------------------------------------------------------------------------
// Samtalsområden med huvudfrågor och följdfrågor
// ---------------------------------------------------------------------------

/** Id för delfrågor som analysen sammanställer särskilt. */
export const ITEM_IDS = {
  sponsorsToday: "today_any",
  reasons: "why_reasons",
  mainReason: "why_main",
  increaseWilling: "increase_willing",
  increaseAreas: "increase_areas",
  increaseSize: "increase_size",
  networkInterest: "network_interest",
  scenarioChoice: "scenario_choice",
  decider: "decider",
} as const;

const yp = (id: string, text: string): FollowUp => ({ id, text, kind: "yes_partly_no" });
const yn = (id: string, text: string): FollowUp => ({ id, text, kind: "yes_no" });
const ag = (id: string, text: string): FollowUp => ({ id, text, kind: "agree5" });
const single = (id: string, text: string, labels: string[]): FollowUp => ({
  id,
  text,
  kind: "single",
  options: labels.map((l, i) => ({ id: String(i + 1), label: l })),
});
const multi = (id: string, text: string, options: Option[]): FollowUp => ({ id, text, kind: "multi", options });
const prompt = (text: string): FollowUp => ({ text });

export const SCENARIO_TEXT = {
  a: {
    title: "A · Traditionell sponsring",
    body: "100 000 kr till en lokal förening. Exponering på matchtröjor, reklamskyltar och föreningens hemsida.",
  },
  b: {
    title: "B · Projektsponsring via Avtryck",
    body: "100 000 kr till en spontanidrottsplats för barn och ungdomar. Dokumenterad samhällsnytta, professionella bilder och filmer, marknadsföringsmaterial, fysisk exponering och ekonomiska underlag.",
  },
};

export const SURVEY_PURPOSE =
  "Vi vill förstå hur ni arbetar med sponsring i dag, varför, och vad som skulle skapa så mycket mervärde att ni vill göra mer. Det hjälper oss att bygga det som är värt mest för er.";

export const REASONS: Option[] = [
  { id: "goodwill", label: "Goodwill i närområdet" },
  { id: "customers", label: "Nå potentiella kunder" },
  { id: "personal", label: "Personligt engagemang inom företaget" },
  { id: "relation", label: "Personlig koppling, t.ex. barn i föreningen" },
  { id: "brand", label: "Stärka varumärket" },
  { id: "employer", label: "Vara en attraktiv arbetsgivare" },
  { id: "society", label: "Bidra till samhället" },
];

const sponsorsToday: ShowIf = { itemId: "today_any", optionId: "yes" };
const reason = (id: string): ShowIf => ({ itemId: ITEM_IDS.reasons, optionId: id });

export const DRIVERS_SECTION: GuideSection = {
  id: "drivers",
  title: "Nuläge och drivkrafter",
  lead: "Kartlägg vad företaget gör i dag och varför. Klicka i medan de berättar.",
  questions: [
    {
      id: "drivers_today",
      text: "Sponsrar ni något idag?",
      followUps: [
        { id: "today_any", text: "Sponsrar ni något idag?", kind: "single", options: [{ id: "yes", label: "Ja" }, { id: "no", label: "Nej" }] },
        {
          ...multi("today_what", "Vad sponsrar ni?", [
            { id: "clubs", label: "Föreningar" },
            { id: "projects", label: "Enskilda projekt" },
            { id: "orgs", label: "Organisationer" },
            { id: "events", label: "Evenemang" },
            { id: "individuals", label: "Enskilda idrottare" },
          ]),
          showIf: sponsorsToday,
        },
        { ...single("today_scope", "Är det främst lokala eller nationella initiativ?", ["Lokala", "Regionala", "Nationella", "Blandat"]), showIf: sponsorsToday },
        { ...single("today_source", "Söker ni aktivt efter möjligheter eller får ni förfrågningar?", ["Får förfrågningar", "Söker själva", "Båda"]), showIf: sponsorsToday },
        { ...yn("today_budget", "Har ni en årlig budget för sponsring?"), showIf: sponsorsToday },
        { ...single("today_count", "Hur många sponsringsengagemang har ni per år?", ["1", "2–5", "6–10", "Fler än 10"]), showIf: sponsorsToday },
        {
          ...multi("why_not", "Varför inte?", [
            { id: "not_asked", label: "Ingen har frågat" },
            { id: "no_budget", label: "Budget saknas" },
            { id: "hard_choose", label: "Svårt att välja" },
            { id: "no_value", label: "Ser inget värde" },
            { id: "time", label: "Har inte tid" },
          ]),
          showIf: { itemId: "today_any", optionId: "no" },
        },
      ],
    },
    {
      id: "drivers_why",
      text: "Varför väljer ni att sponsra?",
      showIf: sponsorsToday,
      followUps: [
        multi(ITEM_IDS.reasons, "Snabbval: alla skäl som nämns", REASONS),
        { id: ITEM_IDS.mainReason, text: "Vilket är det viktigaste skälet?", kind: "single", options: REASONS },
      ],
    },
  ],
};

/** Fördjupning, bara för de skäl företaget valt. */
export const DEEPEN_SECTION: GuideSection = {
  id: "deepen",
  title: "Nuläge: fördjupning",
  lead: "Frågor om de skäl företaget valde. Skäl de inte nämnde hoppas över.",
  questions: [
    {
      id: "deep_goodwill",
      text: "Goodwill i närområdet: hur fungerar det i dag?",
      showIf: reason("goodwill"),
      followUps: [
        ag("gw_noticed", "Engagemanget ger märkbar goodwill i närområdet"),
        ag("gw_known", "Kunder och boende i området känner till vårt engagemang"),
        yn("gw_more_known", "Vill ni att fler ska känna till det?"),
      ],
    },
    {
      id: "deep_customers",
      text: "Nå potentiella kunder: hur fungerar det i dag?",
      showIf: reason("customers"),
      followUps: [
        ag("cu_new", "Sponsringen har gett oss nya kunder"),
        yn("cu_tracked", "Följer ni upp vilka kunder det ger?"),
        multi("cu_target", "Vilka vill ni nå?", [
          { id: "consumers", label: "Privatpersoner" },
          { id: "companies", label: "Företag" },
          { id: "public", label: "Offentlig sektor" },
        ]),
      ],
    },
    {
      id: "deep_personal",
      text: "Personligt engagemang: hur ser det ut?",
      showIf: reason("personal"),
      followUps: [
        single("pe_driver", "Vem driver engagemanget?", ["VD / ägare", "Medarbetare", "Båda"]),
        single("pe_survive", "Skulle engagemanget finnas kvar om den personen slutade?", ["Ja", "Kanske", "Nej"]),
        yp("pe_visible", "Är det viktigt att engagemanget syns utåt?"),
      ],
    },
    {
      id: "deep_relation",
      text: "Personlig koppling: hur ser det ut?",
      showIf: reason("relation"),
      followUps: [
        single("re_who", "Vem har kopplingen till föreningen?", ["VD / ägare", "Medarbetare", "Kund eller partner"]),
        single("re_expect", "Förväntar ni er något tillbaka?", ["Inget särskilt", "Lite", "Ja, tydligt"]),
        single("re_without", "Skulle ni sponsra utan den personliga kopplingen?", ["Ja", "Kanske", "Nej"]),
      ],
    },
    {
      id: "deep_brand",
      text: "Stärka varumärket: hur fungerar det i dag?",
      showIf: reason("brand"),
      followUps: [
        ag("br_visible", "Vårt varumärke syns tydligt där vi sponsrar"),
        yn("br_measured", "Mäter ni effekten på varumärket?"),
        multi("br_channels", "Var berättar ni om engagemanget?", [
          { id: "web", label: "Hemsida" },
          { id: "linkedin", label: "LinkedIn" },
          { id: "social", label: "Instagram / Facebook" },
          { id: "press", label: "Lokal press" },
          { id: "premises", label: "I butik eller på kontoret" },
          { id: "nowhere", label: "Ingenstans" },
        ]),
      ],
    },
    {
      id: "deep_employer",
      text: "Attraktiv arbetsgivare: hur fungerar det i dag?",
      showIf: reason("employer"),
      followUps: [
        ag("em_recruit", "Sponsringen hjälper oss att rekrytera eller behålla personal"),
        yp("em_involved", "Är medarbetarna involverade?"),
        yn("em_used", "Använder ni engagemanget i rekryteringen?"),
      ],
    },
    {
      id: "deep_society",
      text: "Bidra till samhället: hur fungerar det i dag?",
      showIf: reason("society"),
      followUps: [
        ag("so_difference", "Vi vet vilken skillnad vårt bidrag gör"),
        yp("so_show", "Vill ni kunna visa skillnaden för andra?"),
        yn("so_reported", "Redovisar ni engagemanget i en hållbarhetsrapport?"),
      ],
    },
    {
      id: "drivers_increase",
      text: "Skulle ni kunna tänka er att öka er sponsring om ni fick ett större mervärde?",
      followUps: [
        single(ITEM_IDS.increaseWilling, "Kan ni tänka er att öka?", ["Ja", "Kanske", "Nej"]),
        multi(ITEM_IDS.increaseAreas, "I så fall, inom vilka delar skulle mervärdet behöva finnas?", [
          { id: "marketing", label: "Marknadsföring och exponering" },
          { id: "impact", label: "Samhällsnytta och hållbarhet" },
          { id: "finance", label: "Ekonomi och administration" },
          { id: "network", label: "Nätverk och affärsnytta" },
          { id: "people", label: "Medarbetare och kunder" },
        ]),
        single(ITEM_IDS.increaseSize, "Ungefär hur mycket skulle ni kunna öka?", ["Upp till 10 %", "10–25 %", "25–50 %", "Mer än 50 %", "Vet ej"]),
        prompt("Vad skulle konkret behöva till?"),
      ],
    },
  ],
};

export const VALUE_SECTION: GuideSection = {
  id: "value",
  title: "Motprestation och kundvärde",
  lead: "Vad förväntar sig företaget, vad får de i dag och vad skulle göra sponsringen mer värd?",
  questions: [
    {
      id: "value_expect",
      text: "Vad förväntar ni er att få tillbaka från er sponsring?",
      followUps: [
        yp("expect_logo", "Exponering av logotyp och varumärke?"),
        yp("expect_material", "Bilder, filmer och annat marknadsföringsmaterial?"),
        yp("expect_social", "Innehåll till LinkedIn och andra sociala medier?"),
        yp("expect_impact", "Kommunicera samhällsnyttan?"),
        yp("expect_involve", "Involvera anställda och kunder?"),
        yp("expect_lasting", "Något konkret och bestående att förknippas med?"),
      ],
    },
    {
      id: "value_satisfied",
      text: "Är ni nöjda med det ni får tillbaka idag?",
      followUps: [
        single("satisfied_overall", "Sammantaget nöjda?", ["Ja", "Delvis", "Nej"]),
        ag("sat_feedback", "Vi får tillräckligt med återkoppling"),
        ag("sat_money", "Vi vet vad pengarna används till"),
        ag("sat_ask_material", "Vi behöver själva efterfråga material"),
        ag("sat_internal", "Det är svårt att kommunicera värdet internt"),
        ag("sat_difference", "Vi kan visa vilken konkret skillnad sponsringen gör"),
      ],
    },
    {
      id: "value_more",
      text: "Vad skulle göra er sponsring mer värdefull?",
      followUps: [
        yp("more_material", "Färdigt marknadsföringsmaterial?"),
        yp("more_report", "Rapport över resultat och samhällsnytta?"),
        yp("more_updates", "Löpande uppdateringar?"),
        yp("more_followup", "Uppföljning flera år efteråt?"),
        yp("more_cert", "Certifikat eller kvalitetsmärkning?"),
        yp("more_together", "Synlighet tillsammans med andra lokala företag?"),
      ],
    },
  ],
};

export const FINANCE_SECTION: GuideSection = {
  id: "finance",
  title: "Ekonomi och administration",
  lead: "Vad är krångligt i dag, och hur viktigt är det ekonomiska underlaget?",
  questions: [
    {
      id: "finance_challenges",
      text: "Vilka utmaningar upplever ni kring sponsring idag?",
      followUps: [
        ag("ch_requests_time", "Förfrågningar tar mycket tid"),
        ag("ch_serious", "Det är svårt att bedöma vilka initiativ som är seriösa"),
        ag("ch_value", "Det är svårt att värdera motprestationen"),
        ag("ch_deductibility", "Vi är osäkra kring avdragsrätten"),
        ag("ch_justify", "Det är svårt att motivera kostnaden internt"),
      ],
    },
    {
      id: "finance_docs_importance",
      text: "Hur viktigt är det ekonomiska underlaget?",
      followUps: [
        yp("docs_tax_amount", "Påverkar möjligheten till skatteavdrag sponsringsbeloppet?"),
        yp("docs_valued", "Skulle specificerade och värderade motprestationer vara värdefulla?"),
        yp("docs_ready", "Underlättar färdiga underlag till ekonomiavdelningen?"),
      ],
    },
  ],
};

export const ENGAGEMENT_SECTION: GuideSection = {
  id: "engagement",
  title: "Typ av samhällsengagemang",
  lead: "Vilka initiativ passar företaget, och vad gör ett konkret projekt attraktivt?",
  questions: [
    {
      id: "engagement_types",
      text: "Vilka typer av initiativ skulle ni helst vilja stötta?",
      followUps: [
        multi("engagement_kinds", "Välj alla som passar", [
          { id: "youth", label: "Barn och ungdomar" },
          { id: "health", label: "Fysisk aktivitet och folkhälsa" },
          { id: "safety", label: "Trygghet och gemenskap" },
          { id: "integration", label: "Integration och inkludering" },
          { id: "environment", label: "Miljö och hållbarhet" },
          { id: "local_dev", label: "Utveckling av närområdet" },
        ]),
      ],
    },
    {
      id: "engagement_project_vs_club",
      text: "Vad skulle få er att välja ett konkret samhällsprojekt framför traditionell föreningssponsring?",
      followUps: [
        yp("proj_goal", "Tydligt finansieringsmål?"),
        yp("proj_money", "Se exakt vad pengarna går till?"),
        yp("proj_lasting", "Bestående resultat?"),
        yp("proj_follow", "Följa projektet från idé till färdigställande?"),
        yp("proj_measurable", "Mätbar samhällsnytta?"),
      ],
    },
  ],
};

export const NETWORK_SECTION: GuideSection = {
  id: "network",
  title: "Företagsnätverk",
  lead: "Skulle ett lokalt nätverk göra sponsringen mer värd, och vad ska det i så fall innehålla?",
  questions: [
    {
      id: "network_value",
      text: "Skulle det finnas ett värde i att genom er sponsring bli del av ett lokalt företagsnätverk?",
      followUps: [
        {
          id: ITEM_IDS.networkInterest,
          text: "Hur stort värde skulle det ha?",
          kind: "scale5",
          options: [
            { id: "1", label: "Inget" },
            { id: "2", label: "Litet" },
            { id: "3", label: "Visst" },
            { id: "4", label: "Stort" },
            { id: "5", label: "Mycket stort" },
          ],
        },
        yn("net_member", "Är ni med i något företagsnätverk idag?"),
        prompt("Vad betalar ni och vad får ni ut av medlemskapet?"),
        yp("net_meet", "Träffa andra samhällsengagerade företag?"),
        yp("net_events", "Frukostmöten, föreläsningar och nätverksträffar?"),
        yp("net_business", "Kan affärsmöjligheter motivera en större budget?"),
        yp("net_projects", "Gemensamma samhällsprojekt?"),
        single("net_scope", "Lokalt, regionalt eller nationellt nätverk?", ["Lokalt", "Regionalt", "Nationellt"]),
      ],
    },
  ],
};

export const WTP_SECTION: GuideSection = {
  id: "wtp",
  title: "Betalningsvilja",
  lead: "Skilj på vad som låter bra och vad företaget faktiskt skulle betala för.",
  questions: [
    {
      id: "wtp_budget_increase",
      text: "Vad skulle få er att öka er sponsringsbudget?",
      followUps: [
        yp("inc_exposure", "Bättre exponering?"),
        yp("inc_material", "Mer användbart marknadsföringsmaterial?"),
        yp("inc_impact", "Tydligare samhällsnytta?"),
        yp("inc_finance", "Bättre ekonomiska underlag?"),
        yp("inc_admin", "Mindre administration?"),
      ],
    },
    {
      id: "wtp_pay_services",
      text: "Skulle ni vara villiga att betala för tjänster som ökar värdet av er sponsring?",
      followUps: [
        single("pay_overall", "Villiga att betala?", ["Ja", "Kanske", "Nej"]),
        yn("pay_own_cost", "Har ni kostnader för att själva ta fram material idag?"),
        yn("pay_marketing_budget", "Kan ni använda marknadsföringsbudgeten?"),
        single("pay_package", "Färdigt paket eller välja tjänster själva?", ["Färdigt paket", "Välja själva", "Båda"]),
      ],
    },
  ],
};

export const SCENARIO_SECTION: GuideSection = {
  id: "scenarios",
  title: "Konkreta scenariofrågor",
  lead: "Läs upp båda uppläggen och låt företaget välja. Fråga alltid varför.",
  questions: [
    {
      id: "scenario_question",
      text: "Vilket alternativ är mest attraktivt för er och varför?",
      followUps: [
        {
          id: ITEM_IDS.scenarioChoice,
          text: "Föredraget alternativ",
          kind: "single",
          options: [
            { id: "A", label: "A" },
            { id: "B", label: "B" },
            { id: "equal", label: "Båda lika" },
            { id: "none", label: "Inget" },
            { id: "unknown", label: "Vet ej" },
          ],
        },
        prompt("Vad saknar ni i B?"),
        prompt("Vad skulle ni kunna vara utan?"),
        single("scenario_more_budget", "Skulle ni kunna avsätta en större budget för B?", ["Ja", "Kanske", "Nej"]),
      ],
    },
    {
      id: "scenario_decision_maker",
      text: "Vem inom företaget fattar beslut om sponsring?",
      followUps: [
        single(ITEM_IDS.decider, "Vem beslutar?", ["VD / ägare", "Marknad", "Ledningsgrupp", "Hållbarhet / HR", "Annan"]),
        prompt("Vem behöver övertygas för att ni ska gå vidare?"),
      ],
    },
  ],
};

export const CLOSING_SECTION: GuideSection = {
  id: "closing",
  title: "Avslutande frågor och kommentarer",
  lead: "Runda av och fånga det som inte kom fram tidigare.",
  questions: [
    { id: "closing_perfect_package", text: "Om ni helt fritt fick utforma det perfekta sponsringspaketet, vad skulle ingå?", followUps: [] },
    { id: "closing_say_no", text: "Vad skulle få er att tacka nej till en plattform som Avtryck?", followUps: [] },
    { id: "closing_anything_else", text: "Finns det något viktigt som vi inte har pratat om?", followUps: [] },
  ],
};

export const ALL_SECTIONS: GuideSection[] = [
  DRIVERS_SECTION,
  DEEPEN_SECTION,
  VALUE_SECTION,
  FINANCE_SECTION,
  ENGAGEMENT_SECTION,
  NETWORK_SECTION,
  WTP_SECTION,
  SCENARIO_SECTION,
  CLOSING_SECTION,
];

export const ALL_QUESTIONS = ALL_SECTIONS.flatMap((s) => s.questions.map((q) => ({ ...q, sectionId: s.id, sectionTitle: s.title })));

export const QUESTION_BY_ID = new Map(ALL_QUESTIONS.map((q) => [q.id, q]));

/** Alla delfrågor som går att besvara, med sin huvudfråga. */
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
  return conditionMet(choices, it.questionShowIf) && conditionMet(choices, it.showIf);
}

/** Svaret på en delfråga som läsbar text, t.ex. "Ja" eller "Goodwill i närområdet, Nå potentiella kunder". */
export function itemAnswerText(choices: Record<string, string[]>, itemId: string): string {
  const it = ITEM_BY_ID.get(itemId);
  const ids = choices[itemId] ?? [];
  if (!it || ids.length === 0 || !itemVisible(choices, itemId)) return "";
  const opts = answerOptions(it);
  return ids
    .map((id) => {
      const label = opts.find((o) => o.id === id)?.label ?? id;
      return (it.kind === "agree5" || it.kind === "scale5") && /^[1-5]$/.test(id) ? `${id} – ${label}` : label;
    })
    .join(", ");
}
