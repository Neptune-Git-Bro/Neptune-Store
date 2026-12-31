"use client";

import { useState } from "react";
import { useCart } from "@/components/cart-provider";

export function AddToCartButton({
  productId,
  disabled = false
}: {
  productId: number;
  disabled?: boolean;
}) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  function handleAdd() {
    if (addItem(productId)) {
      setAdded(true);
      window.setTimeout(() => setAdded(false), 1600);
    }
  }

  return (
    <button
      className="primary-button add-to-cart-button"
      disabled={disabled}
      onClick={handleAdd}
      type="button"
    >
      {disabled ? "Out of stock" : added ? "Added to cart ✓" : "Add to cart"}
    </button>
  );
}
