import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { projectDefs } from "@/data/seed/projects";
import { ReviewProject } from "./review-project";

export function generateStaticParams() {
  return projectDefs.map((p) => ({ slug: p.slug }));
}

export const metadata: Metadata = { title: "Granska projekt" };

export default async function ReviewPage({ params }: PageProps<"/admin/granska/[slug]">) {
  const { slug } = await params;
  // Ansökningar som skapas i demon finns bara i webbläsaren, så alla välformade slugs släpps igenom.
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) notFound();
  return <ReviewProject slug={slug} />;
}
