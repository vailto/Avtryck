import type { Metadata } from "next";
import { InitiatorOverview } from "./initiator-overview";

export const metadata: Metadata = { title: "Projektportal" };

export default function InitiatorPage() {
  return <InitiatorOverview />;
}
