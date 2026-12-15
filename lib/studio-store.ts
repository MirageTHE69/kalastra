import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { revalidateTag, unstable_cache } from "next/cache";
import { cloudinaryConfigured, readPrivateFile, writePrivateFile } from "./cloudinary";
import { SEED_FEATURED, SEED_PROJECTS } from "./seed-projects";
import type { Lead, ManagedProject } from "./studio-types";

type Studio = {
  version: 2;
  projects: ManagedProject[];
  leads: Lead[];
};

/*
 * Projects and enquiries are kept in one JSON document:
 * - "file" (default locally): .data/studio.json, or KALASTRA_DATA_DIR on a persistent disk.
 * - "cloudinary" (default on Vercel, which has no writable disk): a private raw file in the
 *   Cloudinary account, readable only with the API secret.
 * Set KALASTRA_STORAGE=file or KALASTRA_STORAGE=cloudinary to choose explicitly.
 */
const CLOUD_FILE = "kalastra-studio-data.json";
const STUDIO_TAG = "studio";

function backend(): "file" | "cloudinary" {
  const choice = process.env.KALASTRA_STORAGE?.trim().toLowerCase();
  if (choice === "file" || choice === "cloudinary") return choice;
  return process.env.VERCEL ? "cloudinary" : "file";
}

const studioGlobals = globalThis as typeof globalThis & { kalastraWriteQueue?: Promise<void> };
const storePath = () => path.join(process.env.KALASTRA_DATA_DIR || path.resolve(".data"), "studio.json");

function initialStudio(leads: Lead[] = []): Studio {
  return {
    version: 2,
    projects: SEED_PROJECTS.map((project) => ({
      project,
      published: true,
      featured: SEED_FEATURED.has(project.slug),
      revision: 0,
    })),
    leads,
  };
}

async function readRaw(): Promise<string | null> {
  if (backend() === "cloudinary") {
    if (!cloudinaryConfigured()) throw new Error("Set CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET to store studio data.");
    return readPrivateFile(CLOUD_FILE);
  }
  try {
    return await readFile(storePath(), "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

async function writeRaw(contents: string) {
  if (backend() === "cloudinary") return writePrivateFile(CLOUD_FILE, contents);

  const file = storePath();
  await mkdir(path.dirname(file), { recursive: true, mode: 0o700 });
  const temp = `${file}.${randomUUID()}.tmp`;
  try {
    await writeFile(temp, contents, { flag: "wx", mode: 0o600, flush: true });
    await rename(temp, file);
  } finally {
    await rm(temp, { force: true }).catch(() => undefined);
  }
}

/** The current data, read fresh. Use for the admin panel and for changes. */
export async function readStudio(): Promise<Studio> {
  const raw = await readRaw();
  if (raw === null) return initialStudio();

  const data = JSON.parse(raw) as Studio | { version: 1; leads: Lead[] };
  if (!Array.isArray(data.leads)) throw new Error("Unsupported studio data format.");
  // Version 1 used local and ImageKit images. Its projects are replaced by the
  // Cloudinary portfolio; enquiries are kept.
  if (data.version === 1) return initialStudio(data.leads);
  if (data.version !== 2 || !Array.isArray(data.projects)) throw new Error("Unsupported studio data format.");
  return data;
}

export function updateStudio<T>(update: (data: Studio) => T): Promise<T> {
  const task = (studioGlobals.kalastraWriteQueue ?? Promise.resolve()).then(async () => {
    const data = await readStudio();
    const result = update(data);
    await writeRaw(JSON.stringify(data, null, 2));
    revalidateTag(STUDIO_TAG);
    return result;
  });

  studioGlobals.kalastraWriteQueue = task.then(() => undefined, () => undefined);
  return task;
}

/** Published projects for the public site, cached until the next change in the admin panel. */
const cachedProjects = unstable_cache(
  async () => (await readStudio()).projects.filter((entry) => entry.published),
  ["studio-public-projects"],
  { tags: [STUDIO_TAG], revalidate: 3600 },
);

export async function publicProjects(featured = false) {
  return (await cachedProjects())
    .filter((entry) => !featured || entry.featured)
    .map((entry) => entry.project);
}

export class StudioInputError extends Error {}
