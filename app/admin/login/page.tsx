import Link from "next/link";
import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/LoginForm";
import { adminSetupIssues, isAdmin } from "@/lib/admin-auth";

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin/works");
  const issues = adminSetupIssues();

  return (
    <main className="admin-login">
      <div className="admin-login-card">
        <Link href="/" className="admin-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/logo-sage.png" alt="Kalastra Studio" />
        </Link>
        <h1>Studio sign-in</h1>
        {issues.length ? (
          <div className="form-message" role="status">
            <p>Admin sign-in needs these server settings fixed.</p>
            <ul>
              {issues.map((issue) => <li key={issue}>{issue}</li>)}
            </ul>
            <p>On Vercel, update the Production environment variables and redeploy.</p>
          </div>
        ) : <LoginForm />}
        <Link href="/">← Back to the site</Link>
      </div>
    </main>
  );
}
