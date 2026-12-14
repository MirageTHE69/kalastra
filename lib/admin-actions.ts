"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { adminConfigured, endAdminSession, requireAdmin, startAdminSession } from "@/lib/admin-auth";
import { PROJECTS, type ProjectImageSource, type ProjectPhoto } from "@/lib/content";
import { isImageKitUrl } from "@/lib/project-media";
import { SERVICES } from "@/lib/services";
import { StudioInputError, updateStudio } from "@/lib/studio-store";
import { LEAD_STATUSES, type FormResult, type LeadStatus } from "@/lib/studio-types";

let loginAttempts = { until: 0, failures: 0 };

export async function signIn(_previous: FormResult, form: FormData): Promise<FormResult> {
  if (!adminConfigured()) return { error: "Admin access needs to be configured on the server." };
  if (Date.now() >= loginAttempts.until) loginAttempts = { until: Date.now() + 60_000, failures: 0 };
  if (loginAttempts.failures >= 12) return { error: "Too many sign-in attempts. Try again in one minute." };

  const email = String(form.get("email") ?? "").trim().slice(0, 254);
  const password = String(form.get("password") ?? "").slice(0, 1024);
  loginAttempts.failures++;
  if (!(await startAdminSession(email, password))) return { error: "The email or password is incorrect." };

  loginAttempts.failures = 0;
  redirect("/admin/works");
}

export async function signOut() {
  await endAdminSession();
  redirect("/admin/login");
}

function field(value: FormDataEntryValue | null | undefined, label: string, max: number, required = false) {
  const text = typeof value === "string" ? value.trim() : "";
  if (required && !text) throw new StudioInputError(`Enter ${label}.`);
  if (text.length > max) throw new StudioInputError(`${label} must be ${max} characters or fewer.`);
  return text;
}

const localImages = new Map<string, ProjectImageSource>();
for (const project of PROJECTS) {
  for (const { src } of project.gallery) {
    if (typeof src !== "string") localImages.set(src.src, src);
  }
}

function getPhotos(form: FormData): ProjectPhoto[] {
  const urls = form.getAll("photoUrl");
  const captions = form.getAll("photoCaption");
  const rooms = form.getAll("photoRoom");
  if (!urls.length || urls.length > 40) throw new StudioInputError("Add between 1 and 40 gallery images.");

  return urls.map((url, index) => {
    const value = field(url, `an image for gallery view ${index + 1}`, 1200, true);
    const src = localImages.get(value) ?? (isImageKitUrl(value) ? value : null);
    if (!src) throw new StudioInputError(`Gallery view ${index + 1} needs an image from the Kalastra ImageKit account.`);
    return {
      src,
      caption: field(captions[index], `a caption for gallery view ${index + 1}`, 220, true),
      room: field(rooms[index], "Gallery group", 90) || undefined,
    };
  });
}

function refreshPortfolio() {
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/works");
  revalidatePath("/services/[slug]", "page");
  revalidatePath("/work/[slug]", "page");
  revalidatePath("/admin/works");
}

function storageError(error: unknown): FormResult {
  if (error instanceof StudioInputError) return { error: error.message };
  console.error("Kalastra admin storage error", error);
  return { error: "The change could not be saved. Please try again." };
}

export async function saveProject(slug: string | null, revision: number, _previous: FormResult, form: FormData): Promise<FormResult> {
  await requireAdmin();
  try {
    const name = field(form.get("name"), "the project title", 95, true);
    const category = field(form.get("category"), "the visualisation type", 85, true);
    const tag = field(form.get("tag"), "the card label", 55, true);
    const selectedServices = new Set(form.getAll("services"));
    const services = SERVICES.map(({ slug }) => slug).filter((slug) => selectedServices.has(slug));
    if (selectedServices.size !== services.length) throw new StudioInputError("Choose services from the list.");
    const lede = field(form.get("lede"), "the short description", 300, true);
    const intro = field(form.get("intro"), "the project overview", 1700, true);
    const body = field(form.get("body"), "Project story", 6500).split(/\r?\n\s*\r?\n/).filter(Boolean);
    const gallery = getPhotos(form);
    const coverIndex = Number(form.get("coverIndex") ?? -1);
    if (!Number.isInteger(coverIndex) || !gallery[coverIndex]) throw new StudioInputError("Choose a cover image.");

    const labels = form.getAll("factLabel");
    const values = form.getAll("factValue");
    if (labels.length > 8) throw new StudioInputError("Add up to eight project facts.");
    const facts = labels.flatMap((label, index) => {
      const key = field(label, "Fact label", 40);
      const value = field(values[index], "Fact value", 110);
      if (!!key !== !!value) throw new StudioInputError("Complete both fields for each project fact.");
      return key && value ? [{ label: key, value }] : [];
    });

    const requestedSlug = slug ?? field(form.get("slug"), "a project URL", 85, true).toLowerCase();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(requestedSlug)) {
      throw new StudioInputError("Use only letters, numbers and single hyphens in the project URL.");
    }

    if (requestedSlug === "new") throw new StudioInputError("Choose a different project URL.");

    await updateStudio((data) => {
      const index = data.projects.findIndex((entry) => entry.project.slug === requestedSlug);
      const existing = data.projects[index];
      if (slug && (!existing || existing.revision !== revision)) {
        throw new StudioInputError("This project changed in another session. Reopen it before saving.");
      }
      if (!slug && existing) throw new StudioInputError("This project URL is already in use.");

      const entry = {
        project: {
          slug: requestedSlug, name, category, tag, lede, intro, body, facts, gallery,
          services: form.has("assignServices") ? services : existing?.project.services,
          cover: gallery[coverIndex].src,
          meta: `${gallery.length} ${gallery.length === 1 ? "VIEW" : "VIEWS"}`,
          ar: existing?.project.ar ?? "16/11" as const,
          mt: existing?.project.mt ?? 0,
        },
        published: form.get("published") === "on",
        featured: form.get("featured") === "on",
        revision: (existing?.revision ?? 0) + 1,
      };
      if (existing) data.projects[index] = entry;
      else data.projects.unshift(entry);
    });
  } catch (error) {
    return storageError(error);
  }

  refreshPortfolio();
  redirect("/admin/works?result=saved");
}

export async function deleteProject(slug: string, revision: number, _previous: FormResult, _form: FormData): Promise<FormResult> {
  await requireAdmin();
  try {
    await updateStudio((data) => {
      const index = data.projects.findIndex((entry) => entry.project.slug === slug && entry.revision === revision);
      if (index < 0) throw new StudioInputError("This project changed in another session. Reopen it before deleting.");
      data.projects.splice(index, 1);
    });
  } catch (error) {
    return storageError(error);
  }

  refreshPortfolio();
  redirect("/admin/works?result=deleted");
}

export async function saveLead(id: string, revision: number, _previous: FormResult, form: FormData): Promise<FormResult> {
  await requireAdmin();
  try {
    const status = field(form.get("status"), "status", 20) as LeadStatus;
    if (!LEAD_STATUSES.includes(status)) throw new StudioInputError("Choose a lead status.");
    const notes = field(form.get("notes"), "Internal notes", 2500);

    await updateStudio((data) => {
      const lead = data.leads.find((entry) => entry.id === id);
      if (!lead || lead.revision !== revision) throw new StudioInputError("This lead changed in another session. Reopen it before saving.");
      lead.status = status;
      lead.notes = notes;
      lead.revision++;
    });
  } catch (error) {
    return storageError(error);
  }
  revalidatePath("/admin/leads");
  redirect(`/admin/leads/${id}?result=saved`);
}
