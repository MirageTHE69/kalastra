"use server";

import { randomUUID } from "node:crypto";
import { StudioInputError, updateStudio } from "@/lib/studio-store";
import type { FormResult } from "@/lib/studio-types";

const SUCCESS = { success: "Your enquiry has been sent. We’ll get back to you using the contact details you provided." };

export async function submitEnquiry(_previous: FormResult, form: FormData): Promise<FormResult> {
  if (form.get("website")) return SUCCESS;

  const value = (key: string) => String(form.get(key) ?? "").trim();
  const name = value("name");
  const email = value("email").toLowerCase();
  const phone = value("phone");
  const brief = value("brief");
  const source = value("source");

  if (!name || name.length > 100) return { error: "Enter your name using up to 100 characters." };
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid email address." };
  if (phone && (!/^[+\d(). -]{6,32}$/.test(phone) || phone.replace(/\D/g, "").length < 6)) {
    return { error: "Enter a valid phone number or leave the phone field blank." };
  }
  if (!brief || brief.length > 3000) return { error: "Describe your project using up to 3,000 characters." };

  try {
    await updateStudio((data) => {
      const cutoff = Date.now() - 60 * 60 * 1000;
      const recent = data.leads.filter((lead) => lead.email === email && Date.parse(lead.createdAt) >= cutoff);
      if (recent.some((lead) => lead.brief === brief && lead.name === name && lead.phone === phone)) return;
      if (recent.length >= 3) throw new StudioInputError("You’ve sent several enquiries recently. Please try again later.");

      data.leads.unshift({
        id: randomUUID(), name, email, phone, brief,
        source: /^(?:\/|\/works|\/about|\/work\/[a-z0-9-]{1,85})$/.test(source) ? source : "/",
        status: "New", notes: "", createdAt: new Date().toISOString(), revision: 1,
      });
    });
    return SUCCESS;
  } catch (error) {
    if (error instanceof StudioInputError) return { error: error.message };
    console.error("Kalastra enquiry storage error", error);
    return { error: "Your enquiry could not be saved. Please try again or contact us on WhatsApp." };
  }
}
