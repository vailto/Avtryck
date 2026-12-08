import type { Metadata } from "next";
import { EmployerBranding } from "./employer-branding";

export const metadata: Metadata = { title: "Employer branding" };

export default function EmployerBrandingPage() {
  return <EmployerBranding />;
}
