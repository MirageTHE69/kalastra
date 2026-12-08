"use client";

import { saveLead } from "@/lib/admin-actions";
import { LEAD_STATUSES, type Lead } from "@/lib/studio-types";
import { FormMessage, useStudioForm } from "./StudioForm";

export default function LeadEditor({ id, revision, status, notes }: Pick<Lead, "id" | "revision" | "status" | "notes">) {
  const { result, pending, onSubmit } = useStudioForm(saveLead.bind(null, id, revision));
  return (
    <form className="admin-section studio-form" method="post" onSubmit={onSubmit}>
      <h2>Follow-up</h2>
      <label className="studio-field">Status
        <select name="status" defaultValue={status}>
          {LEAD_STATUSES.map((value) => <option key={value}>{value}</option>)}
        </select>
      </label>
      <label className="studio-field">Internal notes<textarea name="notes" rows={6} maxLength={2500} defaultValue={notes} /></label>
      <FormMessage result={result} />
      <button className="btn-pill" disabled={pending}>{pending ? "Saving…" : "Save lead"}</button>
    </form>
  );
}
