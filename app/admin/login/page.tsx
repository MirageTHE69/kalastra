import Link from "next/link";
import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/LoginForm";
import { adminConfigured, isAdmin } from "@/lib/admin-auth";

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin/works");

  return (
    <main className="admin-login">
      <div className="admin-login-card">
        <Link href="/" className="admin-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/logo-sage.png" alt="Kalastra Studio" />
        </Link>
        <h1>Studio sign-in</h1>
        {adminConfigured()
          ? <LoginForm />
          : <p className="form-message" role="status">Set the admin email, password and session secret on the server to enable sign-in.</p>}
        <Link href="/">← Back to the site</Link>
      </div>
    </main>
  );
}
