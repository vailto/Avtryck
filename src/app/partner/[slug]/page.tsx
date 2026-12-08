import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { companies } from "@/data/seed/catalog";
import { CompanyProfile } from "./company-profile";

const slugOf = (id: string) => id.replace(/^c-/, "");

export function generateStaticParams() {
  return companies.map((c) => ({ slug: slugOf(c.id) }));
}

export async function generateMetadata({ params }: PageProps<"/partner/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return { title: companies.find((c) => slugOf(c.id) === slug)?.name ?? "Företag" };
}

export default async function CompanyPage({ params }: PageProps<"/partner/[slug]">) {
  const { slug } = await params;
  if (!companies.some((c) => slugOf(c.id) === slug)) notFound();
  return <CompanyProfile slug={slug} />;
}
