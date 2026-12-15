import { notFound } from "next/navigation";
import ProjectEditor from "@/components/admin/ProjectEditor";
import { requireAdmin } from "@/lib/admin-auth";
import { cloudinaryConfigured } from "@/lib/cloudinary";
import { readStudio } from "@/lib/studio-store";

export default async function EditProject({ params }: { params: Promise<{ slug: string }> }) {
  await requireAdmin();
  const [{ slug }, { projects }] = await Promise.all([params, readStudio()]);
  const entry = projects.find((item) => item.project.slug === slug);
  if (!entry) notFound();

  return <ProjectEditor key={`${slug}:${entry.revision}`} entry={entry} mediaEnabled={cloudinaryConfigured()} />;
}
