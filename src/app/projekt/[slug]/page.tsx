import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { projectDefs } from "@/data/seed/projects";
import { ProjectDetail } from "./project-detail";

export function generateStaticParams() {
  return projectDefs.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projekt/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return { title: projectDefs.find((p) => p.slug === slug)?.name ?? "Projekt" };
}

export default async function ProjectPage({ params }: PageProps<"/projekt/[slug]">) {
  const { slug } = await params;
  if (!projectDefs.some((p) => p.slug === slug)) notFound();
  return <ProjectDetail slug={slug} />;
}
