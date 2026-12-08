"use client";

import { useActionState } from "react";
import { signIn } from "@/lib/admin-actions";
import { FormMessage } from "./StudioForm";

export default function LoginForm() {
  const [result, action, pending] = useActionState(signIn, {});
  return (
    <form className="studio-form" action={action}>
      <label className="studio-field">Email<input name="email" type="email" autoComplete="username" required maxLength={254} /></label>
      <label className="studio-field">Password<input name="password" type="password" autoComplete="current-password" required maxLength={1024} /></label>
      <FormMessage result={result} />
      <button className="btn-pill" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
