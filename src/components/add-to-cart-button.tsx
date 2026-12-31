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
  const [loading, setLoading] = useState(false);

  async function handleAdd() {
    setLoading(true);
    const success = await addItem(productId);
    setLoading(false);
    if (success) {
      setAdded(true);
      window.setTimeout(() => setAdded(false), 1600);
    }
  }

  return (
    <button
      className="primary-button add-to-cart-button"
      disabled={disabled || loading}
      onClick={() => void handleAdd()}
      type="button"
    >
      {disabled ? "Out of stock" : loading ? "Adding..." : added ? "Added to cart ✓" : "Add to cart"}
    </button>
  );
}
