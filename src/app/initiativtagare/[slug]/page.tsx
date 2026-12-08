import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { projectDefs } from "@/data/seed/projects";
import { ManageProject } from "./manage-project";

export function generateStaticParams() {
  return projectDefs.map((p) => ({ slug: p.slug }));
}

export const metadata: Metadata = { title: "Hantera projekt" };

export default async function ManageProjectPage({ params }: PageProps<"/initiativtagare/[slug]">) {
  const { slug } = await params;
  // Projekt som skapas i demon finns bara i webbläsaren, så alla välformade slugs släpps igenom.
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) notFound();
  return <ManageProject slug={slug} />;
}
