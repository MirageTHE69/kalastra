"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { deleteProject, saveProject } from "@/lib/admin-actions";
import type { Project } from "@/lib/content";
import { captionFromName, isMediaFolder, stillUrl, type MediaAsset } from "@/lib/media";
import { SERVICES, projectServices } from "@/lib/services";
import type { ManagedProject } from "@/lib/studio-types";
import { FormMessage, useStudioForm } from "./StudioForm";

type Item = { key: number; src: MediaAsset; caption: string; room: string };
type Upload = { key: number; name: string; progress: number; error?: string };
type LibraryAsset = MediaAsset & { name: string };

const VIDEO_LIMIT = 100 * 1024 * 1024;
const IMAGE_LIMIT = 20 * 1024 * 1024;

const slugify = (name: string) => name.toLowerCase().normalize("NFKD")
  .replace(/[̀-ͯ’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 85).replace(/-$/, "");
const sameAsset = (a: MediaAsset, b: MediaAsset) => a.kind === b.kind && a.id === b.id;

type Props = {
  entry?: ManagedProject;
  /** pre-filled values for a new project, e.g. imported from a Cloudinary folder */
  draft?: Partial<Project>;
  mediaEnabled: boolean;
};

export default function ProjectEditor({ entry, draft, mediaEnabled }: Props) {
  const project = entry?.project;
  const initial = project ?? draft;
  const assignedServices = project ? projectServices(project) : draft?.services ?? [];
  const nextKey = useRef(1000);
  const [name, setName] = useState(initial?.name ?? "");
  const [slug, setSlug] = useState(project?.slug ?? slugify(draft?.name ?? ""));
  const [customSlug, setCustomSlug] = useState(false);
  const [folder, setFolder] = useState(initial?.folder ?? "");
  const [items, setItems] = useState<Item[]>(() => (initial?.gallery ?? []).map((photo, key) => ({
    key, src: photo.src, caption: photo.caption, room: photo.room ?? "",
  })));
  const [cover, setCover] = useState(() =>
    (initial?.gallery ?? []).findIndex(({ src }) => initial?.cover && sameAsset(src, initial.cover)));
  const [facts, setFacts] = useState(() => (initial?.facts ?? []).map((fact, id) => ({ ...fact, id })));
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [folders, setFolders] = useState<string[]>([]);
  const [library, setLibrary] = useState<{ folder: string; assets: LibraryAsset[] } | null>(null);
  const [libraryState, setLibraryState] = useState<{ loading?: boolean; error?: string }>({});
  const { result, pending, onSubmit } = useStudioForm(saveProject.bind(null, project?.slug ?? null, entry?.revision ?? 0));
  const busy = uploads.some((upload) => !upload.error);
  const folderValid = isMediaFolder(folder.trim());
  // The chosen cover, or the first image until one is chosen.
  const chosenCover = items.findIndex(({ key, src }) => key === cover && src.kind === "image");
  const coverIndex = chosenCover >= 0 ? chosenCover : items.findIndex(({ src }) => src.kind === "image");
  const coverKey = items[coverIndex]?.key;

  useEffect(() => {
    if (!mediaEnabled) return;
    fetch("/api/admin/media").then((response) => response.json()).then((data) => {
      if (Array.isArray(data.folders)) setFolders(data.folders);
    }).catch(() => undefined);
  }, [mediaEnabled]);

  function addItems(assets: (MediaAsset & { name?: string })[]) {
    setItems((current) => [
      ...current,
      ...assets.filter((asset) => !current.some(({ src }) => sameAsset(src, asset))).map((asset) => ({
        key: nextKey.current++,
        src: { kind: asset.kind, id: asset.id, width: asset.width, height: asset.height },
        caption: captionFromName(asset.name ?? "") || (asset.kind === "video" ? "Walkthrough" : ""),
        room: asset.kind === "video" ? "Walkthrough" : "",
      })),
    ]);
  }

  function patchItem(key: number, changes: Partial<Item>) {
    setItems((current) => current.map((item) => item.key === key ? { ...item, ...changes } : item));
  }

  function moveItem(index: number, offset: number) {
    setItems((current) => {
      const next = [...current];
      const target = index + offset;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function removeItem(key: number) {
    setItems((current) => current.filter((item) => item.key !== key));
  }

  async function browse() {
    const path = folder.trim();
    setLibraryState({ loading: true });
    try {
      const response = await fetch(`/api/admin/media?folder=${encodeURIComponent(path)}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The folder could not be loaded.");
      setLibrary({ folder: path, assets: data.assets });
      setLibraryState({});
    } catch (error) {
      setLibraryState({ error: error instanceof Error ? error.message : "The folder could not be loaded." });
    }
  }

  async function upload(files: File[]) {
    const path = folder.trim();
    const queued = files.map((file) => ({ key: nextKey.current++, file }));
    setUploads((current) => [...current, ...queued.map(({ key, file }) => ({ key, name: file.name, progress: 0 }))]);
    const patch = (key: number, changes: Partial<Upload>) =>
      setUploads((current) => current.map((item) => item.key === key ? { ...item, ...changes } : item));

    let signed: { url: string; fields: Record<string, string> };
    try {
      const response = await fetch("/api/admin/media/sign", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ folder: path }),
      });
      signed = await response.json();
      if (!response.ok) throw new Error((signed as unknown as { error?: string }).error || "Uploads are not available.");
    } catch (error) {
      for (const { key } of queued) patch(key, { error: error instanceof Error ? error.message : "Uploads are not available." });
      return;
    }

    await Promise.all(queued.map(({ key, file }) => new Promise<void>((resolve) => {
      const video = file.type.startsWith("video/");
      if (!video && !file.type.startsWith("image/")) {
        patch(key, { error: "Choose an image or a video file." });
        return resolve();
      }
      if (file.size > (video ? VIDEO_LIMIT : IMAGE_LIMIT)) {
        patch(key, { error: video ? "Videos must be 100 MB or smaller." : "Images must be 20 MB or smaller." });
        return resolve();
      }

      const body = new FormData();
      for (const [field, value] of Object.entries(signed.fields)) body.append(field, value);
      body.append("file", file);
      const request = new XMLHttpRequest();
      request.open("POST", signed.url);
      request.upload.onprogress = (event) => {
        if (event.lengthComputable) patch(key, { progress: Math.round((event.loaded / event.total) * 100) });
      };
      request.onload = () => {
        try {
          const data = JSON.parse(request.responseText);
          if (request.status >= 300 || !data.public_id) throw new Error(data.error?.message || "Cloudinary rejected this file.");
          addItems([{ kind: data.resource_type === "video" ? "video" : "image", id: data.public_id,
            width: data.width, height: data.height, name: file.name }]);
          setUploads((current) => current.filter((item) => item.key !== key));
          setLibrary((current) => current?.folder === path ? { ...current, assets: [...current.assets, {
            kind: data.resource_type === "video" ? "video" : "image", id: data.public_id,
            width: data.width, height: data.height, name: file.name,
          }] } : current);
        } catch (error) {
          patch(key, { error: error instanceof Error ? error.message : "The upload failed." });
        }
        resolve();
      };
      request.onerror = () => { patch(key, { error: "The upload was interrupted. Check your connection and try again." }); resolve(); };
      request.send(body);
    })));
  }

  const notAdded = library?.assets.filter((asset) => !items.some(({ src }) => sameAsset(src, asset))) ?? [];
  const media = JSON.stringify(items.map(({ src, caption, room }) => ({ src, caption, room })));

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
              <input name="name" value={name} maxLength={95} required
                onChange={(event) => {
                  setName(event.target.value);
                  if (!project && !customSlug) setSlug(slugify(event.target.value));
                }} />
            </label>
            <label className="studio-field">
              Project URL {project && <small>/work/{project.slug}</small>}
              {!project && <input name="slug" value={slug} maxLength={85} pattern="[a-z0-9]+(-[a-z0-9]+)*" required
                onChange={(event) => { setCustomSlug(true); setSlug(event.target.value); }} />}
            </label>
            <div className="studio-fields">
              <label className="studio-field">Visualisation type<input name="category" defaultValue={initial?.category} placeholder="Interior visualisation" maxLength={85} required /></label>
              <label className="studio-field">Card label<input name="tag" defaultValue={initial?.tag} placeholder="INTERIOR · RESIDENCE" maxLength={55} required /></label>
            </div>
            <label className="studio-field">Short description<textarea name="lede" rows={2} maxLength={300} defaultValue={initial?.lede} required /></label>
            <label className="studio-field">Project overview<textarea name="intro" rows={4} maxLength={1700} defaultValue={initial?.intro} required /></label>
            <label className="studio-field">Project story (optional)<textarea name="body" rows={6} maxLength={6500} defaultValue={initial?.body?.join("\n\n")} /><small>Use a blank line between paragraphs.</small></label>
          </section>

          <section className="admin-section">
            <h2>Project facts</h2>
            {facts.map((fact) => (
              <div className="studio-fields studio-fields--remove" key={fact.id}>
                <label className="studio-field">Label<input name="factLabel" defaultValue={fact.label} maxLength={40} placeholder="Client" /></label>
                <label className="studio-field">Value<input name="factValue" defaultValue={fact.value} maxLength={110} /></label>
                <button type="button" className="admin-button" onClick={() => setFacts(facts.filter(({ id }) => id !== fact.id))}>Remove</button>
              </div>
            ))}
            <button type="button" className="admin-button" disabled={facts.length >= 8}
              onClick={() => setFacts([...facts, { id: nextKey.current++, label: "", value: "" }])}>＋ Add fact</button>
          </section>

          <section className="admin-section" aria-labelledby="admin-gallery-title">
            <div>
              <h2 id="admin-gallery-title">Images and videos</h2>
              <p>Upload renders and walkthrough videos to this project’s Cloudinary folder, or add files already in it.
                Videos appear in the project’s walkthrough section and on the 3D Walkthroughs page.</p>
              {!mediaEnabled && <p className="form-message form-message--error">Cloudinary is not configured on the server. Set CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET to upload and browse media.</p>}
            </div>

            <label className="studio-field">
              Cloudinary folder
              <input name="folder" value={folder} list="admin-folders" maxLength={200}
                placeholder="CLIENT NAME/PROJECT NAME"
                onChange={(event) => { setFolder(event.target.value); setLibrary(null); }} />
              <datalist id="admin-folders">{folders.map((path) => <option key={path} value={path} />)}</datalist>
              <small>Pick an existing folder, or type a new one, like <code>MANDAR ARCHITECTS/{(name || "PROJECT NAME").toUpperCase()}</code>. New folders are created on the first upload.</small>
            </label>

            {mediaEnabled && <div className="admin-media-tools">
              <label className={`admin-button admin-upload${folderValid ? "" : " is-disabled"}`}>
                ⇪ Upload images or videos
                <input type="file" multiple accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm"
                  disabled={!folderValid}
                  onChange={(event) => {
                    const files = Array.from(event.target.files ?? []);
                    event.target.value = "";
                    if (files.length) void upload(files);
                  }} />
              </label>
              <button type="button" className="admin-button" disabled={!folderValid || libraryState.loading} onClick={() => void browse()}>
                {libraryState.loading ? "Loading folder…" : "Browse folder"}
              </button>
              {!folderValid && <small>Set the Cloudinary folder first.</small>}
            </div>}

            {uploads.length > 0 && <ul className="admin-uploads">
              {uploads.map((item) => (
                <li key={item.key} className={item.error ? "has-error" : undefined}>
                  <span>{item.name}</span>
                  {item.error
                    ? <><span role="alert">{item.error}</span>
                      <button type="button" className="admin-button" onClick={() => setUploads((current) => current.filter(({ key }) => key !== item.key))}>Dismiss</button></>
                    : <progress max={100} value={item.progress} aria-label={`Uploading ${item.name}`} />}
                </li>
              ))}
            </ul>}

            {libraryState.error && <FormMessage result={{ error: libraryState.error }} />}
            {library && <div className="admin-library">
              <div className="admin-row">
                <strong>{library.folder}</strong>
                <span>{library.assets.length} files · {notAdded.length} not in this project</span>
                {notAdded.length > 0 && <button type="button" className="admin-button" onClick={() => addItems(notAdded)}>＋ Add all {notAdded.length}</button>}
                <button type="button" className="admin-button" onClick={() => setLibrary(null)}>Close</button>
              </div>
              {!library.assets.length && <p>This folder is empty. Upload files to add them.</p>}
              <ul className="admin-library-grid">
                {library.assets.map((asset) => {
                  const added = items.some(({ src }) => sameAsset(src, asset));
                  return (
                    <li key={`${asset.kind}:${asset.id}`}>
                      <button type="button" disabled={added} onClick={() => addItems([asset])}
                        aria-label={added ? `${asset.name} is in the gallery` : `Add ${asset.name}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={stillUrl(asset, 320)} alt="" loading="lazy" />
                        {asset.kind === "video" && <span className="admin-kind">VIDEO</span>}
                        <span className="admin-library-name">{added ? "✓ Added" : asset.name}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>}

            <input type="hidden" name="media" value={media} />
            <input type="hidden" name="coverIndex" value={coverIndex} />
            {!items.length && <p className="admin-empty">No images yet. Upload files or browse the project folder.</p>}
            {items.map((item, index) => (
              <fieldset key={item.key} className="admin-photo">
                <legend>{item.src.kind === "video" ? "Video" : "View"} {index + 1}</legend>
                <div className="admin-photo-top">
                  <div className="admin-photo-preview">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={stillUrl(item.src, 320)} alt="" loading="lazy" />
                    {item.src.kind === "video" && <span className="admin-kind">VIDEO</span>}
                  </div>
                  <div className="admin-photo-tools">
                    {item.src.kind === "image"
                      ? <label className="studio-check"><input type="radio" name="coverChoice" checked={coverKey === item.key} onChange={() => setCover(item.key)} /> Cover image</label>
                      : <small>Shown in the walkthrough section</small>}
                    <div className="admin-row">
                      <button type="button" className="admin-button" aria-label={`Move item ${index + 1} up`} onClick={() => moveItem(index, -1)} disabled={index === 0}>↑</button>
                      <button type="button" className="admin-button" aria-label={`Move item ${index + 1} down`} onClick={() => moveItem(index, 1)} disabled={index === items.length - 1}>↓</button>
                      <button type="button" className="admin-button" onClick={() => removeItem(item.key)}>Remove</button>
                    </div>
                    <small className="admin-asset-id">{item.src.id} · {item.src.width}×{item.src.height}</small>
                  </div>
                </div>
                <div className="studio-fields">
                  <label className="studio-field">Caption<input maxLength={220} value={item.caption} required
                    onChange={(event) => patchItem(item.key, { caption: event.target.value })} /></label>
                  <label className="studio-field">Group (optional)<input maxLength={90} value={item.room} placeholder="Living room"
                    onChange={(event) => patchItem(item.key, { room: event.target.value })} /></label>
                </div>
              </fieldset>
            ))}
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
            {SERVICES.map(({ slug: service, title }) => (
              <label className="studio-check" key={service}>
                <input type="checkbox" name="services" value={service} defaultChecked={assignedServices.includes(service)} />
                {title}
              </label>
            ))}
          </fieldset>
          <FormMessage result={result} />
          {coverIndex < 0 && items.length > 0 && <p className="form-message form-message--error">Choose a cover image.</p>}
          <button className="btn-pill" disabled={pending || busy || !items.length || coverIndex < 0}>
            {busy ? "Uploading…" : pending ? "Saving…" : "Save project"}
          </button>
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
      <p>This removes the project page from the portfolio. Its images and videos stay in Cloudinary.</p>
      <FormMessage result={result} />
      <button className="admin-button admin-button--delete" disabled={pending}>{pending ? "Deleting…" : "Delete project"}</button>
    </form>
  );
}
