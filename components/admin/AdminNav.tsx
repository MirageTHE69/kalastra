"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AdminNav() {
  const path = usePathname();
  return (
    <nav className="admin-nav" aria-label="Admin">
      {[["Works", "/admin/works"], ["Leads", "/admin/leads"]].map(([label, href]) => (
        <Link key={href} href={href} aria-current={path.startsWith(href) ? "location" : undefined}>{label}</Link>
      ))}
    </nav>
  );
}
