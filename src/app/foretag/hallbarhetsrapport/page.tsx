import type { Metadata } from "next";
import { SustainabilityReport } from "./report";

export const metadata: Metadata = { title: "Hållbarhetsrapport" };

export default function SustainabilityReportPage() {
  return <SustainabilityReport />;
}
