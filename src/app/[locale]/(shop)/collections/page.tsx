import Image from "next/image";
import { getLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import HeroPages from "@/components/layout/hero/HeroPages";
import { getCollections } from "@/lib/api/catalog-groups";
import { productsPath } from "@/lib/products/product-query";

export default async function CollectionsPage() {
  const ar = (await getLocale()) === "ar";
  const collections = await getCollections();

  return (
    <>
      <HeroPages title={ar ? "المجموعات" : "Collections"} />
      <section className="container mx-auto px-8 py-12">
        {collections.length ? (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {collections.map((collection) => (
              <li key={collection.id}>
                <Link
                  className="block border border-black/10 bg-white p-4"
                  href={productsPath({ collection: collection.slug })}
                >
                  {collection.image_url ? (
                    <Image
                      src={collection.image_url}
                      alt=""
                      width={400}
                      height={280}
                      className="aspect-[10/7] w-full object-cover"
                    />
                  ) : null}
                  <h2 className="mt-2 text-xl font-semibold">{collection.name}</h2>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p>{ar ? "لا توجد مجموعات." : "No collections found."}</p>
        )}
      </section>
    </>
  );
}
