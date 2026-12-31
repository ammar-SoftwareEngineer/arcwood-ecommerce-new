import { getLocale } from "next-intl/server";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** Backend success body: `{ data: ... }` */
export type ApiData<T> = { data: T };

/** Backend paginated body: `{ data: [...], meta: { current_page, ... } }` */
export type ApiPage<T> = ApiData<T[]> & {
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
};

export type ApiOptions = {
  method?: string;
  body?: object;
  locale?: string;
  token?: string;
  guestToken?: string;
  onGuestToken?: (token: string) => void;
  query?: Record<string, string | number | undefined>;
};

type Query = NonNullable<ApiOptions["query"]>;

/**
 * One request to the Arcwood API.
 * Pages call helpers like `getProducts()`; those helpers call this.
 */
export async function apiRequest<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const url = buildApiUrl(path, options.query);
  const headers = await buildApiHeaders(options);

  const response = await fetch(url, {
    method: options.method,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
    ...cacheOptions(options),
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });

  saveGuestToken(response, options.onGuestToken);
  return readApiResponse<T>(response);
}

/** Show the backend message for 4xx errors; otherwise use a safe fallback. */
export function apiErrorMessage(error: unknown, fallback: string) {
  return error instanceof ApiError && error.status < 500 ? error.message : fallback;
}

/** Turn a 404 into `null` so detail pages can show "not found". */
export async function apiOrNull<T>(request: Promise<T>): Promise<T | null> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

function getBackendBaseUrl() {
  const baseUrl = process.env.NEXT_PUBLIC_BACKEND_BASE_URL?.trim();
  if (!baseUrl) throw new Error("NEXT_PUBLIC_BACKEND_BASE_URL is missing");
  return new URL(baseUrl.replace(/\/+$/, "") + "/");
}

/** Join `products` with the API base, then add query params like `page=2`. */
function buildApiUrl(path: string, query: Query = {}) {
  const base = getBackendBaseUrl();
  const url = new URL(path, base);

  const sameHost = url.origin === base.origin;
  const underApi = url.pathname.startsWith(base.pathname);
  if (!sameHost || !underApi) {
    throw new Error("Invalid backend API path");
  }

  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === "") continue;
    url.searchParams.set(key, String(value));
  }

  return url;
}

async function buildApiHeaders(options: ApiOptions) {
  const language = options.locale ?? (await getLocale());
  const headers = new Headers({
    Accept: "application/json",
    "Accept-Language": language === "ar" ? "ar" : "en",
  });

  if (options.body) headers.set("Content-Type", "application/json");
  if (options.token) headers.set("Authorization", `Bearer ${options.token}`);
  if (options.guestToken) headers.set("X-Guest-Token", options.guestToken);

  return headers;
}

/** Catalog pages can be cached for a minute. Cart, account, and writes stay fresh. */
function cacheOptions(options: ApiOptions) {
  const isMutation = Boolean(options.method && options.method !== "GET");
  const isPrivate = Boolean(options.token || options.guestToken);

  if (isMutation || isPrivate) return { cache: "no-store" as const };
  return { next: { revalidate: 60 } };
}

function saveGuestToken(response: Response, onGuestToken?: (token: string) => void) {
  const newGuestToken = response.headers.get("X-Guest-Token");
  if (newGuestToken) onGuestToken?.(newGuestToken);
}

async function readApiResponse<T>(response: Response): Promise<T> {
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
