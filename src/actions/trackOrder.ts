"use server";

import { z } from "zod";
import { apiErrorMessage } from "@/lib/api/client";
import { getTrackedOrder } from "@/lib/api/orders";

export type TrackingResult = {
  error?: string;
  order?: { number: string; status: string; paymentStatus: string; total: number };
};

const tracking = z.object({
  number: z.string().trim().min(1).max(100).regex(/^[a-z0-9-]+$/i),
  email: z.string().trim().email(),
});

export async function trackOrder(_: TrackingResult, form: FormData): Promise<TrackingResult> {
  const parsed = tracking.safeParse({ number: form.get("number"), email: form.get("email") });
  if (!parsed.success) return { error: "Check your order number and email." };
  try {
    const order = await getTrackedOrder(parsed.data.number, { email: parsed.data.email });
    if (!order) return { error: "Order not found." };
    return { order: { number: order.number, status: order.status_label, paymentStatus: order.payment_status, total: order.total } };
  } catch (error) {
    return { error: apiErrorMessage(error, "Could not look up the order. Please try again.") };
  }
}
