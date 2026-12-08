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
  if (!projectDefs.some((p) => p.slug === slug)) notFound();
  return <ProjectMaterial slug={slug} />;
}
