import HeroPages from "@/components/layout/hero/HeroPages";
import ProductFilters from "@/components/products/ProductFilters";
import ProductList from "@/components/products/ProductList";
import SortSelect from "@/components/products/SortSelect";
import Pagination from "@/components/ui/Pagination";
import { getCategories } from "@/lib/api/categories";
import { getCollections } from "@/lib/api/catalog-groups";
import { getProducts } from "@/lib/api/products";
import { getSort, toQueryString } from "@/lib/products/product-query";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";

type Props = {
  searchParams: Promise<Record<string, string | undefined>>;
};

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { locale } = await params;
  const q = (await searchParams) ?? {};
  const t = await getTranslations({ locale, namespace: "metadata" });
  const hero = await getTranslations({ locale, namespace: "hero" });

  if (q.category) {
    const category = (await getCategories()).find((item) => item.slug === q.category);
    if (category) {
      return {
        title: `${category.name} | ${hero("products")}`,
        description: t("description.products"),
      };
    }
  }

  return {
    title: t("title.products"),
    description: t("description.products"),
  };
}

export default async function ProductsPage({ searchParams }: Props) {
  const t = await getTranslations("home.products");
  const hero = await getTranslations("hero");
  const q = (await searchParams) ?? {};
  const page = Number(q.page) || 1;
  const query = toQueryString(q);

  const [{ products, totalPages }, categories, collections] = await Promise.all([
    getProducts({
      page,
      category: q.category,
      collection: q.collection,
      material: q.material,
      minPrice: q.minPrice ? Number(q.minPrice) : undefined,
      maxPrice: q.maxPrice ? Number(q.maxPrice) : undefined,
      isNew: q.isNew === "true",
      bestSeller: q.bestSeller === "true",
      search: q.search,
      sort: getSort(q),
    }),
    q.category ? getCategories() : Promise.resolve([]),
    q.collection ? getCollections() : Promise.resolve([]),
  ]);

  if (page > totalPages && totalPages > 0) {
    notFound();
  }

  const category = q.category
    ? categories.find((item) => item.slug === q.category)
    : undefined;
  const collection = q.collection
    ? collections.find((item) => item.slug === q.collection)
    : undefined;

  const breadcrumbs = category
    ? [
        { label: hero("categories"), href: "/categories" },
        { label: category.name, href: `/products?category=${encodeURIComponent(category.slug)}` },
        { label: hero("products") },
      ]
    : collection
      ? [
          { label: hero("collections"), href: "/collections" },
          {
            label: collection.name,
            href: `/products?collection=${encodeURIComponent(collection.slug)}`,
          },
          { label: hero("products") },
        ]
      : undefined;

  const pageTitle = category?.name ?? collection?.name;

  return (
    <section className="space-y-6 bg-gray-100">
      <HeroPages title={pageTitle} breadcrumbs={breadcrumbs} />
      <div className="container mx-auto px-4 py-8 sm:px-6 md:py-12 lg:px-8 xl:px-16">
        <div className="grid w-full grid-cols-12 gap-6 lg:gap-10">
          <div className="col-span-12 hidden md:col-span-4 lg:block xl:col-span-3">
            <ProductFilters q={q} show="desktop" />
          </div>

          <div className="col-span-12 lg:col-span-8 xl:col-span-9">
            <div className="mb-6 flex flex-row items-stretch gap-3 lg:justify-between">
              <ProductFilters q={q} show="mobile" />
              <SortSelect sort={getSort(q)} query={query} />
            </div>

            {products.length === 0 ? (
              <p className="bg-main p-4 text-center text-base text-white sm:text-lg">
                {t("empty")}
              </p>
            ) : (
              <ProductList
                products={products}
                className="col-span-12 sm:col-span-6 xl:col-span-4"
              />
            )}

            <Pagination
              basePath="/products"
              activePage={page}
              totalPages={totalPages}
              filterQuery={query}
              labelsNamespace="home.products.pagination"
              className="mt-10"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
