import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";

export default async function AdminHome() {
  redirect(await isAdmin() ? "/admin/works" : "/admin/login");
}
