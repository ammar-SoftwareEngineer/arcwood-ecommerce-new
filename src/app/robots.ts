import type { MetadataRoute } from "next";
import { getRobots } from "@/lib/api/seo";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const data = await getRobots();
  return {
    rules: data.allow_indexing
      ? data.rules.map((rule) => ({ userAgent: rule.user_agent, allow: rule.allow, disallow: rule.disallow }))
      : { userAgent: "*", disallow: "/" },
    sitemap: data.sitemap,
    host: data.host,
  };
}
