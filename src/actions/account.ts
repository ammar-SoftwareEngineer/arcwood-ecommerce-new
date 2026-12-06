"use server";

import { revalidatePath } from "next/cache";
import { getLocale } from "next-intl/server";
import { z } from "zod";
import { ApiError, apiRequest } from "@/lib/api/client";
import { getCustomerToken, getProfile } from "@/lib/api/customer";

const profile = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().max(50),
});

type Result = "saved" | "invalid" | "password" | "error" | null;

export async function saveProfile(_: Result, form: FormData): Promise<Result> {
  const token = await getCustomerToken();
  if (!token) return "error";
  const parsed = profile.safeParse({ name: form.get("name"), phone: form.get("phone") });
  if (!parsed.success) return "invalid";

  const current = String(form.get("currentPassword") ?? "");
  const password = String(form.get("newPassword") ?? "");
  const confirm = String(form.get("confirmPassword") ?? "");
  const changePassword = Boolean(password || confirm);
  if (changePassword && !current) return "password";
  if (changePassword && (password !== confirm || password.length < 8)) return "invalid";

  try {
    const user = await getProfile();
    if (!user) return "error";
    if (changePassword) {
      await apiRequest("account/password", {
        token, method: "PUT",
        body: { current_password: current, password, password_confirmation: confirm },
      });
    }
    const phone = parsed.data.phone || null;
    if (user.name !== parsed.data.name || user.phone !== phone) {
      await apiRequest("account/profile", {
        token, method: "PUT",
        body: { name: parsed.data.name, phone, locale: user.locale ?? await getLocale() },
      });
    }
  } catch (error) {
    if (error instanceof ApiError && error.status === 422) return "invalid";
    return "error";
  }

  revalidatePath("/[locale]", "layout");
  return "saved";
}
