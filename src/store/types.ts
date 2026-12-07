export type CartItem = {
  id: string;
  product_id: string;
  name: string;
  price_egp: number;
  image_url: string | null;
  quantity: number;
  slug?: string;
  variant_id?: string;
};

export type WishlistItem = {
  id: string;
  product_id: string;
  name: string;
  price_egp: number;
  image_url: string | null;
  slug?: string;
  category?: string | null;
  category_id?: string | null;
  is_featured?: boolean;
  is_best_seller?: boolean;
  created_at?: string;
};
