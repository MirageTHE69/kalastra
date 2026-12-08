const IMAGEKIT_ROOT = "https://ik.imagekit.io/dpb6ubieb";
export const IMAGEKIT_UPLOAD_FOLDER = "/kalastra/works";
export const IMAGE_UPLOAD_LIMIT = 10 * 1024 * 1024;

export function isImageKitUrl(value: string) {
  try {
    const url = new URL(value);
    return url.origin === "https://ik.imagekit.io" && url.pathname.startsWith("/dpb6ubieb/")
      && !url.username && !url.password && !url.hash;
  } catch {
    return false;
  }
}

export function canPreviewProjectImage(value: string) {
  return /^\/projects\/[a-z0-9-]+\/[a-z0-9-]+\.webp$/.test(value) || isImageKitUrl(value);
}

export { IMAGEKIT_ROOT };
