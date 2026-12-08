import type { Metadata } from "next";
import { BehindTheScenes } from "./behind-the-scenes";

export const metadata: Metadata = { title: "Bakom kulisserna" };

export default function BehindTheScenesPage() {
  return <BehindTheScenes />;
}
