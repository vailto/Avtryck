/**
 * Intervjuguiden för företagsintervjuerna: områden, huvudfrågor, följdfrågor,
 * motprestationer och tjänster för betalningsvilja.
 *
 * Allt innehåll ligger här så att frågorna kan justeras utan att gränssnittet eller analysen ändras.
 * Id:n får inte bytas när intervjuer redan är sparade, eftersom svaren lagras per id.
 * Nya frågor kan läggas till fritt; gamla svar på borttagna frågor ligger kvar i databasen men visas inte.
 */

export type ChoiceSpec = {
  /** Flera val (t.ex. typ av engagemang) eller ett val (t.ex. intresse på en skala). */
  multi: boolean;
  options: { id: string; label: string }[];
};

export type GuideQuestion = {
  id: string;
  text: string;
  followUps: string[];
  /** Valfritt strukturerat svar som går att sammanställa i analysen. */
  choice?: ChoiceSpec;
};

export type GuideSection = {
  id: string;
  title: string;
  /** Kort stöd till intervjuaren, visas under rubriken. */
  lead: string;
  questions: GuideQuestion[];
};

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

/** Id för frågor som analysen sammanställer särskilt. */
export const QUESTION_IDS = {
  motives: "drivers_why",
  challenges: "finance_challenges",
  engagementTypes: "engagement_types",
  networkInterest: "network_value",
  budgetDrivers: "wtp_budget_increase",
  scenarioChoice: "scenario_choice",
} as const;

/** Följdfrågor skrivs som en lista; texten är densamma som i intervjuguiden. */
const f = (s: string) => s.split(" | ").filter(Boolean);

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

export const DRIVERS_SECTION: GuideSection = {
  id: "drivers",
  title: "Nuläge och drivkrafter",
  lead: "Börja med öppna frågor. Använd följdfrågorna endast om personen behöver hjälp att resonera.",
  questions: [
    {
      id: "drivers_today",
      text: "Hur arbetar ni med sponsring idag?",
      followUps: f(
        "Sponsrar ni föreningar, enskilda projekt eller organisationer? | Är det främst lokala eller nationella initiativ? | Söker ni aktivt efter möjligheter eller får ni förfrågningar? | Har ni en årlig budget för sponsring?",
      ),
    },
    {
      id: QUESTION_IDS.motives,
      text: "Varför väljer ni att sponsra?",
      followUps: f(
        "Stärka varumärket? | Skapa goodwill i närområdet? | Nå potentiella kunder? | Vara en attraktiv arbetsgivare? | Bidra till samhället? | Personligt engagemang inom företaget?",
      ),
      choice: {
        multi: true,
        options: [
          { id: "brand", label: "Stärka varumärket" },
          { id: "goodwill", label: "Goodwill i närområdet" },
          { id: "customers", label: "Nå potentiella kunder" },
          { id: "employer", label: "Attraktiv arbetsgivare" },
          { id: "society", label: "Bidra till samhället" },
          { id: "personal", label: "Personligt engagemang" },
        ],
      },
    },
  ],
};

export const VALUE_SECTION: GuideSection = {
  id: "value",
  title: "Motprestation och kundvärde",
  lead: "Ta reda på vad företaget förväntar sig, vad de får i dag och vad som saknas.",
  questions: [
    {
      id: "value_expect",
      text: "Vad förväntar ni er att få tillbaka från er sponsring?",
      followUps: f(
        "Exponering av logotyp och varumärke? | Bilder, filmer och annat marknadsföringsmaterial? | Innehåll till LinkedIn och andra sociala medier? | Kommunicera samhällsnyttan? | Involvera anställda och kunder? | Något konkret och bestående att förknippas med?",
      ),
    },
    {
      id: "value_satisfied",
      text: "Är ni nöjda med det ni får tillbaka idag?",
      followUps: f(
        "Tillräckligt med återkoppling? | Vet ni vad pengarna används till? | Behöver ni själva efterfråga material? | Svårt att kommunicera värdet internt? | Kan ni visa konkret skillnad?",
      ),
      choice: {
        multi: false,
        options: [
          { id: "no", label: "Nej" },
          { id: "partly", label: "Delvis" },
          { id: "yes", label: "Ja" },
        ],
      },
    },
    {
      id: "value_more",
      text: "Vad skulle göra er sponsring mer värdefull?",
      followUps: f(
        "Färdigt marknadsföringsmaterial? | Rapport över resultat och samhällsnytta? | Löpande uppdateringar? | Uppföljning flera år efteråt? | Certifikat eller kvalitetsmärkning? | Synlighet tillsammans med andra lokala företag?",
      ),
    },
  ],
};

export const FINANCE_SECTION: GuideSection = {
  id: "finance",
  title: "Ekonomi och administration",
  lead: "Förstå vad som är krångligt i dag och hur viktigt det ekonomiska underlaget är.",
  questions: [
    {
      id: QUESTION_IDS.challenges,
      text: "Vilka utmaningar upplever ni kring sponsring idag?",
      followUps: f(
        "Tar förfrågningar mycket tid? | Svårt att bedöma seriösa initiativ? | Svårt att värdera motprestationen? | Osäkerhet kring avdragsrätt? | Svårt att motivera kostnaden internt?",
      ),
      choice: {
        multi: true,
        options: [
          { id: "requests_time", label: "Förfrågningar tar tid" },
          { id: "assess_serious", label: "Svårt att bedöma seriösa initiativ" },
          { id: "value_return", label: "Svårt att värdera motprestationen" },
          { id: "deductibility", label: "Osäkerhet kring avdragsrätt" },
          { id: "justify_cost", label: "Svårt att motivera kostnaden internt" },
          { id: "show_difference", label: "Svårt att visa konkret skillnad" },
        ],
      },
    },
    {
      id: "finance_docs_importance",
      text: "Hur viktigt är det ekonomiska underlaget?",
      followUps: f(
        "Påverkar möjligheten till skatteavdrag sponsringsbeloppet? | Skulle specificerade och värderade motprestationer vara värdefulla? | Underlättar färdiga underlag till ekonomiavdelningen?",
      ),
      choice: {
        multi: false,
        options: [
          { id: "1", label: "Oviktigt" },
          { id: "2", label: "Lite" },
          { id: "3", label: "Ganska" },
          { id: "4", label: "Viktigt" },
          { id: "5", label: "Mycket viktigt" },
        ],
      },
    },
  ],
};

export const ENGAGEMENT_SECTION: GuideSection = {
  id: "engagement",
  title: "Typ av samhällsengagemang",
  lead: "Vilka initiativ passar företaget, och vad gör ett konkret projekt attraktivt?",
  questions: [
    {
      id: QUESTION_IDS.engagementTypes,
      text: "Vilka typer av initiativ skulle ni helst vilja stötta?",
      followUps: f(
        "Barn och ungdomar? | Fysisk aktivitet och folkhälsa? | Trygghet och gemenskap? | Integration och inkludering? | Miljö och hållbarhet? | Utveckling av närområdet?",
      ),
      choice: {
        multi: true,
        options: [
          { id: "youth", label: "Barn och ungdomar" },
          { id: "health", label: "Fysisk aktivitet och folkhälsa" },
          { id: "safety", label: "Trygghet och gemenskap" },
          { id: "integration", label: "Integration och inkludering" },
          { id: "environment", label: "Miljö och hållbarhet" },
          { id: "local_dev", label: "Utveckling av närområdet" },
        ],
      },
    },
    {
      id: "engagement_project_vs_club",
      text: "Vad skulle få er att välja ett konkret samhällsprojekt framför traditionell föreningssponsring?",
      followUps: f(
        "Tydligt finansieringsmål? | Se exakt vad pengarna går till? | Bestående resultat? | Följa projektet från idé till färdigställande? | Mätbar samhällsnytta?",
      ),
    },
  ],
};

export const NETWORK_SECTION: GuideSection = {
  id: "network",
  title: "Företagsnätverk",
  lead: "Undersök om ett lokalt nätverk skulle göra sponsringen mer värd, och vad det i så fall ska innehålla.",
  questions: [
    {
      id: QUESTION_IDS.networkInterest,
      text: "Skulle det finnas ett värde i att genom er sponsring bli del av ett lokalt företagsnätverk?",
      followUps: f(
        "Är ni med i något företagsnätverk idag? | Vad betalar ni och vad får ni ut av medlemskapet? | Träffa andra samhällsengagerade företag? | Frukostmöten, föreläsningar och nätverksträffar? | Kan affärsmöjligheter motivera en större budget? | Gemensamma samhällsprojekt? | Lokalt, regionalt eller nationellt nätverk?",
      ),
      choice: {
        multi: false,
        options: [
          { id: "1", label: "Inget" },
          { id: "2", label: "Litet" },
          { id: "3", label: "Visst" },
          { id: "4", label: "Stort" },
          { id: "5", label: "Mycket stort" },
        ],
      },
    },
  ],
};

export const WTP_SECTION: GuideSection = {
  id: "wtp",
  title: "Betalningsvilja",
  lead: "Skilj på vad som låter bra och vad företaget faktiskt skulle betala för.",
  questions: [
    {
      id: QUESTION_IDS.budgetDrivers,
      text: "Vad skulle få er att öka er sponsringsbudget?",
      followUps: f("Bättre exponering? | Mer användbart marknadsföringsmaterial? | Tydligare samhällsnytta? | Bättre ekonomiska underlag? | Mindre administration?"),
      choice: {
        multi: true,
        options: [
          { id: "exposure", label: "Bättre exponering" },
          { id: "material", label: "Mer användbart material" },
          { id: "impact", label: "Tydligare samhällsnytta" },
          { id: "finance", label: "Bättre ekonomiska underlag" },
          { id: "admin", label: "Mindre administration" },
          { id: "business", label: "Affärsmöjligheter" },
        ],
      },
    },
    {
      id: "wtp_pay_services",
      text: "Skulle ni vara villiga att betala för tjänster som ökar värdet av er sponsring?",
      followUps: f(
        "Har ni kostnader för att själva ta fram material idag? | Kan ni använda marknadsföringsbudgeten? | Färdigt paket eller välja tjänster själva?",
      ),
      choice: {
        multi: false,
        options: [
          { id: "no", label: "Nej" },
          { id: "maybe", label: "Kanske" },
          { id: "yes", label: "Ja" },
        ],
      },
    },
  ],
};

export const SCENARIO_SECTION: GuideSection = {
  id: "scenarios",
  title: "Konkreta scenariofrågor",
  lead: "Läs upp båda uppläggen och låt företaget välja. Fråga alltid varför.",
  questions: [
    {
      id: QUESTION_IDS.scenarioChoice,
      text: "Vilket alternativ är mest attraktivt för er och varför?",
      followUps: f("Vad saknar ni i B? | Vad skulle ni kunna vara utan? | Skulle ni kunna avsätta en större budget för B?"),
      choice: {
        multi: false,
        options: [
          { id: "A", label: "A" },
          { id: "B", label: "B" },
          { id: "equal", label: "Båda lika" },
          { id: "none", label: "Inget" },
          { id: "unknown", label: "Vet ej" },
        ],
      },
    },
    {
      id: "scenario_decision_maker",
      text: "Vem inom företaget fattar beslut om sponsring?",
      followUps: f("Vem behöver övertygas för att ni ska gå vidare?"),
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
