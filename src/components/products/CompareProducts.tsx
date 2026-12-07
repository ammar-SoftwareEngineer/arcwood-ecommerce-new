"use client";

import Image from "next/image";
import { useState } from "react";
import { useLocale } from "next-intl";
import { updateCompare } from "@/actions/compare";
import { Link } from "@/i18n/navigation";
import type { Product } from "@/lib/api/products";

type Props = {
  initialProducts: Product[];
  initialError?: string;
};

/** Interactive compare table — data is loaded on the server and passed in */
export default function CompareProducts({ initialProducts, initialError = "" }: Props) {
  const locale = useLocale();
  const ar = locale === "ar";
  const [products, setProducts] = useState(initialProducts);
  const [error, setError] = useState(initialError);
  const [removing, setRemoving] = useState(false);
  const currency = new Intl.NumberFormat(locale, { style: "currency", currency: "EGP" });

  async function remove(id: string) {
    setRemoving(true);
    const result = await updateCompare(id, true).catch(() => null);
    setRemoving(false);

    if (result?.products) {
      setProducts(result.products);
      setError("");
      return;
    }

    setError(ar ? "تعذّر تحديث المقارنة." : result?.error ?? "Could not update the comparison.");
  }

  return (
    <section className="container mx-auto px-8 py-12">
      {error ? <p role="alert" className="mb-4 text-main">{error}</p> : null}

      {products.length === 0 ? (
        <p>{ar ? "مفيش منتجات للمقارنة." : "No products to compare."}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-max border-collapse text-start">
            <thead>
              <tr>
                <th scope="col" className="p-3 text-start">{ar ? "المنتج" : "Product"}</th>
                {products.map((product) => (
                  <th key={product.id} scope="col" className="min-w-40 border border-black/10 p-3 text-start">
                    {product.image_url ? (
                      <Image
                        src={product.image_url}
                        alt=""
                        width={100}
                        height={100}
                        className="mb-2 size-24 object-cover"
                      />
                    ) : null}
                    {product.slug ? (
                      <Link href={`/products/${encodeURIComponent(product.slug)}`} className="text-main hover:underline">
                        {product.name}
                      </Link>
                    ) : (
                      product.name
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row" className="p-3 text-start">{ar ? "السعر" : "Price"}</th>
                {products.map((product) => (
                  <td key={product.id} className="border border-black/10 p-3">
                    {currency.format(product.price_egp)}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="p-3 text-start">{ar ? "الخامة" : "Material"}</th>
                {products.map((product) => (
                  <td key={product.id} className="border border-black/10 p-3">
                    {product.material ?? "—"}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="p-3 text-start">{ar ? "التصنيف" : "Category"}</th>
                {products.map((product) => (
                  <td key={product.id} className="border border-black/10 p-3">
                    {product.category ?? "—"}
                  </td>
                ))}
              </tr>
              <tr>
                <td />
                {products.map((product) => (
                  <td key={product.id} className="p-3">
                    <button
                      type="button"
                      className="cursor-pointer text-main underline disabled:opacity-50"
                      disabled={removing}
                      onClick={() => void remove(product.id)}
                    >
                      {ar ? "إزالة" : "Remove"}
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}

      <Link className="mt-5 inline-block text-main underline" href="/products">
        {ar ? "تصفح المنتجات" : "Browse products"}
      </Link>
    </section>
  );
}
