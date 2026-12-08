import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MotionProvider } from "@/lib/motion";
import { ikImg } from "@/lib/content";
import { publicProjects } from "@/lib/studio-store";
import { cache } from "react";
import { Cursor, Grain, ScrollProgress } from "@/components/Overlays";
import Header from "@/components/Header";
import ProjectView from "@/components/ProjectView";
import Contact from "@/components/Contact";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

const loadProjects = cache(() => publicProjects());

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = (await loadProjects()).find((entry) => entry.slug === slug);
  if (!project) return {};
  return {
    title: `${project.name} — Kalastra Studio`,
    description: project.lede,
    openGraph: typeof project.cover === "string"
      ? { images: [ikImg(project.cover, 1200)] }
      : undefined,
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const projects = await loadProjects();
  const i = projects.findIndex((entry) => entry.slug === slug);
  if (i < 0) notFound();
  const project = projects[i];
  const next = projects.length > 1 ? projects[(i + 1) % projects.length] : null;

  return (
    <MotionProvider key={project.slug}>
      <div className="site">
        <Grain />
        <Cursor />
        <ScrollProgress />
        <Header />
        <main>
          <ProjectView project={project} next={next} />
          <Contact />
        </main>
      </div>
    </MotionProvider>
  );
}
