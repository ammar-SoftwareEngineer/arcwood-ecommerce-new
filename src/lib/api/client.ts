import { getLocale } from "next-intl/server";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export type ApiData<T> = { data: T };
export type ApiPage<T> = ApiData<T[]> & {
  meta: { current_page: number; per_page: number; total: number; last_page: number };
};

type ApiOptions = {
  method?: string;
  body?: object;
  locale?: string;
  token?: string;
  guestToken?: string;
  onGuestToken?: (token: string) => void;
  query?: Record<string, string | number | undefined>;
};

export async function apiRequest<T>(
  path: string,
  { method, body, locale, token, guestToken, onGuestToken, query = {} }: ApiOptions = {},
): Promise<T> {
  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_BASE_URL?.trim();
  if (!baseUrl) throw new Error("NEXT_PUBLIC_BACKEND_BASE_URL is missing");

  const base = new URL(baseUrl.replace(/\/+$/, "") + "/");
  const url = new URL(path, base);
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) {
    throw new Error("Invalid backend API path");
  }
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === "") continue;
    url.searchParams.set(key, String(value));
  }

  const language = locale ?? await getLocale();
  const headers = new Headers({
    Accept: "application/json",
    "Accept-Language": language === "ar" ? "ar" : "en",
  });
  if (body) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (guestToken) headers.set("X-Guest-Token", guestToken);

  const isMutation = Boolean(method && method !== "GET");
  const isPrivate = Boolean(token || guestToken);
  const response = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    // Public catalog/content can be cached briefly; auth/cart stays fresh
    ...(isMutation || isPrivate
      ? { cache: "no-store" as const }
      : { next: { revalidate: 60 } }),
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });

  const newGuestToken = response.headers.get("X-Guest-Token");
  if (newGuestToken) onGuestToken?.(newGuestToken);

  if (response.status === 204) return undefined as T;

  const data = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(response.status, getErrorMessage(data));
  if (data === null) throw new Error("Backend returned an invalid JSON response");
  return data as T;
}

function getErrorMessage(data: { message?: unknown; errors?: Record<string, unknown> } | null) {
  const errors = Object.values(data?.errors ?? {}).flat();
  const validationMessage = errors.find((error) => typeof error === "string");
  if (validationMessage !== undefined) return validationMessage;
  if (typeof data?.message === "string") return data.message;
  return "Backend request failed";
}

export function apiErrorMessage(error: unknown, fallback: string) {
  return error instanceof ApiError && error.status < 500 ? error.message : fallback;
}

export async function apiOrNull<T>(request: Promise<T>): Promise<T | null> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}
