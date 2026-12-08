import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { organizations } from "@/data/seed/catalog";
import { OrganizationProfile } from "./organization-profile";

const slugOf = (id: string) => id.replace(/^o-/, "");

export function generateStaticParams() {
  return organizations.map((o) => ({ slug: slugOf(o.id) }));
}

export async function generateMetadata({ params }: PageProps<"/foreningar/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return { title: organizations.find((o) => slugOf(o.id) === slug)?.name ?? "Förening" };
}

export default async function OrganizationPage({ params }: PageProps<"/foreningar/[slug]">) {
  const { slug } = await params;
  if (!organizations.some((o) => slugOf(o.id) === slug)) notFound();
  return <OrganizationProfile slug={slug} />;
}
