import type { Metadata } from "next";
import { About } from "./about";

export const metadata: Metadata = { title: "Om Avtryck" };

export default function AboutPage() {
  return <About />;
}
