import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { readStudio } from "@/lib/studio-store";
import { LEAD_STATUSES } from "@/lib/studio-types";

const day = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });

export default async function AdminLeads({ searchParams }: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  await requireAdmin();
  const [{ leads }, filters] = await Promise.all([readStudio(), searchParams]);
  const query = typeof filters.q === "string" ? filters.q.trim().slice(0, 100) : "";
  const status = LEAD_STATUSES.find((value) => value === filters.status) ?? "";
  const filtered = leads.filter((lead) =>
    (!status || lead.status === status) &&
    (!query || [lead.name, lead.email, lead.phone, lead.brief].some((value) => value.toLowerCase().includes(query.toLowerCase()))));
  const pageSize = 20;
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(pages, Math.max(1, Number.parseInt(filters.page ?? "", 10) || 1));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);
  const pageLink = (next: number) => `/admin/leads?${new URLSearchParams({ q: query, status, page: String(next) })}`;

  return (
    <>
      <div className="admin-heading">
        <div><h1>Leads</h1><p>{leads.filter((lead) => lead.status === "New").length} new · {leads.length} total</p></div>
      </div>
      <form className="admin-filters" action="/admin/leads">
        <label className="studio-field">Search enquiries<input type="search" name="q" defaultValue={query} placeholder="Name, email or project" maxLength={100} /></label>
        <label className="studio-field">Status
          <select name="status" defaultValue={status}>
            <option value="">All statuses</option>
            {LEAD_STATUSES.map((value) => <option key={value}>{value}</option>)}
          </select>
        </label>
        <button className="admin-button">Filter</button>
        {(query || status) && <Link className="admin-button" href="/admin/leads">Clear</Link>}
      </form>
      {!visible.length && <p className="admin-empty">{leads.length ? "No enquiries match these filters." : "Enquiries submitted through the website will appear here."}</p>}
      <ul className="admin-leads">
        {visible.map((lead) => (
          <li key={lead.id} className="admin-lead-item">
            <Link href={`/admin/leads/${lead.id}`}>
              <div className="admin-lead-head">
                <span className="admin-lead-name">{lead.name}</span>
                <span className={`admin-badge${lead.status === "New" ? " admin-badge--live" : ""}`}>{lead.status}</span>
              </div>
              <p>{lead.brief}</p>
              <div className="admin-lead-meta"><span>{lead.email}</span><time dateTime={lead.createdAt}>{day.format(new Date(lead.createdAt))}</time></div>
            </Link>
          </li>
        ))}
      </ul>
      {pages > 1 && (
        <nav aria-label="Lead pages" className="admin-row admin-pagination">
          {page > 1 && <Link className="admin-button" href={pageLink(page - 1)}>← Previous</Link>}
          <span>Page {page} of {pages}</span>
          {page < pages && <Link className="admin-button" href={pageLink(page + 1)}>Next →</Link>}
        </nav>
      )}
    </>
  );
}
