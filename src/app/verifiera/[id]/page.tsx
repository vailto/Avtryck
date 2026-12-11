import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CERTIFICATE_ID } from "@/data/impact-report";
import { Verification } from "./verification";

export function generateStaticParams() {
  return [{ id: CERTIFICATE_ID }];
}

export const metadata: Metadata = { title: "Verifiera certifikat" };

export default async function VerifyPage({ params }: PageProps<"/verifiera/[id]">) {
  const { id } = await params;
  if (id !== CERTIFICATE_ID) notFound();
  return <Verification />;
}
