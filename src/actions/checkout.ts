"use server";

import { apiErrorMessage, type ApiData } from "@/lib/api/client";
import { customerRequest } from "@/lib/api/customer";
import { checkoutSchema, type CheckoutFormValues } from "@/lib/validation/checkout.schema";

type Quote = { shipping: { fee: number } | null; total: number; cities: string[] };

export async function checkoutQuoteAction(city?: string) {
  try {
    return (await customerRequest<ApiData<Quote>>("checkout", { query: { city } })).data;
  } catch {
    return null;
  }
}

export type CheckoutActionResult =
  | { ok: true; orderId: string; paymentUrl: string | null }
  | { ok: false; error: string };

export async function checkoutAction(data: CheckoutFormValues): Promise<CheckoutActionResult> {
  const parsed = checkoutSchema.safeParse(data);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid form data" };

  const values = parsed.data;
  try {
    const order = await customerRequest<ApiData<{ number: string }> & { payment_url: string | null }>("checkout", {
      method: "POST",
      body: {
        name: `${values.firstName} ${values.lastName}`,
        email: values.email,
        phone: values.phone,
        street: values.address,
        city: values.city,
        postal_code: values.postalCode,
        payment_method: values.paymentMethod,
      },
    });
    return { ok: true, orderId: order.data.number, paymentUrl: order.payment_url };
  } catch (error) {
    return { ok: false, error: apiErrorMessage(error, "Could not place your order. Please try again.") };
  }
}
