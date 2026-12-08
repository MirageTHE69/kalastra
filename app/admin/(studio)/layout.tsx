import Link from "next/link";
import AdminNav from "@/components/admin/AdminNav";
import { signOut } from "@/lib/admin-actions";
import { requireAdmin } from "@/lib/admin-auth";

export default async function StudioLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <>
      <header className="admin-header">
        <Link href="/admin/works" className="admin-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/logo-sage.png" alt="Kalastra Studio admin" />
        </Link>
        <AdminNav />
        <div className="admin-header-actions">
          <Link href="/works" className="admin-site-link">View site ↗</Link>
          <form action={signOut}><button type="submit" className="admin-button">Sign out</button></form>
        </div>
      </header>
      <main className="admin-main">{children}</main>
    </>
  );
}
