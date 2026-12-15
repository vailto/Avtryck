import type { Metadata } from "next";
import { Suspense } from "react";
import { FormRunner } from "@/components/interview/form-runner";

export const metadata: Metadata = { title: { absolute: "Hur ser ni på sponsring? · Avtryck" }, robots: { index: false, follow: false }, referrer: "no-referrer" };

// Formuläret hämtas i webbläsaren med nyckeln i länken.
export const instant = false;

async function Runner({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <FormRunner token={token} />;
}

export default function FormPage({ params }: PageProps<"/intervju/formular/[token]">) {
  return (
    <Suspense fallback={<div className="flex min-h-dvh items-center justify-center text-ink-muted">Hämtar formuläret…</div>}>
      <Runner params={params} />
    </Suspense>
  );
}
