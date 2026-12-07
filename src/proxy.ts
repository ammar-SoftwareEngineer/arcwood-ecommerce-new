import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "@/i18n/routing";
import { apiOrNull, apiRequest, type ApiData } from "@/lib/api/client";

const localize = createMiddleware(routing);

let redirects: { paths: Set<string>; expires: number } | undefined;

async function hasRedirect(path: string) {
  if (!redirects || redirects.expires < Date.now()) {
    const { data } = await apiRequest<ApiData<{ from_path: string }[]>>("seo/redirects", { locale: "en" });
    redirects = { paths: new Set(data.map((entry) => entry.from_path)), expires: Date.now() + 60000 };
  }
  return redirects.paths.has(path);
}

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if ((request.method === "GET" || request.method === "HEAD") && path.length <= 768) {
    try {
      if (!(await hasRedirect(path))) return localize(request);
      const result = await apiOrNull(apiRequest<ApiData<{
        status_code: 301 | 302 | 410;
        to_path: string | null;
      }>>("seo/redirects/resolve", { locale: "en", query: { path } }));
      if (result?.data.status_code === 410) return new NextResponse("Gone", { status: 410 });

      const target = result?.data.to_path;
      if (target && result && [301, 302].includes(result.data.status_code)) {
        const url = new URL(target, request.url);
        if (["http:", "https:"].includes(url.protocol) && url.href !== request.nextUrl.href) {
          return NextResponse.redirect(url, result.data.status_code);
        }
      }
    } catch {
      // Keep storefront routes available when the redirect API is unavailable.
    }
  }
  return localize(request);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
