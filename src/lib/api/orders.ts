import { apiOrNull, apiRequest, type ApiData, type ApiPage } from "./client";

type OrderItem = {
  id: number;
  product_name: string;
  image_url?: string | null;
  variant_label: string | null;
  sku: string;
  unit_price: number;
  quantity: number;
  line_total: number;
};

type Order = {
  number: string;
  status_label: string;
  total: number;
  created_at: string;
  items?: OrderItem[];
};

type OrderDetails = Order & {
  payment_method: "cod" | "card";
  payment_status: "unpaid" | "pending" | "paid" | "failed";
  customer: { name: string; email: string; phone: string };
  shipping_address: { street: string; city: string; postal_code: string };
  subtotal: number;
  shipping_fee: number;
  items: OrderItem[];
};

export function getOrders(token: string, page: number) {
  return apiRequest<ApiPage<Order>>("account/orders", { token, query: { page } });
}

export async function getOrder(number: string, token: string) {
  const response = await apiOrNull(
    apiRequest<ApiData<OrderDetails>>(`account/orders/${encodeURIComponent(number)}`, { token }),
  );
  return response?.data ?? null;
}

export async function getTrackedOrder(
  number: string,
  { token, email }: { token?: string; email?: string },
) {
  if (!token && !email) return null;

  const response = await apiOrNull(
    apiRequest<ApiData<OrderDetails>>(`orders/${encodeURIComponent(number)}`, {
      token,
      query: { email },
    }),
  );
  return response?.data ?? null;
}
