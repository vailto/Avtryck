import type { Metadata } from "next";
import { ExampleReport } from "./example-report";

export const metadata: Metadata = { title: "Exempelrapport: ekonomiskt underlag för företag" };

export default function ExampleReportPage() {
  return <ExampleReport />;
}
