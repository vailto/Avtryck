import type { Metadata } from "next";
import { IdeaWizard } from "./idea-wizard";

export const metadata: Metadata = { title: "Starta med en idé" };

export default function IdeaPage() {
  return <IdeaWizard />;
}
