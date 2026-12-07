import { NextResponse } from "next/server";
import { ApiError, apiErrorMessage, apiRequest } from "@/lib/api/client";
import type { LoginResponse } from "@/lib/api/customer";
import { registerSchema } from "@/lib/validation/auth.schema";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = registerSchema.safeParse({ ...body, confirmPassword: body?.password });
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const { name, email, password } = parsed.data;
  try {
    const { data } = await apiRequest<LoginResponse>("auth/register", {
      method: "POST",
      body: { name: name.trim(), email: email.trim().toLowerCase(), password, password_confirmation: password },
    });
    await apiRequest("auth/logout", { method: "POST", token: data.token }).catch(() => {
      console.error("Could not revoke the registration token");
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    const status = error instanceof ApiError && error.status < 500 ? error.status : 500;
    const message = apiErrorMessage(error, "We could not create your account. Please try again.");
    return NextResponse.json({ error: message }, { status });
  }
}
