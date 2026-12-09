import type { Metadata } from "next";
import { ReferenceCases } from "./reference-cases";

export const metadata: Metadata = { title: "Referenscase" };

export default function ReferenceCasesPage() {
  return <ReferenceCases />;
}
