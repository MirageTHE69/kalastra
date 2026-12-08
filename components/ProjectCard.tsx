import Link from "next/link";
import type { Project } from "@/lib/content";
import ProjectImage from "@/components/ProjectImage";

export default function ProjectCard({ project, featured = false }: { project: Project; featured?: boolean }) {
  const wide = project.ar === "16/11";

  return (
    <Link
      href={`/work/${project.slug}`}
      data-cursor="view"
      className={`proj${featured ? (wide ? " proj--wide" : " proj--tall") : ""}`}
      style={featured ? { marginTop: project.mt } : undefined}
    >
      <div className="proj-media" style={{ aspectRatio: featured ? project.ar : undefined }}>
        <ProjectImage
          source={project.cover}
          alt=""
          className="proj-img"
          sizes={featured
            ? wide ? "(max-width: 759px) 100vw, (max-width: 1391px) 46vw, 640px"
              : "(max-width: 759px) 100vw, (max-width: 1428px) 28vw, 400px"
            : "(max-width: 759px) 100vw, 50vw"}
        />
        <span className="proj-tag">{project.tag}</span>
      </div>
      <div className="proj-meta">
        <span className="proj-name">{project.name}</span>
        <span className="proj-loc">{project.meta}</span>
      </div>
    </Link>
  );
}
