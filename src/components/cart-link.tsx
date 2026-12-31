"use client";

import Link from "next/link";
import { useCart } from "@/components/cart-provider";

export function CartLink() {
  const { totalItems, hydrated } = useCart();

  return (
    <Link className="cart-link" href="/cart" aria-label={`Shopping cart, ${totalItems} items`}>
      <span aria-hidden="true">♧</span>
      <span>Cart</span>
      <span className="cart-count">{hydrated ? totalItems : 0}</span>
    </Link>
  );
}
