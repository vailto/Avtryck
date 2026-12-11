import type { Metadata } from "next";
import { Suspense } from "react";
import { ApplicationWizard } from "./application-wizard";

export const metadata: Metadata = { title: "Ansök om finansiering" };

export default function ApplyPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <ApplicationWizard />
    </Suspense>
  );
}
