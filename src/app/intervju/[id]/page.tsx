import type { Metadata } from "next";
import { Suspense } from "react";
import { InterviewRunner } from "@/components/interview/runner";

export const metadata: Metadata = { title: "Intervju" };

// Intervjun hämtas i webbläsaren; sidan har inget statiskt skal att förrendera.
export const instant = false;

async function Runner({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <InterviewRunner id={id} />;
}

export default function InterviewPage({ params }: PageProps<"/intervju/[id]">) {
  return (
    <Suspense fallback={<div className="flex min-h-dvh items-center justify-center text-ink-muted">Hämtar intervjun…</div>}>
      <Runner params={params} />
    </Suspense>
  );
}
