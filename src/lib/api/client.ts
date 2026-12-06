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

export async function apiRequest<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const base = process.env.NEXT_PUBLIC_BACKEND_BASE_URL?.trim();
  if (!base) throw new Error("NEXT_PUBLIC_BACKEND_BASE_URL is missing");

  const url = new URL(path, base.replace(/\/+$/, "") + "/");
  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  }

  const headers = new Headers({
    Accept: "application/json",
    "Accept-Language": (options.locale ?? await getLocale()) === "ar" ? "ar" : "en",
  });
  if (options.body) headers.set("Content-Type", "application/json");
  if (options.token) headers.set("Authorization", `Bearer ${options.token}`);
  if (options.guestToken) headers.set("X-Guest-Token", options.guestToken);

  const response = await fetch(url, {
    method: options.method,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });
  const guestToken = response.headers.get("X-Guest-Token");
  if (guestToken) options.onGuestToken?.(guestToken);

  if (response.status === 204) return undefined as T;
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Object.values(payload?.errors ?? {}).flat().find(
      (value): value is string => typeof value === "string",
    ) ?? payload?.message;
    throw new ApiError(response.status, typeof message === "string" ? message : "Backend request failed");
  }
  if (payload === null) throw new Error("Backend returned an invalid JSON response");
  return payload as T;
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
