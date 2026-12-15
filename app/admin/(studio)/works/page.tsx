import Link from "next/link";
import ProjectImage from "@/components/ProjectImage";
import { moveProject } from "@/lib/admin-actions";
import { requireAdmin } from "@/lib/admin-auth";
import { cloudinaryConfigured, listProjectFolders } from "@/lib/cloudinary";
import { readStudio } from "@/lib/studio-store";

async function unusedFolders(used: Set<string>) {
  if (!cloudinaryConfigured()) return { folders: [], error: "Cloudinary is not configured on the server." };
  try {
    return { folders: (await listProjectFolders()).filter((folder) => !used.has(folder)), error: "" };
  } catch {
    return { folders: [], error: "Cloudinary folders could not be loaded." };
  }
}

export default async function AdminWorks({ searchParams }: { searchParams: Promise<{ result?: string }> }) {
  await requireAdmin();
  const [{ projects }, { result }] = await Promise.all([readStudio(), searchParams]);
  const published = projects.filter((entry) => entry.published).length;
  const library = await unusedFolders(new Set(projects.map(({ project }) => project.folder).filter(Boolean) as string[]));

  return (
    <>
      <div className="admin-heading">
        <div>
          <h1>Works</h1>
          <p>{published} published · {projects.length - published} drafts · the order here is the order on the site</p>
        </div>
        <Link href="/admin/works/new" className="btn-pill">＋ Add project</Link>
      </div>
      {result === "saved" && <p className="form-message" role="status">Project saved.</p>}
      {result === "deleted" && <p className="form-message" role="status">Project deleted.</p>}

      {(library.folders.length > 0 || library.error) && <section className="admin-section admin-import" aria-labelledby="admin-import-title">
        <h2 id="admin-import-title">New in Cloudinary</h2>
        {library.error
          ? <p className="form-message form-message--error">{library.error}</p>
          : <p>These project folders aren’t in the portfolio yet. Create a project to import their images and videos.</p>}
        <ul className="admin-import-list">
          {library.folders.map((folder) => (
            <li key={folder}>
              <span>{folder}</span>
              <Link className="admin-button" href={`/admin/works/new?folder=${encodeURIComponent(folder)}`}>Create project</Link>
            </li>
          ))}
        </ul>
      </section>}

      {!projects.length && <p className="admin-empty">No projects yet. Add your first project to get started.</p>}
      <ul className="admin-projects">
        {projects.map(({ project, published, featured }, index) => (
          <li key={project.slug} className="admin-project">
            <Link href={`/admin/works/${project.slug}`} tabIndex={-1} aria-hidden="true" className="admin-project-image">
              <ProjectImage source={project.cover} alt="" sizes="120px" />
            </Link>
            <div className="admin-project-title">
              <Link href={`/admin/works/${project.slug}`}>{project.name}</Link>
              <p>{project.category} · {project.meta.toLowerCase()}</p>
              {project.folder && <p className="admin-asset-id">{project.folder}</p>}
            </div>
            <div className="admin-project-status">
              <span className={`admin-badge${published ? " admin-badge--live" : ""}`}>{published ? "Published" : "Draft"}</span>
              {featured && <span className="admin-badge">Homepage feature</span>}
            </div>
            <div className="admin-project-actions">
              <form action={moveProject.bind(null, project.slug, -1)}>
                <button className="admin-button" disabled={index === 0} aria-label={`Move ${project.name} up`}>↑</button>
              </form>
              <form action={moveProject.bind(null, project.slug, 1)}>
                <button className="admin-button" disabled={index === projects.length - 1} aria-label={`Move ${project.name} down`}>↓</button>
              </form>
              {published && <Link href={`/work/${project.slug}`} aria-label={`View ${project.name} on the site`}>View ↗</Link>}
              <Link className="admin-button" href={`/admin/works/${project.slug}`} aria-label={`Edit ${project.name}`}>Edit</Link>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
