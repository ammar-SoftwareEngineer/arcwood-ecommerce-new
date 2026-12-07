"use server";

import { apiErrorMessage, type ApiData } from "@/lib/api/client";
import { customerRequest } from "@/lib/api/customer";
import { mapProducts } from "@/lib/api/products";

export async function loadCompare() {
  try {
    const { data } = await customerRequest<ApiData<unknown[]>>("compare");
    return { products: mapProducts(data) };
  } catch (error) {
    return { error: apiErrorMessage(error, "Could not load the comparison.") };
  }
}

export async function updateCompare(productId: string, remove = false) {
  const id = Number(productId);
  if (!Number.isSafeInteger(id) || id < 1) return { error: "Invalid product." };

  try {
    const { data } = await customerRequest<ApiData<unknown[]>>(
      remove ? `compare/${id}` : "compare",
      remove ? { method: "DELETE" } : { method: "POST", body: { product_id: id } },
    );
    return { products: mapProducts(data) };
  } catch (error) {
    return { error: apiErrorMessage(error, "Could not update the comparison.") };
  }
}
