import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { SEED_FEATURED, SEED_PROJECTS } from "./seed-projects";
import type { Lead, ManagedProject } from "./studio-types";

type Studio = {
  version: 2;
  projects: ManagedProject[];
  leads: Lead[];
};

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

export async function readStudio(): Promise<Studio> {
  try {
    const data = JSON.parse(await readFile(storePath(), "utf8")) as Studio | { version: 1; leads: Lead[] };
    if (!Array.isArray(data.leads)) throw new Error("Unsupported studio data format.");
    // Version 1 used local and ImageKit images. Its projects are replaced by the
    // Cloudinary portfolio; enquiries are kept.
    if (data.version === 1) return initialStudio(data.leads);
    if (data.version !== 2 || !Array.isArray(data.projects)) throw new Error("Unsupported studio data format.");
    return data;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return initialStudio();
    throw error;
  }
}

export function updateStudio<T>(update: (data: Studio) => T): Promise<T> {
  const task = (studioGlobals.kalastraWriteQueue ?? Promise.resolve()).then(async () => {
    const file = storePath();
    const data = await readStudio();
    const result = update(data);
    await mkdir(path.dirname(file), { recursive: true, mode: 0o700 });
    const temp = `${file}.${randomUUID()}.tmp`;
    try {
      await writeFile(temp, JSON.stringify(data, null, 2), { flag: "wx", mode: 0o600, flush: true });
      await rename(temp, file);
    } finally {
      await rm(temp, { force: true }).catch(() => undefined);
    }
    return result;
  });

  studioGlobals.kalastraWriteQueue = task.then(() => undefined, () => undefined);
  return task;
}

export async function publicProjects(featured = false) {
  const { projects } = await readStudio();
  return projects
    .filter((entry) => entry.published && (!featured || entry.featured))
    .map((entry) => entry.project);
}

export class StudioInputError extends Error {}
