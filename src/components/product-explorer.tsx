"use client";

import { useState } from "react";
import Link from "next/link";
import { categories, products } from "@/lib/products";
import { formatPrice } from "@/lib/format-price";

export function ProductExplorer() {
  const [selectedCategory, setSelectedCategory] = useState("All products");

  const visibleProducts =
    selectedCategory === "All products"
      ? products
      : products.filter((product) => product.category === selectedCategory);

  return (
    <>
      <div className="category-list" id="categories">
        {categories.map((category) => (
          <button
            className={
              selectedCategory === category
                ? "category-chip selected"
                : "category-chip"
            }
            key={category}
            onClick={() => setSelectedCategory(category)}
            type="button"
            aria-pressed={selectedCategory === category}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="product-grid">
        {visibleProducts.map((product) => (
          <article className="product-card" key={product.id}>
            <div className={`product-art ${product.tone}`}>
              {product.badge && (
                <span className="product-badge">{product.badge}</span>
              )}
              <button
                className="favourite"
                aria-label={`Save ${product.name}`}
                type="button"
              >
                ♡
              </button>
              <span className="product-emoji">{product.icon}</span>
            </div>
            <div className="product-info">
              <div className="product-category">{product.category}</div>
              <h3><Link className="product-title-link" href={`/products/${product.id}`}>{product.name}</Link></h3>
              <div className="rating">
                <span>★</span> {product.rating}{" "}
                <small>({product.reviews} reviews)</small>
              </div>
              <div className="price-row">
                <strong>{formatPrice(product.priceKobo)}</strong>
                {product.oldPriceKobo !== undefined && (
                  <del>{formatPrice(product.oldPriceKobo)}</del>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      {visibleProducts.length === 0 && (
        <p className="empty-products">No products in this category yet.</p>
      )}
    </>
  );
}
