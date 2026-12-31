"use client";

import Link from "next/link";
import { products } from "@/lib/products";
import { formatPrice } from "@/lib/format-price";
import { useCart } from "@/components/cart-provider";

export function CartContent() {
  const { items, subtotalKobo, hydrated, updateQuantity, removeItem } = useCart();

  if (!hydrated) {
    return <div className="cart-empty"><p>Loading your cart...</p></div>;
  }

  if (items.length === 0) {
    return (
      <div className="cart-empty">
        <span className="cart-empty-icon">♧</span>
        <h2>Your cart is waiting.</h2>
        <p>Explore the marketplace and add something you love.</p>
        <Link className="primary-button" href="/#shop">Explore products <span>→</span></Link>
      </div>
    );
  }

  return (
    <div className="cart-layout">
      <div className="cart-items">
        {items.map((item) => {
          const product = products.find((entry) => entry.id === item.productId);
          if (!product) return null;

          return (
            <article className="cart-item" key={product.id}>
              <div className={`cart-item-art ${product.tone}`} aria-hidden="true">
                {product.icon}
              </div>
              <div className="cart-item-details">
                <span className="product-category">{product.category}</span>
                <h2><Link href={`/products/${product.id}`}>{product.name}</Link></h2>
                <span className="cart-seller">Sold by {product.sellerName}</span>
                <strong>{formatPrice(product.priceKobo)}</strong>
                <button className="remove-item" onClick={() => removeItem(product.id)} type="button">Remove</button>
              </div>
              <div className="quantity-control" aria-label={`Quantity for ${product.name}`}>
                <button
                  aria-label="Decrease quantity"
                  disabled={item.quantity <= 1}
                  onClick={() => updateQuantity(product.id, item.quantity - 1)}
                  type="button"
                >−</button>
                <span>{item.quantity}</span>
                <button
                  aria-label="Increase quantity"
                  disabled={item.quantity >= product.stockQuantity}
                  onClick={() => updateQuantity(product.id, item.quantity + 1)}
                  type="button"
                >+</button>
              </div>
              <strong className="cart-line-total">{formatPrice(product.priceKobo * item.quantity)}</strong>
            </article>
          );
        })}
      </div>

      <aside className="cart-summary">
        <h2>Order summary</h2>
        <div><span>Subtotal</span><strong>{formatPrice(subtotalKobo)}</strong></div>
        <div><span>Delivery</span><span>Calculated at checkout</span></div>
        <div className="cart-total"><span>Total</span><strong>{formatPrice(subtotalKobo)}</strong></div>
        <button className="primary-button checkout-button" disabled type="button">
          Checkout coming next
        </button>
        <p>Delivery and payment will be calculated securely during checkout.</p>
      </aside>
    </div>
  );
}
