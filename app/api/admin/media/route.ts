import { isAdmin } from "@/lib/admin-auth";
import { CloudinaryError, listFolderAssets, listProjectFolders } from "@/lib/cloudinary";
import { isMediaFolder } from "@/lib/media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const fail = (error: string, status: number) => Response.json({ error }, { status });

/** GET → { folders }; GET ?folder=CLIENT/PROJECT → { assets } */
export async function GET(request: Request) {
  if (!(await isAdmin())) return fail("Sign in to browse the media library.", 401);
  const folder = new URL(request.url).searchParams.get("folder");

  try {
    if (folder === null) return Response.json({ folders: await listProjectFolders() });
    if (!isMediaFolder(folder)) return fail("Choose a valid Cloudinary folder.", 400);
    return Response.json({ assets: await listFolderAssets(folder) });
  } catch (error) {
    if (error instanceof CloudinaryError) return fail(error.message, 502);
    console.error("Kalastra media listing failed", error instanceof Error ? error.name : "unknown");
    return fail("The media library could not be loaded. Please try again.", 502);
  }
}
