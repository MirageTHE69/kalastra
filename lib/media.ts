/**
 * Cloudinary media shared by the site and the admin panel. Contains no secrets:
 * the API key and secret are only read on the server (see lib/cloudinary.ts).
 */

export const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || "weplzhkw";
const DELIVERY = `https://res.cloudinary.com/${CLOUD_NAME}`;

export type MediaKind = "image" | "video";

/** An image or video stored in Cloudinary, referenced by its public ID. */
export type MediaAsset = {
  kind: MediaKind;
  id: string;
  width: number;
  height: number;
};

const path = (id: string) => id.split("/").map(encodeURIComponent).join("/");

/** A resized, auto-format still: the image itself, or a frame from a video. */
export function stillUrl(asset: MediaAsset, width: number) {
  return asset.kind === "video"
    ? `${DELIVERY}/video/upload/so_2,c_limit,w_${width},q_auto,f_jpg/${path(asset.id)}`
    : `${DELIVERY}/image/upload/c_limit,w_${width},q_auto,f_auto/${path(asset.id)}`;
}

/** An H.264 MP4 that plays in every browser, capped at 1920px on its long side. */
export function videoUrl(asset: MediaAsset) {
  const limit = asset.width >= asset.height ? "w_1920" : "h_1920";
  return `${DELIVERY}/video/upload/vc_h264,f_mp4,q_auto,c_limit,${limit}/${path(asset.id)}`;
}

export const STILL_WIDTHS = [480, 800, 1200, 1600, 2400];

const ID_PATTERN = /^[\w\-()][\w\-(). /]{0,254}$/;
const FOLDER_PATTERN = /^[^"\\/][^"\\]{0,199}$/;

export function isMediaAsset(value: unknown): value is MediaAsset {
  if (!value || typeof value !== "object") return false;
  const asset = value as Record<string, unknown>;
  const size = (n: unknown) => Number.isInteger(n) && (n as number) > 0 && (n as number) <= 40_000;
  return (asset.kind === "image" || asset.kind === "video")
    && typeof asset.id === "string" && ID_PATTERN.test(asset.id) && !asset.id.includes("..") && !asset.id.endsWith("/")
    && size(asset.width) && size(asset.height);
}

/** A Cloudinary folder path such as "MANDAR ARCHITECTS/OPAL RESIDENCE". */
export function isMediaFolder(value: string) {
  return FOLDER_PATTERN.test(value) && !value.endsWith("/") && !value.includes("//")
    && value.split("/").every((part) => part.trim() === part && part.length > 0);
}

/** "OPAL RESIDENCE" → "Opal Residence". */
export function titleCase(text: string) {
  return text.toLowerCase().replace(/(^|[\s\-(])(\p{L})/gu, (_, gap: string, letter: string) => gap + letter.toUpperCase());
}

/** A readable caption from a file name, or "" when the name is only a camera/scene number. */
export function captionFromName(name: string) {
  const words = name.replace(/\.[a-z0-9]+$/i, "").replace(/[_\-]+/g, " ").replace(/\s+/g, " ").trim();
  if (!words || /^(img|image|scene|dsc|render|untitled)?\s*\d*(\s\d+)*$/i.test(words)) return "";
  return words.charAt(0).toUpperCase() + words.slice(1).toLowerCase();
}
