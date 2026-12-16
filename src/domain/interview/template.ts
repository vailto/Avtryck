/**
 * Intervjumall 2: ett samtal i två delar.
 *
 * Del 1 handlar om hur företaget sponsrar i dag, utifrån det senaste beslutet och vad samarbetet faktiskt gav.
 * Del 2 visar ett konkret projekt och sex exempel på vad Avtryck kan leverera, och tar reda på vad förstahandsvalet
 * betyder i praktiken och vad det skulle påverka.
 *
 * Varje vy har en huvudfråga som läses upp. Följdfrågorna visas bara när svaren motiverar dem.
 * Id:n får inte bytas när intervjuer redan är sparade, eftersom svaren lagras per id.
 *
 * Grundregel för data: "Annat" (other), "Vet ej" (unknown) och "inte besvarat" (inget svar alls) är tre olika saker
 * och slås aldrig ihop. Svar på följdfrågor som inte längre gäller (t.ex. efter ett bytt förstahandsval) ligger kvar
 * i databasen men filtreras bort av `resolveAnswers`, så de syns varken i sammanfattningen, analysen eller exporten.
 */
import type { Option } from "./guide";
import { AMOUNT_RANGES } from "./guide";
import type { InterviewAnswers } from "./types";

/** Mallen som nya intervjuer får. 2 = första tvådelade versionen, 3 = konkret förfrågan i steg 7 och sju exempel i steg 8. */
export const TEMPLATE_VERSION = 3;

/** Intervjuer i det tvådelade samtalet (mall 2 och senare). Mall 1 läses för sig. */
export function isTwoPart(a: { version: number }): boolean {
  return a.version >= 2;
}

/**
 * Mallversionen för svaren som tolkas. `resolveAnswers` lägger den i nyckeln `__v`, så att villkor och
 * alternativ kan visa varje intervju med de frågor den faktiskt fick.
 */
export const VERSION_KEY = "__v";
export function versionOf(c: Choices): number {
  const v = Number(c[VERSION_KEY]?.[0]);
  return Number.isFinite(v) && v > 0 ? v : TEMPLATE_VERSION;
}
const v3 = (c: Choices) => versionOf(c) >= 3;

export type Choices = Record<string, string[]>;

export type Item = {
  id: string;
  /** Frågan som den visas för intervjuaren. Kan bero på tidigare svar, t.ex. samarbetets namn. */
  text: string | ((ctx: Ctx) => string);
  kind: "single" | "multi";
  options: Option[] | ((c: Choices) => Option[]);
  /** Visas bara när villkoret är uppfyllt. Villkoret får bara läsa svar på tidigare frågor. */
  when?: (c: Choices) => boolean;
  /** Högst så här många val, utöver de uteslutande alternativen. */
  max?: number;
  /** Alternativ som tar bort alla andra val, t.ex. "Inget särskilt". */
  exclusive?: string[];
};

export type Ctx = { c: Choices; name: string };

export type ViewKind = "items" | "project" | "offers";

export type View = {
  id: string;
  part: 1 | 2 | 3;
  /** Kort namn i stegmenyn. */
  title: string;
  /** Huvudfrågan som Martin läser upp. */
  question: string | ((ctx: Ctx) => string);
  /** Kort neutral följdfråga vid behov. Läses inte upp. */
  probe?: string;
  kind: ViewKind;
  items: Item[];
  when?: (c: Choices) => boolean;
};

const o = (id: string, label: string): Option => ({ id, label });
const OTHER = o("other", "Annat");
const UNKNOWN = o("unknown", "Vet ej");

/** Alternativ som har en egen betydelse och visas dämpat: Annat, Vet ej och liknande. */
export const MUTED_OPTIONS = new Set(["other", "unknown", "nothing", "none_used", "satisfied", "little"]);

const first = (c: Choices, id: string) => c[id]?.[0];
const has = (c: Choices, id: string, opt: string) => (c[id] ?? []).includes(opt);

// ---------------------------------------------------------------------------
// Del 1. Hur fungerar sponsringen hos er i dag?
// ---------------------------------------------------------------------------

export const SUPPORTED: Option[] = [
  o("club", "Förening"),
  o("event", "Evenemang"),
  o("local_project", "Lokalt projekt"),
  o("org", "Organisation"),
  o("person", "Enskild person"),
  OTHER,
  o("nothing", "Inget det senaste året"),
];

export const CONTRIBUTIONS: Option[] = [o("money", "Pengar"), o("material", "Material eller produkter"), o("time", "Arbetstid"), o("services", "Tjänster"), OTHER];

export const COUNTS: Option[] = [o("1", "Ett"), o("2-3", "2–3"), o("4-10", "4–10"), o("10+", "Fler än 10"), UNKNOWN];

export const AMOUNTS: Option[] = [...AMOUNT_RANGES.map((r) => o(r.id, r.label)), UNKNOWN];

const supportsSomething = (c: Choices) => (c.supported ?? []).some((v) => v !== "nothing");

export const DECISION_KINDS: Option[] = [
  o("new", "Ny satsning"),
  o("renewal", "Förnyelse"),
  o("ended", "Avslutade ett samarbete"),
  o("declined", "Tackade nej"),
  o("none", "Har inte tagit ställning"),
];

/** Företaget har ett genomfört samarbete att prata om. */
export function hasExperience(c: Choices): boolean {
  return ["new", "renewal", "ended"].includes(first(c, "decision_kind") ?? "");
}

export const REASONS_YES: Option[] = [
  o("personal", "Personlig koppling"),
  o("customers", "Nå rätt kunder"),
  o("local", "Stötta närområdet"),
  o("brand", "Synas, stärka varumärket"),
  o("staff", "Personalen ville"),
  o("offer", "Bra motprestationer"),
  o("cause", "Saken i sig"),
  o("habit", "Vi har alltid gjort det"),
  OTHER,
  UNKNOWN,
];

export const REASONS_NO: Option[] = [
  o("geo", "Fel geografiskt område"),
  o("budget", "Budgeten var redan bunden"),
  o("unclear", "Otydligt vad pengarna skulle gå till"),
  o("no_value", "Gav för lite tillbaka"),
  o("fit", "Passade inte oss"),
  o("contact", "Kontakten försvann"),
  o("time", "Ingen hade tid"),
  OTHER,
  UNKNOWN,
];

export const DECIDERS: Option[] = [
  o("ceo", "VD eller ägare"),
  o("management", "Ledningsgrupp"),
  o("marketing", "Marknad"),
  o("sales", "Sälj"),
  o("hr", "HR eller hållbarhet"),
  o("board", "Styrelse"),
  OTHER,
  UNKNOWN,
];

export const NO_DECISION: Option[] = [o("never_asked", "Aldrig fått en förfrågan"), o("not_handled", "Fått men inte tagit ställning"), UNKNOWN];

/** Vad samarbetet gav. "Att verksamheten kunde fortsätta" är för vissa företag hela poängen. */
export const GOT: Option[] = [
  o("visibility", "Synlighet"),
  o("tickets", "Biljetter eller event"),
  o("customer_activity", "Kundaktivitet"),
  o("network", "Nätverk och kontakter"),
  o("material", "Bilder och material"),
  o("feedback", "Återkoppling om resultatet"),
  o("staff", "Något för personalen"),
  o("continued", "Att verksamheten vi stödde kunde fortsätta"),
  OTHER,
  o("nothing", "Inget särskilt"),
];

const gotReal = (c: Choices) => (c.got ?? []).filter((v) => v !== "nothing");

/** Det som betydde mest: valt bland det de fått, eller det enda de nämnt. */
export function mostValued(c: Choices): string | null {
  const real = gotReal(c);
  if (real.length === 1) return real[0];
  const m = first(c, "most");
  return m && real.includes(m) ? m : null;
}

/** Hur de märkte att det gav något, per sak som betydde mest. */
export const EVIDENCE: Record<string, Option[]> = {
  visibility: [o("customers_said", "Kunder nämnde det"), o("saw_it", "Vi såg det själva"), o("measured", "Vi mätte räckvidd"), o("nothing_noticed", "Märkte inget särskilt")],
  tickets: [o("invited_customers", "Vi bjöd kunder"), o("staff_went", "Personalen gick"), o("led_to_deal", "Det ledde till affärer"), o("unused", "Biljetterna blev oanvända")],
  customer_activity: [o("customers_came", "Kunderna kom"), o("conversations", "Det gav bra samtal"), o("led_to_deal", "Det ledde till affärer"), o("weak", "Svagt intresse")],
  network: [o("attended", "Vi deltog på en träff"), o("contact", "Vi fick en relevant kontakt"), o("meeting", "Det ledde till ett möte"), o("deal", "Det ledde till en affär")],
  material: [o("published", "Vi publicerade det"), o("internal", "Vi använde det internt"), o("unused", "Det blev liggande")],
  feedback: [o("read", "Vi läste den"), o("management", "Vi visade ledningen"), o("staff", "Vi delade med personalen"), o("external", "Vi använde den externt")],
  staff: [o("many_joined", "Många deltog"), o("talked", "Personalen pratade om det"), o("few_joined", "Få deltog")],
  continued: [
    o("saw_result", "Vi såg resultatet själva"),
    o("club_feedback", "Vi fick återkoppling från föreningen"),
    o("heard", "Vi hörde från personer som berördes"),
    o("dont_know", "Vi vet faktiskt inte vad det ledde till"),
  ],
  other: [],
};

/** Spontant uttryckta behov. Id:n delas med erbjudandena i del 2 där det finns en motsvarighet. */
export const NEEDS: Option[] = [
  o("followup", "Veta vad pengarna ledde till"),
  o("visibility", "Mer synlighet"),
  o("material", "Material att använda"),
  o("network", "Kontakter och affärer"),
  o("staff", "Något för personalen"),
  o("finance", "Underlag för ledning och ekonomi"),
  o("sustainability", "Underlag för hållbarhetsarbetet"),
  o("customers", "Mer kundaktivitet"),
  OTHER,
  o("satisfied", "Vi fick ut det vi ville"),
  UNKNOWN,
];

export const MISSING_WHY: Option[] = [
  o("never_included", "Det ingick aldrig"),
  o("promised", "Utlovades men kom inte"),
  o("unusable", "Gick inte att använda"),
  o("no_time", "Ingen hann ta hand om det"),
  OTHER,
  UNKNOWN,
];

const neededSomething = (c: Choices) => (c.more_wanted ?? []).some((v) => !["satisfied", "unknown"].includes(v));

// ---------------------------------------------------------------------------
// Del 2. Vad skulle Avtryck kunna tillföra?
// ---------------------------------------------------------------------------

/** Projektet som alla företag får ta ställning till. Samma plan som i demon (Backa). */
export const PROJECT_CARD = {
  title: "En öppen fotbollsplan för barn och unga i Backa",
  image: { src: "/images/foto/backa-fore.webp", alt: "Sliten grusplan med ett ensamt mål mellan bostadshus i Backa" },
  text: [
    "Föreningens ordinarie plan är ofta bokad. Barnen som spelar där spontant måste gå när träningen börjar.",
    "Alldeles intill finns en sliten grusplan som föreningen och de boende vill rusta upp, så att barn och unga kan spela när de vill.",
  ],
  facts: ["Kvarnbackens IF och de boende", "Konstgräs, staket och två mål", "Flera lokala företag delar på kostnaden"],
  /** Exempelförfrågan som läses upp. 25 000 kr är ett begripligt belopp att reagera på. */
  request:
    "Vi i Kvarnbackens IF vill rusta upp grusplanen mellan husen så att barnen har någonstans att spela även när föreningens träningar pågår. Nu söker vi lokala företag som vill vara med. Skulle ni kunna tänka er att bidra med 25 000 kronor till upprustningen?",
};

/** Svaret på förfrågan (mall 3), med en följdfråga per svar. */
export const PROJECT_ANSWERS: Option[] = [
  o("take_forward", "Det här skulle vi kunna ta vidare"),
  o("more_info", "Vi behöver veta mer först"),
  o("in_kind", "Vi skulle hellre bidra med material eller arbete"),
  o("decline", "Vi skulle tacka nej"),
  o("hard", "Svårt för mig att bedöma"),
];

export const PROJECT_FOLLOW_UPS: Record<string, { id: string; text: string; summary: string; options: Option[] }> = {
  take_forward: {
    id: "project_interest",
    summary: "Intressant för att det gäller",
    text: "Vad gör det intressant för er?",
    options: [o("local", "Lokal anknytning"), o("youth", "Barn och unga"), o("lasting_place", "En konkret plats som blir kvar"), o("trust", "Förtroende för föreningen"), OTHER],
  },
  more_info: {
    id: "project_questions",
    summary: "Vill först fråga om",
    text: "Vad skulle ni fråga föreningen om först?",
    options: [
      o("money_use", "Hur pengarna används"),
      o("users", "Vilka som får använda planen"),
      o("owner_after", "Vem som ansvarar för den efteråt"),
      o("sponsor_gets", "Vad vi får som sponsor"),
      o("timeline", "Tidsplan"),
      OTHER,
    ],
  },
  in_kind: {
    id: "project_in_kind",
    summary: "Kan bidra med",
    text: "Vad skulle ni kunna bidra med?",
    options: [o("material", "Material"), o("time", "Arbetstid"), o("machines", "Maskiner eller transport"), OTHER],
  },
  decline: {
    id: "project_weighs",
    summary: "Väger tyngst",
    text: "Vad väger tyngst?",
    options: [o("amount", "Beloppet"), o("place", "Platsen"), o("commitments", "Andra åtaganden"), o("priorities", "Projektet passar inte våra prioriteringar"), OTHER],
  },
};

/** Intresserad av själva projektet, oavsett mall. */
export function projectPositive(c: Choices): boolean | null {
  const v3answer = first(c, "project_answer");
  if (v3answer) return ["take_forward", "more_info", "in_kind"].includes(v3answer);
  const v2 = first(c, "project_reaction");
  if (v2) return ["internal", "more_info"].includes(v2);
  return null;
}

// Mall 2: reaktionen på projektet. Behålls så att äldre svar kan läsas med sin betydelse.

export const PROJECT_REACTIONS: Option[] = [
  o("internal", "Ta upp den internt"),
  o("more_info", "Be om mer information"),
  o("decline", "Tacka nej"),
  o("hard", "Svårt att bedöma"),
];

export const PROJECT_NEEDS: Option[] = [
  o("place", "Platsen"),
  o("amount", "Beloppet"),
  o("owner", "Vem som ansvarar"),
  o("users", "Vilka som använder planen"),
  o("timeline", "När den blir klar"),
  o("returns", "Vad vi får tillbaka"),
  OTHER,
  UNKNOWN,
];

export const PROJECT_DECLINE: Option[] = [o("geo", "Fel område"), o("budget", "Ingen budget"), o("cause", "Inte vår typ av sak"), o("size", "För stort belopp"), OTHER, UNKNOWN];

export type Offer = {
  id: string;
  label: string;
  caption: string;
  image: { src: string; alt: string; position?: string };
  mock?: { title: string; lines: string[] };
  /** Mallversionerna där kortet visades. */
  versions: number[];
};

/** Exemplen som visas för företaget. Samma projekt, samma format. Kort som bara fanns i mall 2 ligger kvar för äldre svar. */
export const OFFERS: Offer[] = [
  {
    id: "followup",
    label: "Uppföljning från planen",
    caption: "Efter sex månader får ni före- och efterbilder och en uppföljning som visar hur planen används och vad ert bidrag gjorde möjligt.",
    image: { src: "/images/material/slutrapport.webp", alt: "Uppföljningsrapport med före- och efterbilder från planen" },
    versions: [2, 3],
  },
  {
    id: "visibility",
    label: "Synlighet på plats",
    caption: "Ert företagsnamn syns på en skylt vid planen tillsammans med företagen som gjorde upprustningen möjlig.",
    image: { src: "/images/material/plakett.webp", alt: "Skylt vid planens grind med sponsorernas namn" },
    versions: [2, 3],
  },
  {
    id: "material",
    label: "Marknadsmaterial för era egna kanaler",
    caption: "Ni får bilder, korta filmer och färdiga texter från projektet som ni kan använda på er webbplats, i sociala medier och i ert eget nyhetsbrev.",
    image: { src: "/images/material/some.webp", alt: "Färdigt inlägg för sociala medier om planen" },
    mock: { title: "Inlägg från ert företag", lines: ["Ert företag", "Nu rustar vi upp planen i Backa tillsammans med Kvarnbackens IF, så att barnen kan spela även när träningen pågår."] },
    versions: [2, 3],
  },
  {
    id: "avtryck_channels",
    label: "Löpande synlighet i Avtrycks kanaler",
    caption:
      "Avtryck följer projektet i en artikelserie från idé och byggstart till invigning och uppföljning. I artiklarna, våra sociala medier och våra nyhetsbrev lyfter vi löpande fram företagen som gjort projektet möjligt.",
    image: { src: "/images/foto/bygge.webp", alt: "Byggstart vid planen i Backa" },
    mock: { title: "Avtryck · Artikelserie, del 2", lines: ["Byggstart på planen i Backa", "Möjligt tack vare: ert företag och fem andra lokala företag"] },
    versions: [3],
  },
  {
    id: "event",
    label: "Event vid planen",
    caption: "Bjud med kunder eller medarbetare till en invigning, en aktivitet på planen eller en träff med de andra företagen bakom projektet.",
    image: { src: "/images/foto/invigning.webp", alt: "Invigning av planen med barn, föräldrar och föreningen" },
    mock: { title: "Inbjudan", lines: ["Invigning av planen i Backa", "Lördag 13 juni kl. 11", "Ta med kunder eller medarbetare"] },
    versions: [3],
  },
  {
    id: "sustainability",
    label: "Underlag för hållbarhetsarbetet",
    caption:
      "Ni får en projektrapport som visar vilka hållbarhetsmål insatsen bidrar till, varför de är relevanta och vilka resultat som har följts upp. Underlaget kan användas i ert eget hållbarhetsarbete.",
    image: { src: "/images/rapporter/impactrapport-sida-5.webp", alt: "Sida ur projektrapporten med kopplingen till hållbarhetsmålen", position: "top" },
    mock: {
      title: "Ur projektrapporten",
      lines: ["Mål 3: Hälsa och välbefinnande", "Den öppna planen ger barn och unga en plats för fysisk aktivitet när de vill.", "Följs upp: besök per månad och vilka som spelar."],
    },
    versions: [3],
  },
  {
    id: "finance",
    label: "Underlag till ledning och ekonomi",
    caption: "Ni får belopp, avtalade motprestationer och vad som faktiskt levererats samlat i ett underlag för intern uppföljning.",
    image: { src: "/images/rapporter/ekonomirapport-preview.webp", alt: "Ekonomisk redovisning av sponsringen" },
    versions: [2, 3],
  },
  // Bara i mall 2. Slogs ihop till "Event vid planen" i mall 3.
  {
    id: "network",
    label: "Lokala affärskontakter",
    caption: "Inbjudan till frukost vid planen med de andra företagen bakom projektet.",
    image: { src: "/images/foto/foretag.webp", alt: "Två företagare vid planen" },
    versions: [2],
  },
  {
    id: "staff",
    label: "Aktivitet för personalen",
    caption: "En eftermiddag vid planen: hjälp till med bygget, spela match mot ungdomarna och grilla.",
    image: { src: "/images/foto/bygge.webp", alt: "Medarbetare hjälper till att bygga vid planen" },
    versions: [2],
  },
];

/** Korten som visades i en viss mall, i visningsordning. */
export function offersFor(version: number): Offer[] {
  return OFFERS.filter((x) => x.versions.includes(Math.min(version, TEMPLATE_VERSION)));
}

/** Kortets namn som det hette när frågan ställdes (mall 2 kallade marknadsmaterialet "Material att publicera"). */
export function offerLabel(id: string, version: number = TEMPLATE_VERSION): string {
  if (id === "material" && version < 3) return "Material att publicera";
  return OFFERS.find((x) => x.id === id)?.label ?? id;
}

export const OFFER_BY_ID = new Map(OFFERS.map((x) => [x.id, x]));

/** Valen efter visningen: högst två av exemplen, eller ett av de tre alternativen som har egna betydelser. */
export const OPT_OUT_OPTIONS: Option[] = [
  o("just_contribute", "Vi vill bara bidra till projektet"),
  o("none_relevant", "Inget av detta är relevant"),
  o("something_else", "Vi skulle vilja ha något annat"),
];

export function offerChoices(version: number): Option[] {
  return [...offersFor(version).map((x) => o(x.id, offerLabel(x.id, version))), ...OPT_OUT_OPTIONS];
}

export const OPT_OUTS = ["just_contribute", "none_relevant", "something_else"];

const pickedOffers = (c: Choices) => (c.offers_picked ?? []).filter((v) => OFFER_BY_ID.has(v));
export { pickedOffers };

/** Förstahandsvalet: valt bland de två, eller det enda valda. */
export function firstChoice(c: Choices): string | null {
  const picked = pickedOffers(c);
  if (picked.length === 1) return picked[0];
  const f = first(c, "offer_first");
  return f && picked.includes(f) ? f : null;
}

/** Vad förstahandsvalet betyder i praktiken, per erbjudande. */
export const OFFER_DETAIL: Record<string, { text: string; kind: "single" | "multi"; options: Option[] }> = {
  followup: {
    text: "Vad hade ni gjort med uppföljningen?",
    kind: "multi",
    options: [o("read", "Läst den själva"), o("management", "Visat ledningen"), o("staff", "Delat med personalen"), o("external", "Använt externt")],
  },
  visibility: {
    text: "Vilka är viktigast att nå på plats?",
    kind: "multi",
    options: [o("customers", "Kunder"), o("residents", "Boende i området"), o("staff", "Personalen"), o("recruits", "Framtida medarbetare")],
  },
  material: {
    text: "Var hade ni publicerat det?",
    kind: "multi",
    options: [o("social", "Sociala medier"), o("web", "Webbplatsen"), o("internal", "Interna kanaler"), o("newsletter", "Kundutskick")],
  },
  avtryck_channels: {
    text: "Vad är viktigast med att Avtryck sköter publiceringen?",
    kind: "multi",
    options: [
      o("handled", "Att någon annan sköter det"),
      o("reach", "Att nå fler än våra egna följare"),
      o("credible", "Att det blir trovärdigt när någon annan berättar"),
      o("over_time", "Att det pågår över tid"),
    ],
  },
  event: {
    text: "Vilket slags event hade ni helst deltagit i?",
    kind: "single",
    options: [
      o("network", "Nätverksträff med andra företag"),
      o("customers", "Aktivitet för kunder"),
      o("staff", "Aktivitet för personalen"),
      o("opening", "Invigning med föreningen och de boende"),
    ],
  },
  sustainability: {
    text: "Var hade ni använt underlaget?",
    kind: "multi",
    options: [o("report", "Hållbarhetsredovisningen"), o("management", "Ledning eller styrelse"), o("tenders", "Upphandlingar och anbud"), o("communication", "Kommunikation")],
  },
  network: {
    text: "Vad hade varit mest användbart: en större träff eller en personlig introduktion?",
    kind: "single",
    options: [o("big_meetup", "En större träff med lokala företag"), o("intro", "En introduktion till ett par relevanta kontakter"), o("both", "Båda")],
  },
  staff: {
    text: "Vad hade passat er personal bäst?",
    kind: "single",
    options: [o("build", "Hjälpa till med bygget"), o("event", "Aktivitet och match vid planen"), o("opening", "Vara med på invigningen")],
  },
  finance: {
    text: "Vem hade använt underlaget?",
    kind: "multi",
    options: [o("management", "Ledningen"), o("finance", "Ekonomi och redovisning"), o("board", "Styrelsen"), o("sustainability", "Hållbarhetsrapporten")],
  },
};

export const IMPACTS: Option[] = [
  o("decision", "Kunnat påverka beslutet att gå in"),
  o("internal_yes", "Gjort det lättare att få ett internt ja"),
  o("more_value", "Gett mer nytta under samarbetet"),
  o("renew", "Ökat viljan att förnya"),
  o("little", "Liten skillnad"),
  UNKNOWN,
];

export const OPT_OUT_REASONS: Option[] = [
  o("no_returns", "Vi vill inte ha något tillbaka"),
  o("have_it", "Vi har redan det vi behöver"),
  o("not_us", "Passar inte vår verksamhet"),
  o("no_time", "Vi hinner inte använda det"),
  OTHER,
  UNKNOWN,
];

// ---------------------------------------------------------------------------
// Vyerna i ordning
// ---------------------------------------------------------------------------

const named = (ctx: Ctx, fallback: string) => (ctx.name ? `”${ctx.name}”` : fallback);

export const VIEWS: View[] = [
  {
    id: "last_year",
    part: 1,
    title: "Det senaste året",
    question: "Vad har ni stöttat det senaste året?",
    probe: "Finns det något mer, även små saker?",
    kind: "items",
    items: [
      { id: "supported", text: "Vad har de stöttat?", kind: "multi", options: SUPPORTED, exclusive: ["nothing"] },
      { id: "support_count", text: "Hur många samarbeten ungefär?", kind: "single", options: COUNTS, when: supportsSomething },
      { id: "contribution", text: "Hur har ni bidragit?", kind: "multi", options: CONTRIBUTIONS, when: supportsSomething },
      { id: "amount", text: "Ungefär hur mycket per år?", kind: "single", options: AMOUNTS, when: supportsSomething },
    ],
  },
  {
    id: "decision",
    part: 1,
    title: "Senaste beslutet",
    question: "Tänk på senaste gången ni tog ställning till en sponsring. Vad gällde det och vad avgjorde?",
    probe: "När var det?",
    kind: "items",
    items: [
      { id: "decision_kind", text: "Vad var det för beslut?", kind: "single", options: DECISION_KINDS },
      {
        id: "reason_yes",
        text: "Vad avgjorde?",
        kind: "single",
        options: REASONS_YES,
        when: (c) => ["new", "renewal"].includes(first(c, "decision_kind") ?? ""),
      },
      {
        id: "reason_no",
        text: "Vad avgjorde?",
        kind: "single",
        options: REASONS_NO,
        when: (c) => ["ended", "declined"].includes(first(c, "decision_kind") ?? ""),
      },
      { id: "no_decision", text: "Har ni fått några förfrågningar?", kind: "single", options: NO_DECISION, when: (c) => first(c, "decision_kind") === "none" },
      { id: "decider", text: "Vem fattade beslutet?", kind: "single", options: DECIDERS, when: (c) => !!first(c, "decision_kind") && first(c, "decision_kind") !== "none" },
    ],
  },
  {
    id: "got",
    part: 1,
    title: "Vad det gav",
    question: (ctx) => `Vad fick ni genom ${named(ctx, "det samarbetet")}? Vad betydde mest för er?`,
    probe: "Vad gjorde ni med det ni fick?",
    kind: "items",
    when: hasExperience,
    items: [
      { id: "got", text: "Vad fick de?", kind: "multi", options: GOT, exclusive: ["nothing"] },
      {
        id: "used",
        text: "Vad använde ni faktiskt?",
        kind: "multi",
        options: (c) => [...GOT.filter((g) => gotReal(c).includes(g.id) && g.id !== "other" && g.id !== "continued"), o("none_used", "Inget av det")],
        exclusive: ["none_used"],
        when: (c) => gotReal(c).some((v) => v !== "other" && v !== "continued"),
      },
      {
        id: "most",
        text: "Vad betydde mest?",
        kind: "single",
        options: (c) => GOT.filter((g) => gotReal(c).includes(g.id)),
        when: (c) => gotReal(c).length > 1,
      },
    ],
  },
  {
    id: "evidence",
    part: 1,
    title: "Hur det märktes",
    question: "Hur märkte ni att det gav något?",
    probe: "När hände det senast?",
    kind: "items",
    when: (c) => hasExperience(c) && !!mostValued(c),
    items: Object.keys(EVIDENCE).map(
      (key): Item => ({
        id: `evidence.${key}`,
        text: () => `Om ${(GOT.find((g) => g.id === key)?.label ?? key).toLowerCase()}`,
        kind: "multi",
        options: [...EVIDENCE[key], OTHER, UNKNOWN],
        exclusive: ["unknown"],
        when: (c) => mostValued(c) === key,
      }),
    ),
  },
  {
    id: "more",
    part: 1,
    title: "Mer av något?",
    question: "Om ni fick göra om samarbetet, är det något ni hade velat få ut mer av?",
    probe: "Låt dem svara klart innan du visar något från Avtryck.",
    kind: "items",
    when: hasExperience,
    items: [
      { id: "more_wanted", text: "Vad nämnde de?", kind: "multi", options: NEEDS, exclusive: ["satisfied", "unknown"] },
      { id: "missing_why", text: "Vad hände?", kind: "single", options: MISSING_WHY, when: neededSomething },
    ],
  },
  {
    id: "project",
    part: 2,
    title: "Projektet",
    question: (ctx) => (versionOf(ctx.c) >= 3 ? "Om ni fick den frågan från föreningen, hur skulle ni svara?" : "Om den här förfrågan kom till er, vad skulle ni göra?"),
    probe: "Läs först upp förfrågan från föreningen.",
    kind: "project",
    items: [
      { id: "project_answer", text: "Hur skulle de svara?", kind: "single", options: PROJECT_ANSWERS, when: v3 },
      ...Object.entries(PROJECT_FOLLOW_UPS).map(
        ([answer, f]): Item => ({
          id: f.id,
          text: f.text,
          kind: "multi",
          options: f.options,
          when: (c) => v3(c) && first(c, "project_answer") === answer,
        }),
      ),
      // Mall 2
      { id: "project_reaction", text: "Vad skulle de göra?", kind: "single", options: PROJECT_REACTIONS, when: (c) => !v3(c) },
      {
        id: "project_needs",
        text: (ctx) => (first(ctx.c, "project_reaction") === "internal" ? "Vad avgör internt?" : "Vad behöver ni veta först?"),
        kind: "multi",
        options: PROJECT_NEEDS,
        exclusive: ["unknown"],
        when: (c) => !v3(c) && ["internal", "more_info", "hard"].includes(first(c, "project_reaction") ?? ""),
      },
      { id: "project_decline", text: "Varför nej?", kind: "single", options: PROJECT_DECLINE, when: (c) => !v3(c) && first(c, "project_reaction") === "decline" },
    ],
  },
  {
    id: "offers",
    part: 2,
    title: "Exemplen",
    question: (ctx) =>
      versionOf(ctx.c) >= 3
        ? "Då vet jag hur ni ser på själva projektet. Nu vill jag visa några exempel på vad ett företag kan få genom ett sådant samarbete. Vilka, om några, skulle vara användbara för er?"
        : "Vilka av de här skulle ni själva be att få med om ni gick in i projektet?",
    probe: "Vänd skärmen mot dem. Högst två.",
    kind: "offers",
    items: [
      { id: "offers_picked", text: "Välj högst två", kind: "multi", options: (c) => offerChoices(versionOf(c)), max: 2, exclusive: OPT_OUTS },
      {
        id: "offer_first",
        text: "Vilket är förstahandsvalet?",
        kind: "single",
        options: (c) => offerChoices(versionOf(c)).filter((x) => pickedOffers(c).includes(x.id)),
        when: (c) => pickedOffers(c).length > 1,
      },
    ],
  },
  {
    id: "first",
    part: 2,
    title: "Förstahandsvalet",
    question: (ctx) => {
      const f = firstChoice(ctx.c);
      if (f) return `${offerLabel(f, versionOf(ctx.c))}: vad skulle det betyda för er i praktiken?`;
      if (has(ctx.c, "offers_picked", "something_else")) return "Vad skulle ni vilja ha i stället?";
      return "Vad avgjorde det?";
    },
    kind: "items",
    when: (c) => !!firstChoice(c) || (c.offers_picked ?? []).some((v) => OPT_OUTS.includes(v)),
    items: [
      ...Object.entries(OFFER_DETAIL).map(
        ([id, d]): Item => ({
          id: `detail.${id}`,
          text: d.text,
          kind: d.kind,
          options: [...d.options, OTHER, UNKNOWN],
          exclusive: ["unknown"],
          when: (c) => firstChoice(c) === id,
        }),
      ),
      {
        id: "impact",
        text: (ctx) =>
          hasExperience(ctx.c)
            ? "Om det här hade ingått i ert tidigare samarbete, vad tror du att det hade förändrat?"
            : "Om det här ingick i en förfrågan, vad tror du att det skulle förändra?",
        kind: "single",
        options: IMPACTS,
        when: (c) => !!firstChoice(c),
      },
      {
        id: "optout_reason",
        text: "Vad avgjorde?",
        kind: "single",
        options: OPT_OUT_REASONS,
        when: (c) => has(c, "offers_picked", "just_contribute") || has(c, "offers_picked", "none_relevant"),
      },
    ],
  },
  {
    id: "closing",
    part: 3,
    title: "Avslutning",
    question: "Får vi återkomma, och vill ni ta del av resultatet?",
    kind: "items",
    items: [
      { id: "followup_ok", text: "Får vi återkomma?", kind: "single", options: [o("yes", "Ja"), o("no", "Nej")] },
      { id: "wants_results", text: "Vill ni ta del av resultatet?", kind: "single", options: [o("yes", "Ja"), o("no", "Nej")] },
    ],
  },
];

export const VIEW_BY_ID = new Map(VIEWS.map((v) => [v.id, v]));
export const ITEM_BY_ID = new Map(VIEWS.flatMap((v) => v.items.map((i) => [i.id, { ...i, viewId: v.id }] as const)));

export const PART_TITLES: Record<1 | 2 | 3, string> = {
  1: "Del 1 · Sponsringen i dag",
  2: "Del 2 · Vad Avtryck kan tillföra",
  3: "Avslutning",
};

// ---------------------------------------------------------------------------
// Tolkning av svaren
// ---------------------------------------------------------------------------

export function optionsOf(item: Item, c: Choices): Option[] {
  return typeof item.options === "function" ? item.options(c) : item.options;
}

export function textOf(t: string | ((ctx: Ctx) => string), ctx: Ctx): string {
  return typeof t === "function" ? t(ctx) : t;
}

export function contextOf(a: InterviewAnswers, c: Choices = a.choices): Ctx {
  return { c, name: (a.notes.decision_name ?? "").trim() };
}

export type Resolved = {
  /** Bara de svar som gäller för den väg intervjun faktiskt tagit, plus mallversionen under `__v`. */
  choices: Choices;
  /** Frågor som intervjun ställde (synliga och inte överhoppade). */
  asked: Set<string>;
  /** Vyer som ingick i intervjun. */
  views: Set<string>;
};

/**
 * Går igenom vyerna i ordning och behåller bara svar på frågor som fortfarande gäller.
 * Ett bytt svar längre upp gör alltså att gamla följdsvar försvinner ur sammanfattning, analys och export.
 * Överhoppade vyer räknas som inte besvarade.
 */
export function resolveAnswers(a: InterviewAnswers): Resolved {
  const out: Choices = { [VERSION_KEY]: [String(a.version)] };
  const asked = new Set<string>();
  const views = new Set<string>();
  for (const view of VIEWS) {
    if (view.when && !view.when(out)) continue;
    if (a.skipped.includes(view.id)) continue;
    views.add(view.id);
    for (const item of view.items) {
      if (item.when && !item.when(out)) continue;
      asked.add(item.id);
      const allowed = new Set(optionsOf(item, out).map((x) => x.id));
      const v = (a.choices[item.id] ?? []).filter((id) => allowed.has(id));
      if (v.length > 0) out[item.id] = item.kind === "single" ? v.slice(0, 1) : v;
    }
  }
  return { choices: out, asked, views };
}

/** Vyerna som gäller för svaren just nu, i ordning. Används för navigeringen. */
export function activeViews(a: InterviewAnswers): View[] {
  const out: Choices = { [VERSION_KEY]: [String(a.version)] };
  const result: View[] = [];
  for (const view of VIEWS) {
    if (view.when && !view.when(out)) continue;
    result.push(view);
    if (a.skipped.includes(view.id)) continue;
    for (const item of view.items) {
      if (item.when && !item.when(out)) continue;
      const allowed = new Set(optionsOf(item, out).map((x) => x.id));
      const v = (a.choices[item.id] ?? []).filter((id) => allowed.has(id));
      if (v.length > 0) out[item.id] = v;
    }
  }
  return result;
}

/** Nytt värde efter ett tryck, med hänsyn till uteslutande alternativ och maxantal. */
export function toggle(item: Pick<Item, "kind" | "exclusive" | "max">, value: string[], id: string): string[] {
  const on = value.includes(id);
  if (item.kind === "single") return on ? [] : [id];
  if (on) return value.filter((v) => v !== id);
  const exclusive = item.exclusive ?? [];
  if (exclusive.includes(id)) return [id];
  const rest = value.filter((v) => !exclusive.includes(v));
  if (item.max !== undefined && rest.length >= item.max) return rest;
  return [...rest, id];
}

export function labelOf(options: Option[], id: string): string {
  return options.find((x) => x.id === id)?.label ?? id;
}

/** Svaret på en fråga som text, eller tom sträng. */
export function answerLabel(r: Resolved, itemId: string): string {
  const item = ITEM_BY_ID.get(itemId);
  const ids = r.choices[itemId] ?? [];
  if (!item || ids.length === 0) return "";
  const opts = optionsOf(item, r.choices);
  return ids.map((id) => labelOf(opts, id)).join(", ");
}

/** Beloppet som det uppgavs: exakt om det finns, annars spannet. */
export function amountText(a: InterviewAnswers, r: Resolved = resolveAnswers(a)): string {
  if (!supportsSomething(r.choices)) return "";
  if (a.company.annualBudgetOre !== null && Number.isFinite(a.company.annualBudgetOre)) {
    return `${Math.round(a.company.annualBudgetOre / 100).toLocaleString("sv-SE")} kr per år`;
  }
  const id = r.choices.amount?.[0];
  if (!id) return "";
  return id === "unknown" ? "Vet ej" : `${labelOf(AMOUNTS, id)} per år`;
}

/** Beloppsspannet som id (exakt belopp placeras i sitt spann). Används för filter. */
export function amountRangeId(a: InterviewAnswers, r: Resolved = resolveAnswers(a)): string | null {
  if (!supportsSomething(r.choices)) return null;
  const ore = a.company.annualBudgetOre;
  if (ore !== null && Number.isFinite(ore)) {
    const krs = ore / 100;
    return AMOUNT_RANGES.find((x) => krs >= x.minKr && (x.maxKr === null || krs < x.maxKr))?.id ?? null;
  }
  const id = r.choices.amount?.[0];
  return id && id !== "unknown" ? id : null;
}

// ---------------------------------------------------------------------------
// Sammanfattningen: en sammanhängande rad per intervju
// ---------------------------------------------------------------------------

export type SummaryLine = { key: string; question: string; answer: string };

// Förkortningar som "VD" behåller sina versaler.
const lower = (s: string) => (s && !/^[A-ZÅÄÖ]{2}/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);
const list = (labels: string[]) => (labels.length <= 1 ? labels.join("") : `${labels.slice(0, -1).join(", ")} och ${labels[labels.length - 1]}`);
const labels = (r: Resolved, id: string) => {
  const item = ITEM_BY_ID.get(id);
  if (!item) return [];
  const opts = optionsOf(item, r.choices);
  return (r.choices[id] ?? []).map((x) => labelOf(opts, x));
};

/**
 * Svarar på frågorna: Vad styrde beslutet? Vad gav värde i dag? Vad saknades spontant?
 * Vad valde de när de såg exemplen? Vad tror de att det skulle påverka?
 * Obesvarat skrivs ut som "Inte besvarat", aldrig som ett nej.
 */
export type Source = "interview" | "form";

/** Hur svaren samlades in. */
export const SOURCE_LABEL: Record<Source, string> = { interview: "Intervju", form: "Enkät" };

/**
 * Rubriken för vad företaget saknade. I intervjun svarar företaget med egna ord innan några alternativ visas,
 * så där är det ett spontant uttryckt behov. I enkäten ser mottagaren alternativen direkt: de känner igen behovet,
 * men vi vet inte om de hade nämnt det själva.
 */
export function missingTitle(source: Source | "mixed"): string {
  return source === "interview" ? "Vad saknades spontant?" : "Vad företaget uppger att det saknade";
}

export function summaryLines(a: InterviewAnswers, source: Source = "interview"): SummaryLine[] {
  const r = resolveAnswers(a);
  const c = r.choices;
  const name = (a.notes.decision_name ?? "").trim();
  const kind = c.decision_kind?.[0];
  const NA = "Inte besvarat";
  const lines: SummaryLine[] = [];

  // Bakgrund
  const supported = labels(r, "supported");
  const amount = amountText(a, r);
  lines.push({
    key: "today",
    question: "Det senaste året",
    answer: supported.length
      ? c.supported?.[0] === "nothing"
        ? "Har inte stöttat något det senaste året."
        : `Har stöttat ${lower(list(supported.map(lower)))}${c.contribution ? ` med ${list(labels(r, "contribution").map(lower))}` : ""}${amount ? `, ${lower(amount)}` : ""}.`
      : NA,
  });

  // Beslutet
  let decision = NA;
  if (kind === "none") decision = `Har inte tagit ställning till någon sponsring${c.no_decision ? ` (${lower(answerLabel(r, "no_decision"))})` : ""}.`;
  else if (kind) {
    const what = `${labelOf(DECISION_KINDS, kind)}${name ? ` (${name})` : ""}`;
    const reason = answerLabel(r, kind === "new" || kind === "renewal" ? "reason_yes" : "reason_no");
    const decider = answerLabel(r, "decider");
    decision = `${what}. ${reason ? `Avgjordes av: ${lower(reason)}.` : "Skälet inte besvarat."}${decider ? ` Beslut: ${lower(decider)}.` : ""}`;
  }
  lines.push({ key: "decision", question: "Vad styrde beslutet?", answer: decision });

  // Värdet i dag
  if (hasExperience(c)) {
    const got = labels(r, "got");
    const most = mostValued(c);
    const mostLabel = most ? labelOf(GOT, most) : "";
    const evidence = most ? labels(r, `evidence.${most}`) : [];
    const used = labels(r, "used");
    const parts = [
      got.length ? `Fick ${list(got.map(lower))}.` : "",
      used.length ? `Använde ${lower(list(used.map(lower)))}.` : "",
      mostLabel ? `Betydde mest: ${lower(mostLabel)}.` : "",
      evidence.length ? `Märktes genom att ${list(evidence.map(lower))}.` : "",
    ].filter(Boolean);
    lines.push({ key: "value", question: "Vad gav värde i dag?", answer: parts.join(" ") || NA });

    const needs = labels(r, "more_wanted");
    const why = answerLabel(r, "missing_why");
    lines.push({
      key: "missing",
      question: missingTitle(source),
      answer: c.more_wanted?.[0] === "satisfied" ? "Fick ut det de ville." : needs.length ? `${list(needs)}.${why ? ` ${why}.` : ""}` : NA,
    });
  } else {
    lines.push({ key: "value", question: "Vad gav värde i dag?", answer: kind ? "Inget samarbete att utgå från." : NA });
  }

  // Projektet
  const answer = first(c, "project_answer");
  const follow = answer ? PROJECT_FOLLOW_UPS[answer] : undefined;
  const followText = follow ? list(labels(r, follow.id).map(lower)) : "";
  const reaction = answer ? labelOf(PROJECT_ANSWERS, answer) : answerLabel(r, "project_reaction");
  const projectNeeds = answer ? followText : answerLabel(r, "project_needs");
  const projectDecline = answer ? "" : answerLabel(r, "project_decline");
  const needsPrefix = answer ? `${follow?.summary}: ` : "Behöver veta: ";
  lines.push({
    key: "project",
    question: "Reaktion på projektet",
    answer: reaction ? `${reaction}.${projectNeeds ? ` ${needsPrefix}${lower(projectNeeds)}.` : ""}${projectDecline ? ` Skäl: ${lower(projectDecline)}.` : ""}` : NA,
  });

  // Valen efter visningen
  const picked = c.offers_picked ?? [];
  const f = firstChoice(c);
  let choice = NA;
  if (picked.includes("just_contribute")) choice = "Vill bara bidra till projektet.";
  else if (picked.includes("none_relevant")) choice = "Inget av exemplen var relevant.";
  else if (picked.includes("something_else")) choice = "Vill ha något annat än exemplen.";
  else if (picked.length) {
    const pickedLabels = picked.map((id) => offerLabel(id, a.version));
    const detail = f ? labels(r, `detail.${f}`) : [];
    choice = `Valde ${list(pickedLabels.map(lower))}.${f && picked.length > 1 ? ` Förstahandsval: ${lower(offerLabel(f, a.version))}.` : ""}${detail.length ? ` I praktiken: ${lower(list(detail))}.` : ""}`;
  }
  lines.push({ key: "choice", question: "Vad valde de när de såg exemplen?", answer: choice });

  const impact = answerLabel(r, "impact");
  const optout = answerLabel(r, "optout_reason");
  lines.push({
    key: "impact",
    question: "Vad tror de att det skulle påverka?",
    answer: impact ? `${impact}.` : optout ? `Valde bort motprestationerna: ${lower(optout)}.` : f ? NA : "Inte tillämpligt.",
  });
  return lines;
}

/** Citat ("Deras egna ord") per vy. */
export function quotesOf(a: InterviewAnswers): { viewId: string; title: string; text: string }[] {
  return VIEWS.filter((v) => (a.notes[v.id] ?? "").trim()).map((v) => ({ viewId: v.id, title: v.title, text: a.notes[v.id].trim() }));
}

// ---------------------------------------------------------------------------
// Formuläret: samma frågor, formulerade för den som fyller i själv
// ---------------------------------------------------------------------------

/** Frågor som i intervjun är skrivna för intervjuaren ("Vad fick de?") och behöver egna ord i formuläret. */
export const FORM_ITEM_TEXT: Record<string, string> = {
  supported: "Välj allt som stämmer",
  support_count: "Ungefär hur många samarbeten?",
  decision_kind: "Vad gällde beslutet?",
  no_decision: "Har ni fått några förfrågningar om sponsring?",
  got: "Välj allt som stämmer",
  more_wanted: "Välj allt som stämmer",
  missing_why: "Vad hände med det?",
  project_answer: "Välj det svar som ligger närmast",
  project_reaction: "Välj det svar som ligger närmast",
  followup_ok: "Får vi kontakta dig igen?",
  wants_results: "Vill du ta del av resultatet?",
};

export const FORM_QUESTION: Record<string, string | ((ctx: Ctx) => string)> = {
  offers: (ctx) =>
    versionOf(ctx.c) >= 3
      ? "Här är några exempel på vad ett företag kan få genom ett sådant samarbete. Vilka, om några, skulle vara användbara för er?"
      : "Vilka av de här skulle ni själva vilja få med om ni gick in i projektet?",
  closing: "Sista frågan",
};

/** Visas i enkäten precis före projektkortet, så att den som svarar själv förstår varför exemplet visas. */
export const FORM_PROJECT_INTRO =
  "Nu får du se ett exempel på hur en lokal förening skulle kunna söka sponsorer. Vi är nyfikna på hur ni skulle resonera om ni fick en liknande fråga.";

/** Kort hjälptext under frågan i formuläret. */
export const FORM_HINT: Record<string, string> = {
  last_year: "Tänk på allt ni bidragit till, även små saker.",
  decision: "Det kan vara ett ja, ett nej eller ett samarbete som avslutades.",
  more: "Svara utifrån er egen erfarenhet.",
  offers: "Välj högst två, eller något av svaren under korten.",
};

export const FORM_INTRO = {
  title: "Hur ser ni på sponsring?",
  text: [
    "Vi bygger Avtryck, ett sätt för företag att finansiera konkreta projekt i närområdet. För att göra det rätt vill vi förstå hur företag sponsrar i dag och vad som faktiskt ger värde.",
    "Det tar cirka 10 minuter. Det finns inga rätta eller felaktiga svar, och du kan hoppa över frågor. Svaren sparas medan du fyller i, så du kan fortsätta senare med samma länk.",
  ],
};
