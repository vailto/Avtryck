import type { Metadata } from "next";
import { ImpactReportView } from "./impact-report";

export const metadata: Metadata = { title: "Avtryck Impact Report: dokumenterad samhällsnytta" };

export default function ImpactReportPage() {
  return <ImpactReportView />;
}
