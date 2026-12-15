import type { Metadata } from "next";
import { ProductInsights } from "@/components/interview/product-insights";
import { InternalShell } from "@/components/interview/shell";

export const metadata: Metadata = { title: "Produktinsikter" };

export default function InsightsPage() {
  return (
    <InternalShell>
      <ProductInsights />
    </InternalShell>
  );
}
