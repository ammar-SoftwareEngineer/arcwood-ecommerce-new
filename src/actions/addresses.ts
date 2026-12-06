"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { apiRequest, type ApiData } from "@/lib/api/client";
import { getCustomerToken } from "@/lib/api/customer";

const schema = z.object({
  label: z.string().trim().max(100),
  phone: z.string().trim().min(1).max(50),
  line: z.string().trim().min(1).max(250),
  city: z.string().trim().min(1).max(100),
  postal_code: z.string().trim().min(1).max(20),
  is_default: z.boolean(),
});
type AddressInput = z.infer<typeof schema>;
export type Address = Omit<AddressInput, "label"> & { id: number; label: string | null };

export async function saveAddress(id: number | null, input: AddressInput) {
  if (id !== null && (!Number.isSafeInteger(id) || id < 1)) return null;
  const token = await getCustomerToken();
  const parsed = schema.safeParse(input);
  if (!token || !parsed.success) return null;
  try {
    const { data } = await apiRequest<ApiData<Address>>(id ? `account/addresses/${id}` : "account/addresses", {
      token, method: id ? "PUT" : "POST", body: { ...parsed.data, label: parsed.data.label || null },
    });
    revalidatePath("/[locale]/account/addresses", "page");
    return data;
  } catch {
    return null;
  }
}

export async function deleteAddress(id: number) {
  const token = await getCustomerToken();
  if (!token || !Number.isSafeInteger(id) || id < 1) return false;
  try {
    await apiRequest(`account/addresses/${id}`, { token, method: "DELETE" });
    revalidatePath("/[locale]/account/addresses", "page");
    return true;
  } catch {
    return false;
  }
}
