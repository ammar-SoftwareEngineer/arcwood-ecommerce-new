import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

function backendImagePatterns() {
  const backend = process.env.NEXT_PUBLIC_BACKEND_BASE_URL?.trim();
  if (!backend) return [];

  try {
    const { protocol, hostname } = new URL(backend);
    const proto = protocol.replace(":", "") as "http" | "https";
    const patterns = [
      { protocol: proto, hostname, pathname: "/**" as const },
    ];

    // Media is often served from the apex host (without the api. subdomain).
    if (hostname.startsWith("api.")) {
      patterns.push({
        protocol: proto,
        hostname: hostname.slice(4),
        pathname: "/**",
      });
    }

    return patterns;
  } catch {
    return [];
  }
}

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/:locale(en|ar)/blog/:slug",
        destination: "/:locale/blogs/:slug",
        permanent: true,
      },
    ];
  },
  transpilePackages: ["swiper", "swiper/react"],
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: backendImagePatterns(),
  },
  experimental: {
    turbopackFileSystemCacheForDev: true,
  },
};

export default withNextIntl(nextConfig);
