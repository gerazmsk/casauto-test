"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart-store";

export function CartLink() {
  const { ids } = useCart();
  return (
    <Link
      href="/cart"
      className="relative inline-flex size-11 items-center justify-center rounded-lg border border-navy/15 bg-white text-navy hover:bg-muted"
      aria-label={ids.length === 0 ? "Cart" : `Cart, ${ids.length} vehicles`}
    >
      <ShoppingBag className="size-4" aria-hidden />
      {ids.length > 0 ? (
        <span className="absolute top-1 right-1 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-white">
          {ids.length}
        </span>
      ) : null}
    </Link>
  );
}
