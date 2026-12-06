import { cache } from "react";
import { apiOrNull, apiRequest, type ApiData, type ApiPage } from "./client";
import { getHome } from "./cms";
import type { ApiCategory } from "./categories";

import type { SortValue } from "@/lib/products/product-query";

export type Product = {
  id: string;
  name: string;
  slug?: string | null;
  category: string | null;
  category_id: string | null;
  price_egp: number;
  image_url: string | null;
  description?: string | null;
  description_ar?: string | null;
  material?: string | null;
  short_description?: string | null;
  short_description_ar?: string | null;
  gallery_images?: string[] | null;
  code?: string | null;
  barcode?: string | null;
  brand?: string | null;
  warranty_months?: number | null;
  after_sale_service?: boolean | null;
  price_excludes_vat?: boolean | null;
  price_excludes_transport?: boolean | null;
  supply_days?: number | null;
  is_new: boolean;
  is_best_seller: boolean;
  created_at: string;
  variant_id?: string;
  variants?: ProductVariant[];
  reviews?: ProductReview[];
};

type ProductVariant = { id: number; is_default: boolean; stock: number; label: string; price: number };
type ProductReview = { id: number; author_name: string; rating: number; body: string | null };

export type ApiProduct = {
  id: number;
  name: string;
  slug: string;
  category: ApiCategory | null;
  price: number | null;
  image: { url: string } | null;
  images?: { main: { url: string } | null; gallery: { url: string }[] };
  sku: string | null;
  material: string | null;
  description?: string | null;
  short_description?: string | null;
  is_best_seller: boolean;
  created_at: string;
  has_variants: boolean;
  default_variant_id?: number | null;
  variants?: ProductVariant[];
  reviews?: ProductReview[];
};

export function mapProduct(row: ApiProduct, isNew = false): Product {
  return {
    id: String(row.id),
    name: row.name,
    slug: row.slug,
    category: row.category?.name ?? null,
    category_id: row.category ? String(row.category.id) : null,
    price_egp: Number(row.price ?? 0),
    image_url: row.images?.main?.url ?? row.image?.url ?? null,
    gallery_images: row.images?.gallery?.map(({ url }) => url) ?? null,
    description: row.description,
    description_ar: row.description,
    short_description: row.short_description,
    short_description_ar: row.short_description,
    material: row.material,
    code: row.sku,
    is_new: isNew,
    is_best_seller: row.is_best_seller,
    created_at: row.created_at,
    variants: row.variants,
    reviews: row.reviews,
  };
}

export type GetProductsOptions = {
  page?: number;
  limit?: number;
  category?: string;
  material?: string;
  minPrice?: number;
  maxPrice?: number;
  isNew?: boolean;
  bestSeller?: boolean;
  search?: string;
  sort?: SortValue;
};

export async function getProducts(options: GetProductsOptions = {}) {
  const limit = Math.min(48, Math.max(1, options.limit ?? 9));
  if (options.isNew) {
    const { new_arrivals } = await getHome();
    const products = new_arrivals.filter((item) => (
      (!options.category || [item.category?.name, item.category?.slug].includes(options.category)) &&
      (!options.material || item.material === options.material) &&
      (options.minPrice === undefined || (item.price ?? 0) >= options.minPrice) &&
      (options.maxPrice === undefined || (item.price ?? 0) <= options.maxPrice) &&
      (!options.bestSeller || item.is_best_seller) &&
      (!options.search || item.name.toLowerCase().includes(options.search.toLowerCase()) || item.sku === options.search)
    ));
    if (options.sort === 'price_asc') products.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
    if (options.sort === 'price_desc') products.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    const start = (Math.max(1, options.page ?? 1) - 1) * limit;
    return {
      products: products.slice(start, start + limit).map((product) => mapProduct(product, true)),
      totalPages: Math.ceil(products.length / limit),
      totalCount: products.length,
      limit,
    };
  }
  const { data, meta } = await apiRequest<ApiPage<ApiProduct>>("products", {
    query: {
      page: Math.max(1, options.page ?? 1),
      per_page: limit,
      category: options.category,
      material: options.material,
      min: options.minPrice,
      max: options.maxPrice,
      search: options.search,
      sort: (options.sort ?? "newest").replace("_", "-"),
      best_seller: options.bestSeller ? 1 : undefined,
    },
  });
  return {
    products: data.map((product) => mapProduct(product)),
    totalPages: meta.last_page,
    totalCount: meta.total,
    limit: meta.per_page,
  };
}

const getProductDetail = cache((slug: string) =>
  apiOrNull(apiRequest<ApiData<ApiProduct> & { related: ApiProduct[] }>(`products/${encodeURIComponent(slug)}`)),
);

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const response = await getProductDetail(slug);
  return response ? mapProduct(response.data) : null;
}

export async function getRelatedProducts(product: Product, limit = 12): Promise<Product[]> {
  if (!product.slug) return [];
  const response = await getProductDetail(product.slug);
  return (response?.related ?? []).slice(0, limit).map((row) => mapProduct(row));
}

export async function getCartProduct(slug: string) {
  return (await getProductDetail(slug))?.data ?? null;
}
