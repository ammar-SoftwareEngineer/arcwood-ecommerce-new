import { cache } from "react";
import { apiOrNull, apiRequest, type ApiData, type ApiPage } from "./client";
import type { Seo } from "./seo";
import type { SortValue } from "@/lib/products/product-query";

/** Product as used in the UI. The API already localizes text via Accept-Language. */
export type Product = {
  id: string;
  name: string;
  slug?: string | null;
  category: string | null;
  category_id: string | null;
  price_egp: number;
  image_url: string | null;
  description?: string | null;
  material?: string | null;
  short_description?: string | null;
  gallery_images?: string[] | null;
  code?: string | null;
  barcode?: string | null;
  brand?: string | null;
  warranty_months?: number | null;
  after_sale_service?: boolean | null;
  price_excludes_vat?: boolean | null;
  price_excludes_transport?: boolean | null;
  supply_days?: number | null;
  is_featured: boolean;
  is_best_seller: boolean;
  has_variants?: boolean;
  default_variant_id?: number | null;
  created_at: string;
  variant_id?: string;
  variants?: ProductVariant[];
  reviews?: ProductReview[];
  seo?: Seo;
};

type ProductVariant = {
  id: number;
  is_default: boolean;
  stock: number;
  label: string;
  price: number;
};

type ProductReview = {
  id: number;
  author_name: string;
  rating: number;
  body: string | null;
};

type ApiImage = string | { url?: string | null; src?: string | null; path?: string | null } | null;

/** Shape returned by the backend. App code should use `Product`. */
type ApiProduct = {
  id: number;
  name: string;
  slug: string;
  category: { id: number; name: string; slug: string } | null;
  price: number | null;
  image: ApiImage;
  images?: { main?: ApiImage; gallery?: ApiImage[] | null } | null;
  sku: string | null;
  material: string | null;
  description?: string | null;
  short_description?: string | null;
  is_featured?: boolean;
  is_best_seller: boolean;
  created_at: string;
  has_variants: boolean;
  default_variant_id?: number | null;
  variants?: ProductVariant[];
  reviews?: ProductReview[];
  seo?: Seo;
};

type ApiProductDetail = ApiData<ApiProduct> & { related: ApiProduct[] };

type ApiProductList = ApiPage<ApiProduct> & {
  filters?: { materials?: string[] };
};

export type GetProductsOptions = {
  page?: number;
  limit?: number;
  category?: string;
  collection?: string;
  material?: string;
  min?: number;
  max?: number;
  featured?: boolean;
  best_seller?: boolean;
  search?: string;
  sort?: SortValue;
};

export async function getProducts(options: GetProductsOptions = {}) {
  const response = await apiRequest<ApiProductList>("products", {
    query: productsQuery(options),
  });

  return {
    products: response.data.map(mapProduct),
    totalPages: response.meta.last_page,
    totalCount: response.meta.total,
    limit: response.meta.per_page,
    materials: response.filters?.materials ?? [],
  };
}

const getProductDetail = cache((slug: string) =>
  apiOrNull(apiRequest<ApiProductDetail>(`products/${encodeURIComponent(slug)}`)),
);

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const response = await getProductDetail(slug);
  return response ? mapProduct(response.data) : null;
}

export async function getRelatedProducts(product: Product, limit = 12): Promise<Product[]> {
  if (!product.slug) return [];
  const response = await getProductDetail(product.slug);
  return (response?.related ?? []).slice(0, limit).map(mapProduct);
}

export async function getCartProduct(slug: string): Promise<Product | null> {
  return getProductBySlug(slug);
}

/** Convert raw API rows from home, wishlist, or compare into UI products. */
export function mapProducts(rows: unknown[]): Product[] {
  return (rows as ApiProduct[]).map(mapProduct);
}

function productsQuery(options: GetProductsOptions) {
  const limit = Math.min(48, Math.max(1, options.limit ?? 9));

  return {
    page: Math.max(1, options.page ?? 1),
    per_page: limit,
    category: options.category,
    collection: options.collection,
    material: options.material,
    min: options.min,
    max: options.max,
    search: options.search,
    sort: options.sort,
    featured: options.featured ? 1 : undefined,
    best_seller: options.best_seller ? 1 : undefined,
  };
}

function mapProduct(row: ApiProduct): Product {
  return {
    id: String(row.id),
    name: row.name,
    slug: row.slug,
    category: row.category?.name ?? null,
    category_id: row.category ? String(row.category.id) : null,
    price_egp: Number(row.price ?? 0),
    image_url: productImageUrl(row),
    gallery_images: mapGalleryImages(row.images?.gallery),
    description: row.description,
    short_description: row.short_description,
    material: row.material,
    code: row.sku,
    is_featured: Boolean(row.is_featured),
    is_best_seller: row.is_best_seller,
    has_variants: row.has_variants,
    default_variant_id: row.default_variant_id,
    created_at: row.created_at,
    variants: row.variants,
    reviews: row.reviews,
    seo: row.seo,
  };
}

function productImageUrl(row: ApiProduct) {
  return resolveImageUrl(row.images?.main ?? null) ?? resolveImageUrl(row.image) ?? null;
}

function mapGalleryImages(gallery: ApiImage[] | null | undefined): string[] | null {
  if (!gallery?.length) return null;

  const urls = gallery
    .map((item) => resolveImageUrl(item))
    .filter((url): url is string => Boolean(url));

  return urls.length ? urls : null;
}

function imageSource(value: ApiImage) {
  if (!value) return "";
  if (typeof value === "string") return value.trim();
  return (value.url ?? value.src ?? value.path)?.trim() ?? "";
}

/** Backend images may be a full URL, a relative path, or `{ url }`. */
function resolveImageUrl(value: ApiImage): string | null {
  const raw = imageSource(value);
  if (!raw) return null;
  if (/^https?:\/\//i.test(raw) || raw.startsWith("data:")) return raw;

  const backend = process.env.NEXT_PUBLIC_BACKEND_BASE_URL?.trim();
  if (!backend) return raw.startsWith("/") ? raw : `/${raw}`;

  try {
    const origin = new URL(backend).origin;
    const path = raw.startsWith("/") ? raw : `/${raw}`;
    return new URL(path, origin).href;
  } catch {
    return raw;
  }
}
