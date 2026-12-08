import Link from "next/link";
import { notFound } from "next/navigation";
import LeadEditor from "@/components/admin/LeadEditor";
import { requireAdmin } from "@/lib/admin-auth";
import { readStudio } from "@/lib/studio-store";

const clock = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

export default async function LeadDetail({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ result?: string }>;
}) {
  await requireAdmin();
  const [{ id }, { result }, { leads }] = await Promise.all([params, searchParams, readStudio()]);
  const lead = leads.find((entry) => entry.id === id);
  if (!lead) notFound();

  return (
    <>
      <Link className="admin-back" href="/admin/leads">← Leads</Link>
      <div className="admin-heading">
        <div><h1>{lead.name}</h1><p>Received {clock.format(new Date(lead.createdAt))} IST</p></div>
      </div>
      {result === "saved" && <p className="form-message" role="status">Lead updated.</p>}
      <div className="admin-lead-detail">
        <section className="admin-section">
          <h2>Enquiry</h2>
          <dl className="admin-contact">
            <div><dt>Email</dt><dd><a href={`mailto:${encodeURIComponent(lead.email)}`}>{lead.email}</a></dd></div>
            {lead.phone && <div><dt>Phone</dt><dd><a href={`tel:${lead.phone.replace(/[^+\d]/g, "")}`}>{lead.phone}</a></dd></div>}
            <div><dt>Submitted from</dt><dd>{lead.source}</dd></div>
          </dl>
          <h3>Project brief</h3>
          <p className="admin-brief">{lead.brief}</p>
        </section>
        <LeadEditor key={lead.revision} id={lead.id} revision={lead.revision} status={lead.status} notes={lead.notes} />
      </div>
    </>
  );
}
