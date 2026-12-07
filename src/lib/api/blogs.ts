import type { Seo } from "./seo";
import { apiOrNull, apiRequest, type ApiData, type ApiPage } from "./client";

/** Blog as used in the UI (API already localizes via Accept-Language) */
export type Blog = {
  id: number;
  slug: string;
  href: string;
  title: string;
  description: string;
  content: string;
  image: string;
  imageAlt: string;
  author: string;
  category: string;
  publishedAt: string | null;
  seo?: Seo;
};

export async function listBlogs(page = 1, perPage = 12) {
  const { data, meta } = await apiRequest<
    ApiPage<{
      id: number;
      slug: string;
      title: string;
      excerpt: string | null;
      body?: string | null;
      cover_url: string | null;
      published_at: string | null;
      seo?: Seo;
    }>
  >("blogs", {
    query: { page: Math.max(page, 1), per_page: Math.min(48, Math.max(perPage, 1)) },
  });

  return {
    data: data.map((row) => ({
      id: row.id,
      slug: row.slug,
      href: `/blogs/${row.slug}`,
      title: row.title,
      description: row.excerpt ?? "",
      content: row.body ?? "",
      image: row.cover_url ?? "",
      imageAlt: row.title,
      author: "Arcwood",
      category: "",
      publishedAt: row.published_at,
      seo: row.seo,
    })),
    meta: {
      page: meta.current_page,
      perPage: meta.per_page,
      total: meta.total,
      totalPages: meta.last_page,
    },
  };
}

export async function getBlogBySlug(slug: string) {
  const result = await apiOrNull(
    apiRequest<
      ApiData<{
        id: number;
        slug: string;
        title: string;
        excerpt: string | null;
        body?: string | null;
        cover_url: string | null;
        published_at: string | null;
        seo?: Seo;
      }>
    >(`blogs/${encodeURIComponent(slug)}`),
  );
  if (!result) return null;

  const row = result.data;
  return {
    id: row.id,
    slug: row.slug,
    href: `/blogs/${row.slug}`,
    title: row.title,
    description: row.excerpt ?? "",
    content: row.body ?? "",
    image: row.cover_url ?? "",
    imageAlt: row.title,
    author: "Arcwood",
    category: "",
    publishedAt: row.published_at,
    seo: row.seo,
  } satisfies Blog;
}

export async function listLatestBlogs(excludeId: number, limit = 8) {
  const { data } = await listBlogs(1, limit + 1);
  return data.filter((blog) => blog.id !== excludeId).slice(0, limit);
}
