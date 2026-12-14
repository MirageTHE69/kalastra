"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { deleteProject, saveProject } from "@/lib/admin-actions";
import { canPreviewProjectImage, IMAGE_UPLOAD_LIMIT } from "@/lib/project-media";
import { SERVICES, projectServices } from "@/lib/services";
import type { ManagedProject } from "@/lib/studio-types";
import { FormMessage, useStudioForm } from "./StudioForm";

type Photo = {
  id: number;
  url: string;
  caption: string;
  room: string;
  uploading?: boolean;
  error?: string;
};

const imageUrl = (src: ManagedProject["project"]["cover"]) => typeof src === "string" ? src : src.src;
const slugify = (name: string) => name.toLowerCase().normalize("NFKD")
  .replace(/[\u0300-\u036f’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 85).replace(/-$/, "");

export default function ProjectEditor({ entry, uploadsEnabled }: { entry?: ManagedProject; uploadsEnabled: boolean }) {
  const project = entry?.project;
  const assignedServices = project ? projectServices(project) : [];
  const nextId = useRef(100);
  const [slug, setSlug] = useState(project?.slug ?? "");
  const [customSlug, setCustomSlug] = useState(false);
  const [photos, setPhotos] = useState<Photo[]>(() => project?.gallery.map((photo, id) => ({
    id, url: imageUrl(photo.src), caption: photo.caption, room: photo.room ?? "",
  })) ?? [{ id: 0, url: "", caption: "", room: "" }]);
  const [cover, setCover] = useState(() => project ? Math.max(0, project.gallery.findIndex((photo) => imageUrl(photo.src) === imageUrl(project.cover))) : 0);
  const [facts, setFacts] = useState(() => (project?.facts ?? []).map((fact, id) => ({ ...fact, id })));
  const { result, pending, onSubmit } = useStudioForm(saveProject.bind(null, project?.slug ?? null, entry?.revision ?? 0));
  const busy = photos.some((photo) => photo.uploading);

  function patchPhoto(id: number, changes: Partial<Photo>) {
    setPhotos((current) => current.map((photo) => photo.id === id ? { ...photo, ...changes } : photo));
  }

  function movePhoto(index: number, offset: number) {
    setPhotos((current) => {
      const next = [...current];
      const target = index + offset;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function removePhoto(id: number) {
    const remaining = photos.filter((photo) => photo.id !== id);
    setPhotos(remaining);
    if (cover === id) setCover(remaining[0].id);
  }

  async function uploadPhoto(id: number, file: File) {
    if (file.size > IMAGE_UPLOAD_LIMIT) {
      patchPhoto(id, { error: "Choose an image up to 10 MB." });
      return;
    }

    patchPhoto(id, { uploading: true, error: "" });
    try {
      const form = new FormData();
      form.append("file", file);
      const response = await fetch("/api/admin/images", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok || !data.url) throw new Error(data.error || "The upload could not be completed.");
      patchPhoto(id, { url: data.url, error: "" });
    } catch (error) {
      patchPhoto(id, { error: error instanceof Error ? error.message : "The upload could not be completed." });
    } finally {
      patchPhoto(id, { uploading: false });
    }
  }

  return (
    <>
      <Link className="admin-back" href="/admin/works">← Works</Link>
      <div className="admin-heading">
        <h1>{project ? `Edit ${project.name}` : "Add project"}</h1>
        {entry?.published && <Link className="admin-button" href={`/work/${project?.slug}`}>View live ↗</Link>}
      </div>
      <form className="admin-editor studio-form" method="post" onSubmit={(event) => {
        if (busy || pending) event.preventDefault();
        else onSubmit(event);
      }}>
        <div className="admin-editor-content">
          <section className="admin-section">
            <h2>Project details</h2>
            <label className="studio-field">
              Title
              <input name="name" defaultValue={project?.name} maxLength={95} required
                onChange={(event) => { if (!project && !customSlug) setSlug(slugify(event.target.value)); }} />
            </label>
            <label className="studio-field">
              Project URL {project && <small>/work/{project.slug}</small>}
              {!project && <input name="slug" value={slug} maxLength={85} pattern="[a-z0-9]+(-[a-z0-9]+)*" required
                onChange={(event) => { setCustomSlug(true); setSlug(event.target.value); }} />}
            </label>
            <div className="studio-fields">
              <label className="studio-field">Visualisation type<input name="category" defaultValue={project?.category} placeholder="Interior visualisation" maxLength={85} required /></label>
              <label className="studio-field">Card label<input name="tag" defaultValue={project?.tag} placeholder="INTERIOR · RESIDENCE" maxLength={55} required /></label>
            </div>
            <label className="studio-field">Short description<textarea name="lede" rows={2} maxLength={300} defaultValue={project?.lede} required /></label>
            <label className="studio-field">Project overview<textarea name="intro" rows={4} maxLength={1700} defaultValue={project?.intro} required /></label>
            <label className="studio-field">Project story (optional)<textarea name="body" rows={6} maxLength={6500} defaultValue={project?.body.join("\n\n")} /><small>Use a blank line between paragraphs.</small></label>
          </section>

          <section className="admin-section">
            <h2>Project facts</h2>
            {facts.map((fact) => (
              <div className="studio-fields studio-fields--remove" key={fact.id}>
                <label className="studio-field">Label<input name="factLabel" defaultValue={fact.label} maxLength={40} placeholder="Scope" /></label>
                <label className="studio-field">Value<input name="factValue" defaultValue={fact.value} maxLength={110} /></label>
                <button type="button" className="admin-button" onClick={() => setFacts(facts.filter(({ id }) => id !== fact.id))}>Remove</button>
              </div>
            ))}
            <button type="button" className="admin-button" disabled={facts.length >= 8}
              onClick={() => setFacts([...facts, { id: nextId.current++, label: "", value: "" }])}>＋ Add fact</button>
          </section>

          <section className="admin-section" aria-labelledby="admin-gallery-title">
            <div>
              <h2 id="admin-gallery-title">Gallery</h2>
              <p>Choose the cover and arrange the renders in display order. Give images the same group name to show them together.</p>
              {!uploadsEnabled && <p className="form-message">ImageKit uploads require a server key. You can still paste links from the existing ImageKit account.</p>}
            </div>
            <input type="hidden" name="coverIndex" value={photos.findIndex(({ id }) => id === cover)} />
            {photos.map((photo, index) => (
              <fieldset key={photo.id} className="admin-photo">
                <legend>View {index + 1}</legend>
                <div className="admin-photo-top">
                  <div className="admin-photo-preview">
                    {canPreviewProjectImage(photo.url) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={photo.url} alt="" loading="lazy" />
                    ) : <span>Image preview</span>}
                  </div>
                  <div className="admin-photo-tools">
                    <label className="studio-check"><input type="radio" name="coverChoice" checked={cover === photo.id} onChange={() => setCover(photo.id)} /> Cover image</label>
                    <div className="admin-row">
                      <button type="button" className="admin-button" aria-label={`Move view ${index + 1} up`} onClick={() => movePhoto(index, -1)} disabled={index === 0}>↑</button>
                      <button type="button" className="admin-button" aria-label={`Move view ${index + 1} down`} onClick={() => movePhoto(index, 1)} disabled={index === photos.length - 1}>↓</button>
                      <button type="button" className="admin-button" onClick={() => removePhoto(photo.id)} disabled={photos.length < 2 || photo.uploading}>Remove</button>
                    </div>
                  </div>
                </div>
                {uploadsEnabled && <label className="studio-field">
                  {photo.uploading ? "Uploading to ImageKit…" : "Upload image to ImageKit"}
                  <input type="file" accept="image/jpeg,image/png,image/webp" disabled={photo.uploading}
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      event.target.value = "";
                      if (file) void uploadPhoto(photo.id, file);
                    }} />
                  <small>JPEG, PNG or WebP up to 10 MB.</small>
                </label>}
                {photo.error && <FormMessage result={{ error: photo.error }} />}
                <label className="studio-field">Image URL<input name="photoUrl" value={photo.url} readOnly={photo.uploading}
                  maxLength={1200} required onChange={(event) => patchPhoto(photo.id, { url: event.target.value, error: "" })} /></label>
                <div className="studio-fields">
                  <label className="studio-field">Caption<input name="photoCaption" maxLength={220} defaultValue={photo.caption} required /></label>
                  <label className="studio-field">Group (optional)<input name="photoRoom" maxLength={90} defaultValue={photo.room} placeholder="Living room" /></label>
                </div>
              </fieldset>
            ))}
            <button type="button" className="admin-button" disabled={photos.length >= 40}
              onClick={() => setPhotos([...photos, { id: nextId.current++, url: "", caption: "", room: "" }])}>＋ Add gallery view</button>
          </section>
        </div>

        <section className="admin-section admin-publishing">
          <h2>Publishing</h2>
          <label className="studio-check"><input type="checkbox" name="published" defaultChecked={entry?.published} /> Published on Works</label>
          <label className="studio-check"><input type="checkbox" name="featured" defaultChecked={entry?.featured} /> Feature on the homepage</label>
          <p>New projects start as drafts. Publish when the detail page is ready.</p>
          <fieldset className="admin-project-services">
            <legend>Service pages</legend>
            <p>Choose every service this project used. It will appear on the selected pages when published.</p>
            <input type="hidden" name="assignServices" value="1" />
            {SERVICES.map(({ slug, title }) => (
              <label className="studio-check" key={slug}>
                <input type="checkbox" name="services" value={slug} defaultChecked={assignedServices.includes(slug)} />
                {title}
              </label>
            ))}
          </fieldset>
          <FormMessage result={result} />
          <button className="btn-pill" disabled={pending || busy}>{pending ? "Saving…" : "Save project"}</button>
        </section>
      </form>
      {project && <DeleteProject slug={project.slug} title={project.name} revision={entry.revision} />}
    </>
  );
}

function DeleteProject({ slug, title, revision }: { slug: string; title: string; revision: number }) {
  const { result, pending, onSubmit } = useStudioForm(deleteProject.bind(null, slug, revision));
  return (
    <form className="admin-section admin-delete" method="post" onSubmit={(event) => {
      if (window.confirm(`Delete “${title}” from the portfolio?`)) onSubmit(event);
      else event.preventDefault();
    }}>
      <h2>Delete project</h2>
      <p>This removes the project page from the portfolio. Its images stay in the media library.</p>
      <FormMessage result={result} />
      <button className="admin-button admin-button--delete" disabled={pending}>{pending ? "Deleting…" : "Delete project"}</button>
    </form>
  );
}
