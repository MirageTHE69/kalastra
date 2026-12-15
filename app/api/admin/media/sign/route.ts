import { isAdmin } from "@/lib/admin-auth";
import { CloudinaryError, signUpload } from "@/lib/cloudinary";
import { isMediaFolder } from "@/lib/media";

export const runtime = "nodejs";

const fail = (error: string, status: number) => Response.json({ error }, { status });

/** Returns a short-lived signature so the browser can upload straight to one Cloudinary folder. */
export async function POST(request: Request) {
  if (!(await isAdmin())) return fail("Sign in to upload media.", 401);
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || (origin !== `https://${host}` && origin !== `http://${host}`)) {
    return fail("The upload must come from this admin panel.", 403);
  }

  let folder: unknown;
  try {
    ({ folder } = await request.json());
  } catch {
    return fail("Send the destination folder.", 400);
  }
  if (typeof folder !== "string" || !isMediaFolder(folder.trim())) {
    return fail("Set a Cloudinary folder for this project before uploading, e.g. CLIENT/PROJECT NAME.", 400);
  }

  try {
    return Response.json(signUpload(folder.trim()));
  } catch (error) {
    if (error instanceof CloudinaryError) return fail(error.message, 503);
    throw error;
  }
}
