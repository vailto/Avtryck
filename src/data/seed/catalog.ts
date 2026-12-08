import { kr } from "@/domain/money";
import type { Category, Company, Organization } from "@/domain/types";

/** All data i den här katalogen är fiktiv demodata. */

export const DEMO_TODAY = "2026-12-08";
export const MAIN_PROJECT_ID = "p-spontanidrott-goteborg";
export const MAIN_COMPANY_ID = "c-nordvik";
/** Andra demoföretaget: en lokal sparbank med mindre budget och kurerad historik. */
export const SECOND_COMPANY_ID = "c-kustbygdens";
/** Företag vars historik är handplockad och som aldrig slumpas in i seed-data. */
export const CURATED_COMPANY_IDS = [MAIN_COMPANY_ID, SECOND_COMPANY_ID];

export const categories: Category[] = [
  { id: "idrott", name: "Idrott och rörelse", description: "Planer, spontanidrott och anläggningar för fysisk aktivitet." },
  { id: "lek", name: "Lek och skolgårdar", description: "Lekplatser och skolgårdar, gärna tillgänglighetsanpassade." },
  { id: "natur", name: "Natur och friluftsliv", description: "Leder, vindskydd, grillplatser och badplatser." },
  { id: "gemenskap", name: "Gemenskap och integration", description: "Mötesplatser, insatser mot ensamhet och för integration." },
  { id: "utbildning", name: "Utbildning och digital inkludering", description: "Kunskap, verktyg och digital vardag för fler." },
  { id: "halsa", name: "Folkhälsa", description: "Simskola, utegym och insatser för bättre hälsa." },
  { id: "miljo", name: "Miljö och biologisk mångfald", description: "Stadsodling, pollinatörer och lokala miljöprojekt." },
];

const org = (
  id: string,
  name: string,
  type: Organization["type"],
  municipality: string,
  contactName: string,
  foundedYear: number,
  description: string,
): Organization => ({ id, name, type, municipality, contactName, foundedYear, description, verified: true });

export const organizations: Organization[] = [
  org("o-kvarnbacken", "Kvarnbackens IF", "idrottsförening", "Göteborg", "Sara Lindqvist", 1974, "Fotbollsförening på Hisingen med 420 aktiva barn och ungdomar."),
  org("o-angered-skate", "Angereds Skateförening", "ideell förening", "Göteborg", "Daniel Haddad", 2012, "Ideell förening som driver skate och street i nordöstra Göteborg."),
  org("o-vastkustleder", "Föreningen Västkustens Leder", "ideell förening", "Kungsbacka", "Karin Ek", 1998, "Rustar och underhåller vandringsleder längs Hallandskusten."),
  org("o-stadsodlare", "Göteborgs Stadsodlare", "ideell förening", "Göteborg", "Johan Berg", 2015, "Odlingsnätverk som skapar gröna mötesplatser i stadsdelarna."),
  org("o-molndal-lek", "Mölndals Föräldranätverk", "ideell förening", "Mölndal", "Emma Nilsson", 2009, "Föräldrar som arbetar för bättre lekmiljöer i Mölndal."),
  org("o-sydvatten", "Simsällskapet Sydvatten", "idrottsförening", "Malmö", "Amir Karimi", 1987, "Simklubb som erbjuder simskola för alla barn i Malmö."),
  org("o-tradgardsvanner", "Stiftelsen Trädgårdsvänner Borås", "stiftelse", "Borås", "Ingrid Holm", 2003, "Skapar trädgårdar och utemiljöer vid äldreboenden."),
  org("o-digitalt-uppsala", "Digitalt för Alla Uppsala", "ideell förening", "Uppsala", "Per Sandberg", 2017, "Hjälper seniorer och nyanlända att komma in i den digitala vardagen."),
  org("o-jarvastjarnan", "IK Järvastjärnan", "idrottsförening", "Stockholm", "Fatima Ali", 2001, "Idrottsförening i Järva med fotboll och spontanidrott."),
  org("o-aktiva-norr", "Föreningen Aktiva Norr", "ideell förening", "Umeå", "Magnus Lund", 2011, "Arbetar för fler gratis motionsplatser i Umeå."),
  org("o-unga-kortedala", "Föreningen Unga Kortedala", "ideell förening", "Göteborg", "Leila Hassan", 2016, "Driver öppna mötesplatser för unga i Kortedala."),
  org("o-delagarden", "Delagården Linköping", "ideell förening", "Linköping", "Anna Strand", 2019, "Lånar ut sport- och fritidsutrustning gratis."),
  org("o-cykelvanner", "Cykelvänner Örebro", "ideell förening", "Örebro", "Erik Jansson", 2014, "Cykelskola och cykelverkstad för nyanlända och unga."),
  org("o-raslatt", "Råslätts Föräldraförening", "ideell förening", "Jönköping", "Maria Svensson", 2006, "Föräldrar som rustar upp skolgårdar på Råslätt."),
  org("o-kafenatverket", "Halmstads Kafénätverk", "ideell förening", "Halmstad", "Gunilla Persson", 2020, "Öppna kaféer som bryter ensamhet bland äldre."),
];

const co = (
  id: string,
  name: string,
  industry: string,
  municipality: string,
  regions: string[],
  focusCategories: Company["focusCategories"],
  annualBudgetKr: number,
  description: string,
): Company => ({
  id,
  name,
  industry,
  municipality,
  regions,
  focusCategories,
  description,
  website: `https://${name.toLowerCase().replace(/[åä]/g, "a").replace(/ö/g, "o").replace(/&/g, "och").replace(/[^a-z0-9]+/g, "")}.example`,
  annualBudgetOre: kr(annualBudgetKr),
  logoInitials: name
    .split(/\s+/)
    .filter((w) => /^[A-ZÅÄÖ]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join(""),
  publicProfile: true,
});

const VG = "Västra Götaland";

export const companies: Company[] = [
  co(MAIN_COMPANY_ID, "Nordvik Fastigheter", "Fastigheter", "Göteborg", [VG, "Halland"], ["idrott", "lek", "gemenskap"], 1_500_000, "Familjeägt fastighetsbolag med 2 400 lägenheter i Göteborgsregionen. Engagerar sig i trygga och aktiva bostadsområden."),
  co("c-ekdala", "Ekdala Bygg", "Bygg", "Göteborg", [VG], ["idrott", "lek", "natur"], 600_000, "Byggföretag som bygger skolor, idrottshallar och bostäder i Västsverige."),
  co("c-vastkust-teknik", "Västkust Teknik", "IT", "Göteborg", [VG], ["utbildning", "gemenskap"], 350_000, "IT-konsulter med fokus på industri och offentlig sektor."),
  co("c-grona-rum", "Gröna Rum AB", "Landskapsarkitektur", "Mölndal", [VG], ["lek", "miljo", "natur"], 200_000, "Landskapsarkitekter som ritar parker, skolgårdar och lekplatser."),
  co("c-lindhamn", "Lindhamn Consulting", "Managementkonsult", "Göteborg", [VG, "Stockholm"], ["utbildning", "gemenskap"], 250_000, "Konsultbolag inom ledarskap och verksamhetsutveckling."),
  co("c-alvstrand", "Älvstrand Logistik", "Logistik", "Göteborg", [VG], ["idrott", "halsa"], 300_000, "Tredjepartslogistik med lager i Göteborgs hamn."),
  co("c-hisings-el", "Hisings El & Energi", "Elinstallation", "Göteborg", [VG], ["idrott", "natur"], 150_000, "Elinstallatör som specialiserat sig på belysning för idrottsanläggningar."),
  co(SECOND_COMPANY_ID, "Kustbygdens Sparbank", "Bank", "Kungsbacka", ["Halland", VG], ["natur", "gemenskap", "halsa"], 500_000, "Lokal sparbank i Halland och södra Göteborgsregionen. Återinvesterar en del av överskottet i föreningslivet där kunderna bor."),
  co("c-savedal", "Sävedals Tandvård", "Vård", "Partille", [VG], ["halsa"], 60_000, "Familjetandvård med tre kliniker öster om Göteborg."),
  co("c-torslanda", "Torslanda Verkstad", "Industri", "Göteborg", [VG], ["idrott"], 120_000, "Underleverantör av precisionsdetaljer till fordonsindustrin."),
  co("c-bramaregarden", "Brämaregårdens Bil", "Bilhandel", "Göteborg", [VG], ["idrott", "gemenskap"], 90_000, "Bilhandlare och verkstad på Hisingen sedan 1968."),
  co("c-molndals-kvarn", "Mölndals Kvarnbageri", "Livsmedel", "Mölndal", [VG], ["lek", "gemenskap"], 50_000, "Hantverksbageri med fyra butiker."),
  co("c-boras-textil", "Borås Textilhus", "Textil", "Borås", [VG], ["gemenskap", "miljo"], 150_000, "Textildesign och produktion med fokus på återvunna material."),
  co("c-kungsbacka-tra", "Kungsbacka Trä", "Byggvaror", "Kungsbacka", ["Halland"], ["natur", "idrott"], 100_000, "Trävaruhus som levererar till hantverkare och privatpersoner."),
  co("c-halmstad-hamn", "Halmstad Hamnservice", "Sjöfart", "Halmstad", ["Halland"], ["natur", "gemenskap"], 120_000, "Stuveri och hamnservice i Halmstad."),
  co("c-oresund-data", "Öresund Data", "IT", "Malmö", ["Skåne"], ["utbildning", "halsa"], 300_000, "Molntjänster och drift för små och medelstora företag."),
  co("c-sundets", "Sundets Fastigheter", "Fastigheter", "Malmö", ["Skåne"], ["halsa", "lek", "gemenskap"], 700_000, "Förvaltar bostäder och lokaler i Malmö och Lund."),
  co("c-lundagard", "Lundagård Revision", "Revision", "Lund", ["Skåne"], ["miljo", "utbildning"], 80_000, "Revisionsbyrå för ägarledda företag."),
  co("c-soderslatt", "Söderslätts Lantbruk", "Lantbruk", "Trelleborg", ["Skåne"], ["miljo"], 60_000, "Familjejordbruk med spannmål och betor."),
  co("c-norrstrom", "Norrström Kapital", "Finans", "Stockholm", ["Stockholm"], ["idrott", "utbildning"], 900_000, "Investmentbolag med långsiktigt ägande i nordiska bolag."),
  co("c-malardalens", "Mälardalens Energi", "Energi", "Västerås", ["Stockholm", "Uppsala"], ["miljo", "idrott"], 400_000, "Producerar och säljer förnybar el."),
  co("c-solberga", "Solberga Arkitekter", "Arkitektur", "Stockholm", ["Stockholm"], ["lek", "gemenskap"], 120_000, "Arkitektkontor som ritar skolor och bostäder."),
  co("c-uppsala-bio", "Uppsala Biovetenskap AB", "Life science", "Uppsala", ["Uppsala"], ["utbildning", "halsa"], 250_000, "Utvecklar diagnostik för sjukvården."),
  co("c-jarva-bygg", "Järva Bygg & Montage", "Bygg", "Stockholm", ["Stockholm"], ["idrott", "gemenskap"], 180_000, "Byggföretag med lärlingsprogram för unga i Järva."),
  co("c-linkoping-mjuk", "Linköpings Mjukvaruhus", "IT", "Linköping", ["Östergötland"], ["utbildning", "gemenskap"], 200_000, "Utvecklar programvara för flyg- och försvarsindustrin."),
  co("c-vatterbygden", "Vätterbygdens Transport", "Transport", "Jönköping", ["Jönköping", "Östergötland"], ["lek", "idrott"], 150_000, "Åkeri med 80 fordon i Småland och Östergötland."),
  co("c-narke", "Närke Försäkringsmäklare", "Försäkring", "Örebro", ["Örebro"], ["gemenskap", "halsa"], 90_000, "Försäkringsmäklare för företag i Mellansverige."),
  co("c-umealv", "Umeälv Kraft", "Energi", "Umeå", ["Västerbotten"], ["halsa", "natur"], 300_000, "Vattenkraft och fjärrvärme i Västerbotten."),
  co("c-vb-byggvaror", "Västerbottens Byggvaror", "Byggvaror", "Umeå", ["Västerbotten"], ["idrott", "halsa"], 80_000, "Bygghandel med fem varuhus i Västerbotten."),
  co("c-norrlandsfrakt", "Norrlandsfrakt", "Transport", "Skellefteå", ["Västerbotten"], ["halsa", "natur"], 70_000, "Godstransporter mellan Norrland och Mellansverige."),
];
