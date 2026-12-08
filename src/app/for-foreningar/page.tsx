import type { Metadata } from "next";
import { ForOrganizations } from "./for-organizations";

export const metadata: Metadata = { title: "För föreningar" };

export default function ForOrganizationsPage() {
  return <ForOrganizations />;
}
