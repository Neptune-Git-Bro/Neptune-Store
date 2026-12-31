"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from "react";
import type { CartItem } from "@/types/cart";

type CartContextValue = {
  items: CartItem[];
  totalItems: number;
  subtotalKobo: number;
  hydrated: boolean;
  addItem: (productId: number, quantity?: number) => Promise<boolean>;
  updateQuantity: (productId: number, quantity: number) => Promise<void>;
  removeItem: (productId: number) => Promise<void>;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

type CartResponse = { items: CartItem[] };

async function readCart(): Promise<CartItem[]> {
  const response = await fetch("/api/cart", { cache: "no-store" });
  if (!response.ok) throw new Error("Unable to load cart");
  const data = (await response.json()) as CartResponse;
  return data.items;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    void readCart()
      .then((cartItems) => {
        if (active) setItems(cartItems);
      })
      .catch(() => {
        if (active) setItems([]);
      })
      .finally(() => {
        if (active) setHydrated(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const addItem = useCallback(async (productId: number, quantity = 1) => {
    try {
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity })
      });
      if (!response.ok) return false;
      const data = (await response.json()) as CartResponse;
      setItems(data.items);
      return true;
    } catch {
      return false;
    }
  }, []);

  const updateQuantity = useCallback(async (productId: number, quantity: number) => {
    try {
      if (quantity <= 0) {
        await removeItemRequest(productId, setItems);
        return;
      }
      const response = await fetch(`/api/cart/${productId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity })
      });
      if (response.ok) {
        const data = (await response.json()) as CartResponse;
        setItems(data.items);
      }
    } catch {
      return;
    }
  }, []);

  const removeItem = useCallback(async (productId: number) => {
    await removeItemRequest(productId, setItems);
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const value = useMemo(() => {
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotalKobo = items.reduce(
      (sum, item) => sum + item.product.priceKobo * item.quantity,
      0
    );

    return {
      items,
      totalItems,
      subtotalKobo,
      hydrated,
      addItem,
      updateQuantity,
      removeItem,
      clearCart
    };
  }, [items, hydrated, addItem, updateQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

async function removeItemRequest(
  productId: number,
  setItems: (items: CartItem[]) => void
) {
  try {
    const response = await fetch("/api/cart", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId })
    });
    if (response.ok) {
      const data = (await response.json()) as CartResponse;
      setItems(data.items);
    }
  } catch {
    return;
  }
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside CartProvider.");
  }
  return context;
}
