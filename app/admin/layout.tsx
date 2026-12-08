import type { Metadata } from "next";
import "@/app/admin/studio.css";

export const metadata: Metadata = {
  title: "Studio Admin — Kalastra",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="admin">{children}</div>;
}
