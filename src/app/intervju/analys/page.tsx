import type { Metadata } from "next";
import { AnalysisDashboard } from "@/components/interview/analysis-dashboard";
import { InternalShell } from "@/components/interview/shell";

export const metadata: Metadata = { title: "Analys" };

export default function AnalysisPage() {
  return (
    <InternalShell>
      <AnalysisDashboard />
    </InternalShell>
  );
}
