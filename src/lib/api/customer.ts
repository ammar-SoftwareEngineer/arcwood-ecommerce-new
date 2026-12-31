import { cookies, headers } from "next/headers";
import { getToken } from "next-auth/jwt";
import { cache } from "react";
import { ApiError, apiRequest, type ApiData, type ApiOptions } from "./client";

const guestCookie = "arcwood-guest";

/** Logged-in customer profile */
export type User = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  locale: "en" | "ar" | null;
};

export type LoginResponse = ApiData<{ token: string; user: User }>;

export type Address = {
  id: number;
  label: string | null;
  phone: string;
  line: string;
  city: string;
  postal_code: string;
  is_default: boolean;
};

/** Guest cart/wishlist identity stored in an httpOnly cookie. */
export async function guestCredentials() {
  const store = await cookies();

  return {
    guestToken: store.get(guestCookie)?.value,
    onGuestToken(token: string) {
      store.set(guestCookie, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
    },
  };
}

/** Laravel token saved in the NextAuth session after login. */
export const getCustomerToken = cache(async () => {
  const secret = process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET;
  if (!secret) return undefined;

  const req = { headers: await headers() };
  const jwt =
    (await getToken({ req, secret, secureCookie: true })) ??
    (await getToken({ req, secret, secureCookie: false }));

  return typeof jwt?.backendToken === "string" ? jwt.backendToken : undefined;
});

/**
 * Cart, wishlist, and checkout use this.
 * Logged-in customers send a Bearer token; guests send the guest cookie.
 */
export async function customerRequest<T>(path: string, options: ApiOptions = {}) {
  const token = await getCustomerToken();
  if (token) return apiRequest<T>(path, { ...options, token });

  const guest = await guestCredentials();
  return apiRequest<T>(path, { ...options, ...guest });
}

export const getProfile = cache(async () => {
  const token = await getCustomerToken();
  if (!token) return null;

  try {
    const response = await apiRequest<ApiData<User>>("account/profile", { token });
    return response.data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
});

export async function getAddresses() {
  const token = await getCustomerToken();
  if (!token) return null;

  const response = await apiRequest<ApiData<Address[]>>("account/addresses", { token });
  return response.data;
}
