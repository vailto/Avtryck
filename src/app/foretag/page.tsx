import type { Metadata } from "next";
import { CompanyDashboard } from "./company-dashboard";

export const metadata: Metadata = { title: "Företagsöversikt" };

export default function CompanyPage() {
  return <CompanyDashboard />;
}
