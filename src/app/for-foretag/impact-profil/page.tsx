import type { Metadata } from "next";
import { ImpactProfile } from "./impact-profile";

export const metadata: Metadata = { title: "Avtryck Impact Profile: företagets samlade avtryck" };

export default function ImpactProfilePage() {
  return <ImpactProfile />;
}
