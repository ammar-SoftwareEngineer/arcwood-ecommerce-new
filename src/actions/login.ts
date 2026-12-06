"use server";

import { signOut, startCustomerSession, type AuthResult } from "@/lib/nextAuth";

export async function loginAction(credentials: { email: string; password: string }): Promise<AuthResult> {
  return startCustomerSession(credentials, "Invalid email or password. Please try again.");
}

export async function logoutAction(redirectTo: string) {
  await signOut({ redirectTo });
}
