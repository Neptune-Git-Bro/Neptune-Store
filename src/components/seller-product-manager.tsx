"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { formatPrice } from "@/lib/format-price";

type SellerProduct = {
  id: string;
  name: string;
  description: string;
  category: string;
  price_kobo: number;
  stock_quantity: number;
  status: "draft" | "active" | "archived";
  image_url: string | null;
};

const categories = ["Electronics", "Fashion", "Home & Living", "Beauty", "Sports"];

const emptyForm = {
  name: "",
  description: "",
  category: "Electronics",
  priceNaira: "",
  stockQuantity: "1",
  imageUrl: ""
};

export function SellerProductManager() {
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/seller/products", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load products.");
      setProducts(data.products || []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load products.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => { void loadProducts(); }, 0);
    return () => window.clearTimeout(timeout);
  }, [loadProducts]);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  function startEditing(product: SellerProduct) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description,
      category: product.category,
      priceNaira: (product.price_kobo / 100).toFixed(2),
      stockQuantity: String(product.stock_quantity),
      imageUrl: product.image_url || ""
    });
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch(editingId ? `/api/seller/products/${editingId}` : "/api/seller/products", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          priceNaira: Number(form.priceNaira),
          stockQuantity: Number(form.stockQuantity)
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save product.");
      setMessage(data.message || "Product saved.");
      resetForm();
      await loadProducts();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save product.");
    } finally {
      setSaving(false);
    }
  }

  async function archiveProduct(id: string) {
    if (!window.confirm("Archive this product? It will no longer appear in the marketplace.")) return;
    setError("");
    setMessage("");
    try {
      const response = await fetch(`/api/seller/products/${id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not archive product.");
      setMessage(data.message || "Product archived.");
      await loadProducts();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not archive product.");
    }
  }

  return (
    <section className="seller-manager">
      <div className="seller-manager-heading">
        <div><div className="eyebrow">YOUR CATALOGUE</div><h2>{editingId ? "Edit product" : "Add a product"}</h2><p>Create and manage the products listed in your store.</p></div>
      </div>
      {message && <p className="form-success" role="status">{message}</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      <form className="seller-product-form" onSubmit={submitForm}>
        <label>Product name<input required minLength={3} maxLength={100} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Example: Wireless headphones" /></label>
        <label>Category<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
        <label>Price in naira<input required type="number" min="0.01" step="0.01" value={form.priceNaira} onChange={(event) => setForm({ ...form, priceNaira: event.target.value })} placeholder="25000" /></label>
        <label>Available stock<input required type="number" min="0" max="1000000" step="1" value={form.stockQuantity} onChange={(event) => setForm({ ...form, stockQuantity: event.target.value })} /></label>
        <label className="seller-form-wide">Description<textarea required minLength={10} maxLength={2000} rows={4} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Describe the product clearly for shoppers." /></label>
        <label className="seller-form-wide">Product image URL <span className="seller-field-hint">Optional. Use a public HTTPS image link.</span><input type="url" value={form.imageUrl} onChange={(event) => setForm({ ...form, imageUrl: event.target.value })} placeholder="https://example.com/product.jpg" /></label>
        <div className="seller-form-actions"><button className="primary-button" type="submit" disabled={saving}>{saving ? "Saving..." : editingId ? "Save changes" : "Add product"}</button>{editingId && <button className="seller-cancel-button" type="button" onClick={resetForm}>Cancel editing</button>}</div>
      </form>

      <div className="seller-product-list-heading"><div><h2>Your products</h2><p>{products.filter((product) => product.status !== "archived").length} current listings</p></div></div>
      {loading ? <p className="seller-empty-state">Loading your products...</p> : products.length === 0 ? <div className="seller-empty-state"><strong>Your catalogue is empty.</strong><span>Add your first product using the form above.</span></div> : (
        <div className="seller-product-list">
          {products.map((product) => (
            <article className="seller-product-row" key={product.id}>
              <div className="seller-product-thumb" role={product.image_url ? "img" : undefined} aria-label={product.image_url ? product.name : undefined} style={product.image_url ? { backgroundImage: `url("${product.image_url}")` } : undefined}>{!product.image_url && <span>◇</span>}</div>
              <div className="seller-product-details"><strong>{product.name}</strong><span>{product.category} · {formatPrice(product.price_kobo)}</span><small>{product.stock_quantity} in stock · {product.status}</small></div>
              {product.status !== "archived" && <div className="seller-product-actions"><button type="button" onClick={() => startEditing(product)}>Edit</button><button type="button" className="seller-archive-button" onClick={() => void archiveProduct(product.id)}>Archive</button></div>}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
