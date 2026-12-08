import type { Metadata } from "next";
import { ForCompanies } from "./for-companies";

export const metadata: Metadata = { title: "För företag" };

export default function ForCompaniesPage() {
  return <ForCompanies />;
}
