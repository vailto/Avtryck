import type { Metadata } from "next";
import { AdminOverview } from "./admin-overview";

export const metadata: Metadata = { title: "Administration" };

export default function AdminPage() {
  return <AdminOverview />;
}
