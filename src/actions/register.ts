"use server";

import { signInWithCredentials } from "@/actions/login";
import { apiRequest, apiErrorMessage } from "@/lib/api/client";
import { type ApiLogin } from "@/lib/api/customer";

type Registration = { name: string; email: string; password: string };

export async function createUserAccount({ name, email, password }: Registration) {
  try {
    const { data } = await apiRequest<ApiLogin>("auth/register", {
      method: "POST",
      body: { name: name.trim(), email: email.trim().toLowerCase(), password, password_confirmation: password },
    });
    try {
      await apiRequest("auth/logout", { method: "POST", token: data.token });
    } catch {
      console.error("Could not revoke the registration token");
    }
    return { ok: true as const };
  } catch (error) {
    return { ok: false as const, error: apiErrorMessage(error, "We could not create your account. Please try again.") };
  }
}

export async function registerAction(data: Registration) {
  const result = await createUserAccount(data);
  return result.ok ? signInWithCredentials(data.email, data.password) : result;
}
