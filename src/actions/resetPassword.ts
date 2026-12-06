"use server";

import { apiErrorMessage, apiRequest } from "@/lib/api/client";

export async function resetPasswordAction(token: string, password: string, email: string) {
  try {
    await apiRequest("auth/reset-password", {
      method: "POST",
      body: { token, email, password, password_confirmation: password },
    });
    return { ok: true as const };
  } catch (error) {
    return { ok: false as const, error: apiErrorMessage(error, "Could not reset the password.") };
  }
}
