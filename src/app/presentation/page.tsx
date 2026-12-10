import type { Metadata } from "next";
import { Presentation } from "./presentation";

export const metadata: Metadata = { title: "Avtryck på två minuter" };

export default function PresentationPage() {
  return <Presentation />;
}
