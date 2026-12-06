"use client";

/** Loads cart + wishlist from Server Actions once on mount (shared Zustand for header/cards/drawer). */
import { useSession } from "next-auth/react";
import { useLocale } from "next-intl";
import { useEffect } from "react";
import { useWishlistStore } from "@/store/wishlistStore";
import { useCartStore } from "@/store/cartStore";

export default function StoreProvider({ children }: { children: React.ReactNode }) {
  const { status } = useSession();
  const locale = useLocale();
  const loadWishlist = useWishlistStore((s) => s.loadWishlist);
  const loadCart = useCartStore((s) => s.loadCart);

  useEffect(() => {
    if (status === "loading") return;
    void loadCart().then(loadWishlist);
  }, [loadWishlist, loadCart, status, locale]);

  return <>{children}</>;
}
