import ProjectEditor from "@/components/admin/ProjectEditor";
import { requireAdmin } from "@/lib/admin-auth";
import { cloudinaryConfigured, CloudinaryError, listFolderAssets } from "@/lib/cloudinary";
import type { Project } from "@/lib/content";
import { captionFromName, isMediaFolder, titleCase } from "@/lib/media";

/** /admin/works/new?folder=CLIENT/PROJECT pre-fills a project from a Cloudinary folder. */
export default async function NewProject({ searchParams }: { searchParams: Promise<{ folder?: string }> }) {
  await requireAdmin();
  const { folder } = await searchParams;
  const mediaEnabled = cloudinaryConfigured();
  if (!folder || !isMediaFolder(folder) || !mediaEnabled) return <ProjectEditor mediaEnabled={mediaEnabled} />;

  let error = "";
  let gallery: Project["gallery"] = [];
  try {
    const assets = await listFolderAssets(folder);
    // Videos first, so walkthroughs are easy to spot in the editor.
    gallery = [...assets.filter(({ kind }) => kind === "video"), ...assets.filter(({ kind }) => kind === "image")]
      .map(({ name, ...src }, index) => ({
        src: { kind: src.kind, id: src.id, width: src.width, height: src.height },
        caption: captionFromName(name) || (src.kind === "video" ? "Walkthrough" : `View ${index + 1}`),
        ...(src.kind === "video" ? { room: "Walkthrough" } : {}),
      }));
  } catch (cause) {
    error = cause instanceof CloudinaryError ? cause.message : "The Cloudinary folder could not be loaded.";
  }

  const parts = folder.split("/");
  const client = parts.length > 1 ? titleCase(parts[0]) : "";
  const hasVideo = gallery.some(({ src }) => src.kind === "video");
  const draft: Partial<Project> = {
    name: titleCase(parts[parts.length - 1]),
    folder,
    gallery,
    cover: gallery.find(({ src }) => src.kind === "image")?.src,
    services: [
      ...(gallery.some(({ src }) => src.kind === "image") ? ["interior-renders" as const] : []),
      ...(hasVideo ? ["3d-walkthroughs" as const] : []),
    ],
    facts: client ? [{ label: "Client", value: client }] : [],
  };

  return (
    <>
      {error && <p className="form-message form-message--error" role="alert">{error}</p>}
      <ProjectEditor key={folder} draft={draft} mediaEnabled={mediaEnabled} />
    </>
  );
}
