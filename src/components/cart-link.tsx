"use client";

import Link from "next/link";
import { useCart } from "@/components/cart-provider";

export function CartLink() {
  const { totalItems, hydrated } = useCart();
  const count=hydrated?totalItems:0;
  return <Link className="cart-link" href="/cart" aria-label={`Shopping bag, ${count} items`}>
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5.5 8.5h13l1 12h-15l1-12Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></svg>
    <span className="cart-link-label">Bag</span>
    {count>0&&<span className="cart-count">{count>99?"99+":count}</span>}
  </Link>;
}
