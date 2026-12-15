import type { Metadata } from "next";
import { InterviewOverview } from "@/components/interview/overview";
import { InternalShell } from "@/components/interview/shell";

export const metadata: Metadata = { title: "Översikt" };

export default function InterviewsPage() {
  return (
    <InternalShell>
      <InterviewOverview />
    </InternalShell>
  );
}
