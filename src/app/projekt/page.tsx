import type { Metadata } from "next";
import { Discover } from "./discover";

export const metadata: Metadata = { title: "Upptäck projekt" };

export default function DiscoverPage() {
  return <Discover />;
}
