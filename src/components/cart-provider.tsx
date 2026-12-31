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
import { products } from "@/lib/products";
import type { CartItem } from "@/types/cart";

type CartContextValue = {
  items: CartItem[];
  totalItems: number;
  subtotalKobo: number;
  hydrated: boolean;
  addItem: (productId: number, quantity?: number) => boolean;
  updateQuantity: (productId: number, quantity: number) => void;
  removeItem: (productId: number) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "markethub-cart-v1";

function isValidCart(value: unknown): value is CartItem[] {
  if (!Array.isArray(value)) return false;

  return value.every((item) =>
    typeof item === "object" &&
    item !== null &&
    Number.isSafeInteger(item.productId) &&
    Number.isSafeInteger(item.quantity) &&
    item.quantity >= 1 &&
    item.quantity <= 99
  );
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (isValidCart(parsed)) {
          const availableItems = parsed.filter((item) =>
            products.some((product) => product.id === item.productId)
          );
          setItems(availableItems);
        }
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [hydrated, items]);

  const addItem = useCallback((productId: number, quantity = 1) => {
    const product = products.find((item) => item.id === productId);
    if (!product || product.stockQuantity < 1 || quantity < 1) return false;

    setItems((current) => {
      const existing = current.find((item) => item.productId === productId);
      const nextQuantity = Math.min(
        product.stockQuantity,
        (existing?.quantity ?? 0) + quantity
      );

      if (existing) {
        return current.map((item) =>
          item.productId === productId
            ? { ...item, quantity: nextQuantity }
            : item
        );
      }

      return [...current, { productId, quantity: Math.min(quantity, product.stockQuantity) }];
    });

    return true;
  }, []);

  const updateQuantity = useCallback((productId: number, quantity: number) => {
    const product = products.find((item) => item.id === productId);
    if (!product) return;

    if (quantity <= 0) {
      setItems((current) => current.filter((item) => item.productId !== productId));
      return;
    }

    setItems((current) =>
      current.map((item) =>
        item.productId === productId
          ? { ...item, quantity: Math.min(quantity, product.stockQuantity, 99) }
          : item
      )
    );
  }, []);

  const removeItem = useCallback((productId: number) => {
    setItems((current) => current.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const value = useMemo(() => {
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotalKobo = items.reduce((sum, item) => {
      const product = products.find((entry) => entry.id === item.productId);
      return sum + (product ? product.priceKobo * item.quantity : 0);
    }, 0);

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

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside CartProvider.");
  }
  return context;
}
