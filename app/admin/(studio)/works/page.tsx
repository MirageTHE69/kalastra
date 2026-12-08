import Link from "next/link";
import ProjectImage from "@/components/ProjectImage";
import { requireAdmin } from "@/lib/admin-auth";
import { readStudio } from "@/lib/studio-store";

export default async function AdminWorks({ searchParams }: { searchParams: Promise<{ result?: string }> }) {
  await requireAdmin();
  const [{ projects }, { result }] = await Promise.all([readStudio(), searchParams]);
  const published = projects.filter((entry) => entry.published).length;

  return (
    <>
      <div className="admin-heading">
        <div>
          <h1>Works</h1>
          <p>{published} published · {projects.length - published} drafts</p>
        </div>
        <Link href="/admin/works/new" className="btn-pill">＋ Add project</Link>
      </div>
      {result === "saved" && <p className="form-message" role="status">Project saved.</p>}
      {result === "deleted" && <p className="form-message" role="status">Project deleted.</p>}
      {!projects.length && <p className="admin-empty">No projects yet. Add your first project to get started.</p>}
      <ul className="admin-projects">
        {projects.map(({ project, published, featured }) => (
          <li key={project.slug} className="admin-project">
            <Link href={`/admin/works/${project.slug}`} tabIndex={-1} aria-hidden="true" className="admin-project-image">
              <ProjectImage source={project.cover} alt="" sizes="120px" />
            </Link>
            <div className="admin-project-title">
              <Link href={`/admin/works/${project.slug}`}>{project.name}</Link>
              <p>{project.category} · {project.gallery.length} {project.gallery.length === 1 ? "view" : "views"}</p>
            </div>
            <div className="admin-project-status">
              <span className={`admin-badge${published ? " admin-badge--live" : ""}`}>{published ? "Published" : "Draft"}</span>
              {featured && <span className="admin-badge">Homepage feature</span>}
            </div>
            <div className="admin-project-actions">
              {published && <Link href={`/work/${project.slug}`} aria-label={`View ${project.name} on the site`}>View ↗</Link>}
              <Link className="admin-button" href={`/admin/works/${project.slug}`} aria-label={`Edit ${project.name}`}>Edit</Link>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
