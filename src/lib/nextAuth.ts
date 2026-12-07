import NextAuth, { AuthError, CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { ApiError, apiRequest } from "@/lib/api/client";
import { loginSchema, registerSchema } from "@/lib/validation/auth.schema";
import { guestCredentials, type LoginResponse } from "@/lib/api/customer";

export type AuthResult = { ok: true } | { ok: false; error: string };

class RegistrationError extends CredentialsSignin {
  constructor(readonly userMessage: string) {
    super();
  }
}

function readCredentials(values: unknown, registering: boolean) {
  if (registering) {
    const parsed = registerSchema.safeParse(values);
    if (!parsed.success) return null;
    const { name, email, password, confirmPassword } = parsed.data;
    return { name: name.trim(), email, password, password_confirmation: confirmPassword };
  }

  const parsed = loginSchema.safeParse(values);
  return parsed.success ? parsed.data : null;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET,
  trustHost: true,
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: {
        email: { type: "email" },
        password: { type: "password" },
        name: { type: "text" },
        confirmPassword: { type: "password" },
      },
      async authorize(credentials) {
        const registering = credentials.name !== undefined;
        const body = readCredentials(credentials, registering);
        if (!body) return null;

        try {
          const { data } = await apiRequest<LoginResponse>(registering ? "auth/register" : "auth/login", {
            method: "POST",
            body: { ...body, email: body.email.trim().toLowerCase() },
            ...await guestCredentials(),
          });
          return { id: String(data.user.id), name: data.user.name, email: data.user.email, backendToken: data.token };
        } catch (error) {
          if (error instanceof ApiError && [401, 422].includes(error.status)) {
            if (registering && error.status === 422) throw new RegistrationError(error.message);
            return null;
          }
          throw error;
        }
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        if ("backendToken" in user) token.backendToken = user.backendToken;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) session.user.id = token.id as string;
      return session;
    },
  },
  events: {
    async signOut(message) {
      if (!("token" in message) || typeof message.token?.backendToken !== "string") return;
      try {
        await apiRequest("auth/logout", { method: "POST", token: message.token.backendToken, locale: "en" });
      } catch (error) {
        if (!(error instanceof ApiError && error.status === 401)) console.error("Backend logout failed");
      }
    },
  },
});

export async function startCustomerSession(
  credentials: { email: string; password: string; name?: string; confirmPassword?: string },
  failureMessage: string,
): Promise<AuthResult> {
  try {
    const destination = await signIn("credentials", {
      ...credentials,
      redirect: false,
      redirectTo: "/",
    });

    if (new URL(destination).pathname === "/") return { ok: true };
    return { ok: false, error: failureMessage };
  } catch (error) {
    if (error instanceof RegistrationError) {
      return { ok: false, error: error.userMessage };
    }
    if (error instanceof AuthError && error.type === "CredentialsSignin") {
      return { ok: false, error: failureMessage };
    }

    console.error("Could not start the customer session", error);
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}
