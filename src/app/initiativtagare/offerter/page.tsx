import type { Metadata } from "next";
import { QuotesBudget } from "./quotes-budget";

export const metadata: Metadata = { title: "Offerter och budget" };

export default function QuotesPage() {
  return <QuotesBudget />;
}
