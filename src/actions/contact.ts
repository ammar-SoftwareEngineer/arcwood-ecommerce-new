"use server";

import { apiRequest, apiErrorMessage } from "@/lib/api/client";

import {
  contactSchema,
  type ContactFormValues,
} from "@/lib/validation/contact.schema";

export type ContactActionResult = { ok: true } | { ok: false; error: string };

export async function contactAction(
  data: ContactFormValues,
): Promise<ContactActionResult> {
  const parsed = contactSchema.safeParse(data);

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid form data",
    };
  }
  try {
    await apiRequest("contact", { method: "POST", body: parsed.data });
    return { ok: true };
  } catch (error) {
    return { ok: false, error: apiErrorMessage(error, "Could not send your message.") };
  }
}
