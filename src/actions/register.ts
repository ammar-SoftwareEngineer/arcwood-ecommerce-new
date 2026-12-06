"use server";

import { startCustomerSession } from "@/lib/nextAuth";
import type { registerSchema } from "@/lib/validation/auth.schema";
import type { z } from "zod";

export async function registerAction(values: z.infer<typeof registerSchema>) {
  return startCustomerSession(
    values,
    "Could not create your account. Check your details and try again.",
  );
}
