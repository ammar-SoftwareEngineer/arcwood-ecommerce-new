import type { MetadataRoute } from "next";
import { getSitemap } from "@/lib/api/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return (await getSitemap()).map((entry) => ({
    url: entry.url,
    lastModified: entry.last_modified ?? undefined,
    alternates: { languages: entry.alternates },
    images: entry.images,
  }));
}
