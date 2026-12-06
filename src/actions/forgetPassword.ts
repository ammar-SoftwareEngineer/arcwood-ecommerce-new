"use server";

import { apiErrorMessage, apiRequest } from "@/lib/api/client";

export async function forgetPasswordAction(email: string, locale: string) {
  try {
    const { message } = await apiRequest<{ message: string }>("auth/forgot-password", {
      method: "POST", body: { email }, locale,
    });
    return { ok: true as const, message };
  } catch (error) {
    return { ok: false as const, error: apiErrorMessage(error, "Could not send the password reset email.") };
  }
}
