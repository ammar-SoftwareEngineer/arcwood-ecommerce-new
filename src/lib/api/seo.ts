import type { Metadata } from "next";
import { apiRequest, type ApiData } from "./client";

export type Seo = {
  title: string;
  json_ld?: Record<string, unknown>[];
  description?: string | null;
  canonical_url?: string;
  robots?: string;
  alternates?: Record<string, string>;
  open_graph?: {
    title: string;
    description?: string | null;
    url?: string;
    image?: string | null;
    image_alt?: string | null;
  };
  twitter?: {
    card: "summary" | "summary_large_image";
    title: string;
    description?: string | null;
    image?: string | null;
  };
};

export function seoMetadata(seo: Seo): Metadata {
  const graph = seo.open_graph;
  const twitter = seo.twitter;

  return {
    title: { absolute: seo.title },
    description: seo.description,
    robots: seo.robots,
    alternates: { canonical: seo.canonical_url, languages: seo.alternates },
    openGraph: graph && {
      title: graph.title,
      description: graph.description ?? undefined,
      url: graph.url,
      images: graph.image ? [{ url: graph.image, alt: graph.image_alt ?? undefined }] : undefined,
    },
    twitter: twitter && {
      card: twitter.card,
      title: twitter.title,
      description: twitter.description ?? undefined,
      images: twitter.image ? [twitter.image] : undefined,
    },
  };
}

type SitemapEntry = {
  url: string;
  last_modified: string | null;
  alternates?: Record<string, string>;
  images?: string[];
};

type Robots = {
  allow_indexing: boolean;
  rules: { user_agent: string; allow: string[]; disallow: string[] }[];
  sitemap?: string;
  host?: string;
};

export async function getSitemap() {
  const response = await apiRequest<ApiData<SitemapEntry[]>>("seo/sitemap", { locale: "en" });
  return response.data;
}

export async function getRobots() {
  const response = await apiRequest<ApiData<Robots>>("seo/robots", { locale: "en" });
  return response.data;
}
