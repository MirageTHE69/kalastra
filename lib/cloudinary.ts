import { createHash } from "node:crypto";
import { CLOUD_NAME, isMediaAsset, type MediaAsset } from "./media";

/** Server-only access to the Cloudinary Admin and Upload APIs. */

export type CloudAsset = MediaAsset & { name: string; folder: string };

function credentials() {
  const key = process.env.CLOUDINARY_API_KEY?.trim();
  const secret = process.env.CLOUDINARY_API_SECRET?.trim();
  return key && secret ? { key, secret } : null;
}

export function cloudinaryConfigured() {
  return credentials() !== null;
}

export class CloudinaryError extends Error {}

async function adminApi<T>(endpoint: string, init?: RequestInit): Promise<T> {
  const auth = credentials();
  if (!auth) throw new CloudinaryError("Cloudinary is not configured on the server.");
  const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/${endpoint}`, {
    ...init,
    headers: {
      Authorization: `Basic ${Buffer.from(`${auth.key}:${auth.secret}`).toString("base64")}`,
      "Content-Type": "application/json",
      ...init?.headers,
    },
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) {
    console.error("Cloudinary API error", endpoint.split("?")[0], response.status);
    throw new CloudinaryError(response.status === 401
      ? "Cloudinary rejected the API key or secret."
      : "Cloudinary could not be reached. Please try again.");
  }
  return response.json() as Promise<T>;
}

type FolderList = { folders: { name: string; path: string }[] };
const encodePath = (folder: string) => folder.split("/").map(encodeURIComponent).join("/");

/** Every project folder, i.e. "CLIENT/PROJECT" (two levels deep), sorted by name. */
export async function listProjectFolders() {
  const { folders: clients } = await adminApi<FolderList>("folders?max_results=500");
  const nested = await Promise.all(clients.map(async (client) => {
    const { folders } = await adminApi<FolderList>(`folders/${encodePath(client.path)}?max_results=500`);
    return folders.map((folder) => folder.path);
  }));
  return nested.flat().sort((a, b) => a.localeCompare(b));
}

type SearchResult = {
  resources: {
    public_id: string; resource_type: string; width?: number; height?: number;
    display_name?: string; asset_folder?: string; created_at: string;
  }[];
  next_cursor?: string;
};

const natural = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

/** All images and videos in one folder, in natural file-name order. */
export async function listFolderAssets(folder: string): Promise<CloudAsset[]> {
  const assets: CloudAsset[] = [];
  let cursor: string | undefined;
  do {
    const page = await adminApi<SearchResult>("resources/search", {
      method: "POST",
      body: JSON.stringify({
        expression: `asset_folder="${folder}" AND (resource_type:image OR resource_type:video)`,
        max_results: 500,
        fields: ["public_id", "resource_type", "width", "height", "display_name", "asset_folder", "created_at"],
        ...(cursor ? { next_cursor: cursor } : {}),
      }),
    });
    for (const item of page.resources) {
      const asset = { kind: item.resource_type, id: item.public_id, width: item.width, height: item.height };
      if (isMediaAsset(asset)) {
        assets.push({ ...asset, name: item.display_name || item.public_id, folder: item.asset_folder ?? folder });
      }
    }
    cursor = page.next_cursor;
  } while (cursor && assets.length < 2000);
  return assets.sort((a, b) => natural.compare(a.name, b.name));
}

/** Signs browser-side uploads into one folder, so files never pass through this server. */
export function signUpload(folder: string) {
  const auth = credentials();
  if (!auth) throw new CloudinaryError("Cloudinary is not configured on the server.");
  const params: Record<string, string> = {
    asset_folder: folder,
    timestamp: String(Math.floor(Date.now() / 1000)),
    unique_filename: "true",
    use_filename: "true",
    use_filename_as_display_name: "true",
  };
  const payload = Object.keys(params).sort().map((key) => `${key}=${params[key]}`).join("&");
  const signature = createHash("sha1").update(payload + auth.secret).digest("hex");
  return {
    url: `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`,
    fields: { ...params, api_key: auth.key, signature },
  };
}


/* ---- Private raw files (the studio's project and lead data on hosts without a disk) ---- */

function signed(params: Record<string, string>) {
  const auth = credentials();
  if (!auth) throw new CloudinaryError("Cloudinary is not configured on the server.");
  const payload = Object.keys(params).sort().map((key) => `${key}=${params[key]}`).join("&");
  return { ...params, api_key: auth.key, signature: createHash("sha1").update(payload + auth.secret).digest("hex") };
}

const now = () => String(Math.floor(Date.now() / 1000));

/** Reads a private raw file, or returns null when it does not exist yet. */
export async function readPrivateFile(publicId: string): Promise<string | null> {
  const query = new URLSearchParams(signed({ public_id: publicId, timestamp: now(), type: "private" }));
  const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/raw/download?${query}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (response.status === 404) return null;
  if (!response.ok) {
    console.error("Cloudinary private read failed", response.status);
    throw new CloudinaryError("Saved studio data could not be loaded from Cloudinary.");
  }
  return response.text();
}

/** Replaces a private raw file. It cannot be opened without a signed request. */
export async function writePrivateFile(publicId: string, contents: string) {
  const body = new FormData();
  const fields = signed({ invalidate: "true", overwrite: "true", public_id: publicId, timestamp: now(), type: "private" });
  for (const [key, value] of Object.entries(fields)) body.append(key, value);
  body.append("file", new Blob([contents], { type: "application/json" }), publicId);
  const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/raw/upload`, {
    method: "POST",
    body,
    cache: "no-store",
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) {
    console.error("Cloudinary private write failed", response.status);
    throw new CloudinaryError("The change could not be saved to Cloudinary.");
  }
}
