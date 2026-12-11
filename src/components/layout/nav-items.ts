import { CERTIFICATE_ID } from "@/data/impact-report";
import { MAIN_COMPANY_ID, MAIN_ORGANIZATION_ID, MAIN_PROJECT_SLUG } from "@/data/seed/catalog";
import { companyPath, organizationPath } from "@/data/selectors";
import type { Persona } from "@/data/store";

const visitor: Persona = { role: "visitor" };
const nordvik: Persona = { role: "company", companyId: MAIN_COMPANY_ID };
const kvarnbacken: Persona = { role: "initiator", organizationId: MAIN_ORGANIZATION_ID };
const admin: Persona = { role: "admin" };

export interface NavLink {
  href: string;
  label: string;
  /** Rollen som sidan visas som. Menyn byter roll när länken väljs. */
  persona?: Persona;
}

export interface NavGroup {
  /** Rubrik över gruppen, t.ex. ett av de fyra kundvärdena. Saknas den visas länkarna utan rubrik. */
  title?: string;
  links: NavLink[];
}

export interface NavItem {
  label: string;
  /** Sidan som menypunkten leder till på mobil och som första länk i undermenyn. */
  href: string;
  /** Sökvägar som räknas till menypunkten, för att markera den som aktiv. */
  match: string[];
  groups?: NavGroup[];
}

/**
 * Toppmenyn. Allt som guiden visade nås härifrån: varje avdelning visar sina sidor,
 * och kontosidorna (Nordvik, Kvarnbackens IF, administratören) visas som rätt roll.
 */
export const navItems: NavItem[] = [
  {
    label: "Projekt",
    href: "/projekt",
    match: ["/projekt", "/referenscase"],
    groups: [
      {
        links: [
          { href: "/projekt", label: "Alla projekt", persona: visitor },
          { href: `/projekt/${MAIN_PROJECT_SLUG}`, label: "Grusplanen i Backa", persona: visitor },
          { href: "/referenscase", label: "Referenscase", persona: visitor },
        ],
      },
    ],
  },
  {
    label: "Initiativtagare",
    href: "/for-foreningar",
    match: ["/for-foreningar", "/initiativtagare", "/foreningar"],
    groups: [
      {
        links: [
          { href: "/for-foreningar", label: "Så fungerar det", persona: visitor },
          { href: "/initiativtagare/ide", label: "Starta med en idé", persona: kvarnbacken },
          { href: "/initiativtagare/ansok", label: "Sök finansiering", persona: kvarnbacken },
        ],
      },
      {
        title: "Kvarnbackens IF",
        links: [
          { href: "/initiativtagare", label: "Projektportalen", persona: kvarnbacken },
          { href: "/initiativtagare/offerter", label: "Grusplanen, offerter och budget", persona: kvarnbacken },
          { href: `/initiativtagare/${MAIN_PROJECT_SLUG}`, label: "Grusplanen, föreningens vy", persona: kvarnbacken },
          { href: organizationPath(MAIN_ORGANIZATION_ID), label: "Föreningens profil", persona: visitor },
        ],
      },
    ],
  },
  {
    label: "Företag",
    href: "/for-foretag",
    match: ["/for-foretag", "/foretag", "/partner"],
    groups: [
      { links: [{ href: "/for-foretag", label: "Erbjudandet", persona: visitor }] },
      {
        title: "Ekonomi & affärsnytta",
        links: [{ href: "/for-foretag/exempelrapport", label: "Ekonomirapport", persona: visitor }],
      },
      {
        title: "Hållbarhet & samhällsnytta",
        links: [
          { href: "/for-foretag/impact-report", label: "Avtryck Impact Report", persona: visitor },
          { href: "/foretag/hallbarhetsrapport", label: "Nordviks hållbarhetsrapport", persona: nordvik },
        ],
      },
      {
        title: "Marknadsföring & exponering",
        links: [
          { href: "/foretag/material", label: "Nordviks material", persona: nordvik },
          { href: "/foretag/employer-branding", label: "Employer branding", persona: nordvik },
        ],
      },
      {
        title: "Enkelhet & uppföljning",
        links: [
          { href: "/foretag", label: "Nordviks översikt", persona: nordvik },
          { href: "/for-foretag/impact-profil", label: "Avtryck Impact Profile", persona: visitor },
          { href: "/for-foretag/avtryck-certified", label: "Avtryck Certified", persona: visitor },
          { href: companyPath(MAIN_COMPANY_ID), label: "Nordviks offentliga profil", persona: visitor },
        ],
      },
    ],
  },
  {
    label: "Plattformen",
    href: "/bakom-kulisserna",
    match: ["/bakom-kulisserna", "/admin", "/verifiera"],
    groups: [
      {
        links: [
          { href: "/bakom-kulisserna", label: "Affärsmodellen", persona: visitor },
          { href: "/admin", label: "Granskningen", persona: admin },
          { href: `/admin/granska/${MAIN_PROJECT_SLUG}`, label: "Granskningen av grusplanen", persona: admin },
          { href: `/verifiera/${CERTIFICATE_ID}`, label: "Verifiera ett certifikat", persona: visitor },
        ],
      },
    ],
  },
  { label: "Om Avtryck", href: "/om-avtryck", match: ["/om-avtryck", "/presentation"] },
];

export function isActive(item: NavItem, pathname: string): boolean {
  return item.match.some((m) => pathname === m || pathname.startsWith(`${m}/`));
}
