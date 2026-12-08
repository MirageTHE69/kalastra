import ProjectEditor from "@/components/admin/ProjectEditor";
import { requireAdmin } from "@/lib/admin-auth";

export default async function NewProject() {
  await requireAdmin();
  return <ProjectEditor uploadsEnabled={!!process.env.IMAGEKIT_PRIVATE_KEY?.trim()} />;
}
