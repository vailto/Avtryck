import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { projectDefs } from "@/data/seed/projects";
import { ProjectMaterial } from "./project-material";

export function generateStaticParams() {
  return projectDefs.map((p) => ({ slug: p.slug }));
}

export const metadata: Metadata = { title: "Material" };

export default async function ProjectMaterialPage({ params }: PageProps<"/foretag/material/[slug]">) {
  const { slug } = await params;
  // Projekt som skapas i demon finns bara i webbläsaren, så alla välformade slugs släpps igenom.
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) notFound();
  return <ProjectMaterial slug={slug} />;
}
