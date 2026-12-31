"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Product } from "@/types/product";
import { formatPrice } from "@/lib/format-price";

const STORAGE_KEY = "neptune_saved_products";

function readSavedIds(): number[] {
  try {
    const value = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]") as unknown;
    return Array.isArray(value) ? value.filter((id): id is number => Number.isInteger(id)) : [];
  } catch {
    return [];
  }
}

export function SaveProductButton({ productId }: { productId: number }) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSaved(readSavedIds().includes(productId));
  }, [productId]);

  function toggleSaved() {
    const ids = readSavedIds();
    const next = ids.includes(productId) ? ids.filter((id) => id !== productId) : [...ids, productId];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setSaved(next.includes(productId));
    window.dispatchEvent(new Event("neptune:saved-products"));
  }

  return (
    <button
      className={`save-product-button${saved ? " is-saved" : ""}`}
      type="button"
      onClick={toggleSaved}
      aria-pressed={saved}
      aria-label={saved ? "Remove from saved products" : "Save product"}
      title={saved ? "Remove from saved products" : "Save product"}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 8.7c0 5.1-8.8 11-8.8 11s-8.8-5.9-8.8-11a4.7 4.7 0 0 1 8.8-2.2 4.7 4.7 0 0 1 8.8 2.2Z" /></svg>
    </button>
  );
}

export function SavedProductsList() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch("/api/products", { cache: "no-store" });
        if (!response.ok) throw new Error("Saved products could not be loaded.");
        const data = await response.json() as { products?: Product[] };
        const ids = readSavedIds();
        if (active) setProducts((data.products ?? []).filter((product) => ids.includes(product.id)));
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Saved products could not be loaded.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    const refresh = () => void load();
    window.addEventListener("neptune:saved-products", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      active = false;
      window.removeEventListener("neptune:saved-products", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  return (
    <section className="saved-products-panel">
      <div className="saved-products-heading"><div><span className="eyebrow">YOUR COLLECTION</span><h2>Saved products</h2><p>Keep the things you want to come back to in one place.</p></div><Link className="text-link" href="/#shop">Explore marketplace</Link></div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading ? <p className="saved-products-empty">Loading saved products...</p> : products.length === 0 ? (
        <div className="saved-products-empty"><h3>No saved products yet</h3><p>Tap the heart on a product to keep it here for later.</p><Link className="primary-button" href="/#shop">Find something good</Link></div>
      ) : (
        <div className="product-grid saved-products-grid">
          {products.map((product) => (
            <article className="product-card" key={product.id}>
              <Link className={`product-art ${product.tone}`} href={`/products/${product.id}`} style={product.imageUrl ? { backgroundImage: `url("${product.imageUrl}")`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}>
                {!product.imageUrl && <span className="product-emoji">{product.icon}</span>}
              </Link>
              <div className="product-info"><div className="product-category">{product.category}</div><h3><Link className="product-title-link" href={`/products/${product.id}`}>{product.name}</Link></h3><div className="saved-product-seller">Sold by {product.sellerName}</div><div className="price-row"><strong>{formatPrice(product.priceKobo)}</strong></div><SaveProductButton productId={product.id} /></div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
