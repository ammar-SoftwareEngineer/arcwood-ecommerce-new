import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { ApiError, apiRequest } from "@/lib/api/client";
import { guestCredentials, type ApiLogin } from "@/lib/api/customer";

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
      },
      async authorize(credentials) {
        if (typeof credentials.email !== "string" || typeof credentials.password !== "string") return null;
        try {
          const { data } = await apiRequest<ApiLogin>("auth/login", {
            method: "POST",
            body: { email: credentials.email.trim().toLowerCase(), password: credentials.password },
            ...await guestCredentials(),
          });
          return { id: String(data.user.id), name: data.user.name, email: data.user.email, backendToken: data.token };
        } catch (error) {
          if (error instanceof ApiError && [401, 422].includes(error.status)) return null;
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
