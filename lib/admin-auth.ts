import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const SESSION = "kalastra_admin";
const SESSION_AGE = 60 * 60 * 8;

function config() {
  const email = process.env.KALASTRA_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.KALASTRA_ADMIN_PASSWORD;
  const secret = process.env.KALASTRA_SESSION_SECRET;
  if (!email || !password || password.length < 16 || !secret || secret.length < 32) return null;
  return { email, password, secret };
}

export function adminConfigured() {
  return config() !== null;
}

function equal(left: string, right: string) {
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(left), digest(right));
}

function signature(expiry: string, credentials: NonNullable<ReturnType<typeof config>>) {
  return createHmac("sha256", credentials.secret)
    .update(JSON.stringify([expiry, credentials.email, credentials.password]))
    .digest("base64url");
}

export async function isAdmin() {
  const credentials = config();
  const token = (await cookies()).get(SESSION)?.value;
  if (!credentials || !token) return false;

  const [expiry, sig, extra] = token.split(".");
  return !extra && /^\d{10,13}$/.test(expiry) && !!sig
    && Number(expiry) > Date.now() && equal(sig, signature(expiry, credentials));
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

export async function startAdminSession(email: string, password: string) {
  const credentials = config();
  if (!credentials) return false;
  const validPassword = equal(password, credentials.password);
  if (!equal(email.toLowerCase(), credentials.email) || !validPassword) return false;

  const expiry = String(Date.now() + SESSION_AGE * 1000);
  (await cookies()).set(SESSION, `${expiry}.${signature(expiry, credentials)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_AGE,
  });
  return true;
}

export async function endAdminSession() {
  (await cookies()).delete(SESSION);
}
