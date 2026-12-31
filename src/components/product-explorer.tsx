"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { categories } from "@/lib/products";
import { formatPrice } from "@/lib/format-price";
import { SaveProductButton } from "@/components/saved-products";
import type { Product } from "@/types/product";

type SortMode = "featured" | "newest" | "price-low" | "price-high";

export function ProductExplorer({ products }: { products: Product[] }) {
  const [selectedCategory, setSelectedCategory] = useState("All products");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortMode>("featured");
  const [minimum, setMinimum] = useState("");
  const [maximum, setMaximum] = useState("");

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    const minKobo = minimum.trim() ? Number(minimum) * 100 : null;
    const maxKobo = maximum.trim() ? Number(maximum) * 100 : null;
    const filtered = products.filter((product) => {
      const matchesCategory = selectedCategory === "All products" || product.category === selectedCategory;
      const matchesSearch = !query || [product.name, product.category, product.sellerName, product.description].some((value) => value.toLowerCase().includes(query));
      const matchesMinimum = minKobo === null || (Number.isFinite(minKobo) && product.priceKobo >= minKobo);
      const matchesMaximum = maxKobo === null || (Number.isFinite(maxKobo) && product.priceKobo <= maxKobo);
      return matchesCategory && matchesSearch && matchesMinimum && matchesMaximum;
    });
    if (sort === "price-low") filtered.sort((a, b) => a.priceKobo - b.priceKobo);
    if (sort === "price-high") filtered.sort((a, b) => b.priceKobo - a.priceKobo);
    if (sort === "newest") filtered.sort((a, b) => b.id - a.id);
    return filtered;
  }, [products, selectedCategory, search, sort, minimum, maximum]);

  function resetFilters() {
    setSelectedCategory("All products");
    setSearch("");
    setSort("featured");
    setMinimum("");
    setMaximum("");
  }

  return (
    <>
      <div className="catalogue-toolbar">
        <label className="catalogue-search"><span className="sr-only">Search products</span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products, categories or sellers" /></label>
        <label className="catalogue-sort"><span>Sort by</span><select value={sort} onChange={(event) => setSort(event.target.value as SortMode)}><option value="featured">Featured</option><option value="newest">Newest</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label>
      </div>

      <div className="catalogue-filter-row">
        <div className="category-list" id="categories">
          {categories.map((category) => (
            <button className={selectedCategory === category ? "category-chip selected" : "category-chip"} key={category} onClick={() => setSelectedCategory(category)} type="button" aria-pressed={selectedCategory === category}>{category}</button>
          ))}
        </div>
        <div className="price-filter">
          <span>Price (₦)</span>
          <input aria-label="Minimum price in naira" inputMode="numeric" type="number" min="0" placeholder="Min" value={minimum} onChange={(event) => setMinimum(event.target.value)} />
          <input aria-label="Maximum price in naira" inputMode="numeric" type="number" min="0" placeholder="Max" value={maximum} onChange={(event) => setMaximum(event.target.value)} />
        </div>
      </div>

      <div className="catalogue-results-line"><span>{visibleProducts.length} {visibleProducts.length === 1 ? "product" : "products"} found</span>{(search || minimum || maximum || selectedCategory !== "All products" || sort !== "featured") && <button type="button" onClick={resetFilters}>Clear filters</button>}</div>

      {visibleProducts.length ? <div className="product-grid">
        {visibleProducts.map((product) => (
          <article className="product-card" key={product.id}>
            <div className="product-card-visual">
              <Link className={`product-art ${product.tone}`} href={`/products/${product.id}`} aria-label={`View ${product.name}`} style={product.imageUrl ? { backgroundImage: `url("${product.imageUrl}")`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}>
                {product.badge && <span className="product-badge">{product.badge}</span>}
                {!product.imageUrl && <span className="product-emoji">{product.icon}</span>}
              </Link>
              <SaveProductButton productId={product.id} />
            </div>
            <div className="product-info">
              <div className="product-category">{product.category}</div>
              <h3><Link className="product-title-link" href={`/products/${product.id}`}>{product.name}</Link></h3>
              <div className="catalogue-seller">Sold by <Link href={`/store/${encodeURIComponent(product.sellerSlug)}`}>{product.sellerName}</Link></div>
              <div className="rating"><span>★</span> {product.rating} <small>({product.reviews} reviews)</small></div>
              <div className="price-row"><strong>{formatPrice(product.priceKobo)}</strong>{product.oldPriceKobo !== undefined && <del>{formatPrice(product.oldPriceKobo)}</del>}</div>
              <div className={product.stockQuantity > 0 ? "catalogue-stock" : "catalogue-stock out"}>{product.stockQuantity > 0 ? "In stock" : "Out of stock"}</div>
            </div>
          </article>
        ))}
      </div> : <div className="catalogue-empty"><h3>No matching products</h3><p>Try another search or remove one of your filters.</p><button className="primary-button" type="button" onClick={resetFilters}>Clear filters</button></div>}
    </>
  );
}
