import { isAdmin } from "@/lib/admin-auth";
import { IMAGEKIT_UPLOAD_FOLDER, IMAGE_UPLOAD_LIMIT, isImageKitUrl } from "@/lib/project-media";

export const runtime = "nodejs";

const fail = (error: string, status: number) => Response.json({ error }, { status });

function imageFormat(bytes: Buffer) {
  if (bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return ["png", "image/png"];
  if (bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255]))) return ["jpg", "image/jpeg"];
  if (bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return ["webp", "image/webp"];
  return null;
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return fail("Sign in to upload images.", 401);
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || (origin !== `https://${host}` && origin !== `http://${host}`)) {
    return fail("The upload must come from this admin panel.", 403);
  }

  const apiKey = process.env.IMAGEKIT_PRIVATE_KEY?.trim();
  if (!apiKey) return fail("ImageKit uploads need to be configured on the server.", 503);

  const length = Number(request.headers.get("content-length"));
  if (!Number.isSafeInteger(length) || length <= 0) return fail("Send an image with a known file size.", 411);
  if (length > IMAGE_UPLOAD_LIMIT + 64 * 1024) return fail("Choose an image up to 10 MB.", 413);

  try {
    const file = (await request.formData()).get("file");
    if (!file || typeof file === "string" || !file.size) return fail("Choose a JPEG, PNG or WebP image.", 400);
    if (file.size > IMAGE_UPLOAD_LIMIT) return fail("Choose an image up to 10 MB.", 413);

    const bytes = Buffer.from(await file.arrayBuffer());
    const format = imageFormat(bytes);
    if (!format) return fail("Choose a JPEG, PNG or WebP image.", 415);

    const [extension, type] = format;
    const stem = file.name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70);
    const fileName = `${stem || "render"}.${extension}`;
    const upload = new FormData();
    upload.append("file", new Blob([bytes], { type }), fileName);
    upload.append("fileName", fileName);
    upload.append("folder", IMAGEKIT_UPLOAD_FOLDER);
    upload.append("useUniqueFileName", "true");

    const response = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
      method: "POST",
      headers: { Authorization: `Basic ${Buffer.from(`${apiKey}:`).toString("base64")}` },
      body: upload,
      signal: AbortSignal.timeout(45_000),
    });
    if (!response.ok) {
      console.error("ImageKit upload failed", response.status, response.headers.get("x-ik-requestId"));
      return fail("ImageKit could not accept this image. Check the file or ImageKit configuration and try again.", 502);
    }

    const result = await response.json();
    if (typeof result.url !== "string" || !isImageKitUrl(result.url)) {
      return fail("The ImageKit key must belong to the existing Kalastra account.", 502);
    }
    return Response.json({ url: result.url });
  } catch (error) {
    console.error("Kalastra image upload failed", error instanceof Error ? error.name : "unknown");
    return fail("The image could not be uploaded. Please try again.", 502);
  }
}
