import type { Metadata } from "next";
import { ApplicationWizard } from "./application-wizard";

export const metadata: Metadata = { title: "Ansök om finansiering" };

export default function ApplyPage() {
  return <ApplicationWizard />;
}
