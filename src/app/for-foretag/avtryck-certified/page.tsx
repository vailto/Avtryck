import type { Metadata } from "next";
import { AvtryckCertified } from "./avtryck-certified";

export const metadata: Metadata = { title: "Avtryck Certified: verifierad medverkan i samhällsprojekt" };

export default function AvtryckCertifiedPage() {
  return <AvtryckCertified />;
}
