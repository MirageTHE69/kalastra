"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { submitEnquiry } from "@/lib/enquiry-action";
import { FormMessage, useStudioForm } from "@/components/admin/StudioForm";

export default function EnquiryForm() {
  const pathname = usePathname();
  const form = useRef<HTMLFormElement>(null);
  const { result, pending, onSubmit, formAction } = useStudioForm(submitEnquiry);
  useEffect(() => {
    if (result.success) form.current?.reset();
  }, [result]);

  return (
    <div className="enquiry">
      <div>
        <h3>Send a project brief</h3>
        <p>Tell us what you’re working on and where we can reach you.</p>
      </div>
      <form ref={form} className="studio-form" action={formAction} onSubmit={onSubmit}>
        <input type="hidden" name="source" value={pathname} />
        <div hidden aria-hidden="true">
          <label>Website<input name="website" autoComplete="off" tabIndex={-1} /></label>
        </div>
        <div className="studio-fields">
          <label className="studio-field">Name<input name="name" autoComplete="name" required maxLength={100} /></label>
          <label className="studio-field">Email<input name="email" autoComplete="email" type="email" required maxLength={254} /></label>
        </div>
        <label className="studio-field">Phone (optional)<input name="phone" autoComplete="tel" type="tel" maxLength={32} /></label>
        <label className="studio-field">Project brief<textarea name="brief" rows={4} maxLength={3000} required /></label>
        <FormMessage result={result} />
        <button className="btn-pill" disabled={pending}>{pending ? "Sending…" : "Send enquiry"}</button>
      </form>
    </div>
  );
}
