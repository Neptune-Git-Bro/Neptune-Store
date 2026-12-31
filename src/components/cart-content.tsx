"use client";

import Link from "next/link";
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
        <span className="cart-empty-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 8h14l1 12H4L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg></span>
        <h2>Your cart is waiting.</h2>
        <p>Explore the marketplace and add something you love.</p>
        <Link className="primary-button" href="/#shop">Explore products</Link>
      </div>
    );
  }

  return (
    <div className="cart-layout">
      <div className="cart-items">
        {items.map((item) => {
          const product = item.product;
          return (
            <article className="cart-item" key={product.id}>
              <div className={`cart-item-art ${product.tone}`} aria-hidden="true" style={product.imageUrl ? { backgroundImage: `url("${product.imageUrl}")`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}>
                {!product.imageUrl && product.icon}
              </div>
              <div className="cart-item-details">
                <span className="product-category">{product.category}</span>
                <h2><Link href={`/products/${product.id}`}>{product.name}</Link></h2>
                <span className="cart-seller">Sold by {product.sellerName}</span>
                <strong>{formatPrice(product.priceKobo)}</strong>
                <button className="remove-item" onClick={() => void removeItem(product.id)} type="button">Remove</button>
              </div>
              <div className="quantity-control" aria-label={`Quantity for ${product.name}`}>
                <button
                  aria-label="Decrease quantity"
                  disabled={item.quantity <= 1}
                  onClick={() => void updateQuantity(product.id, item.quantity - 1)}
                  type="button"
                >−</button>
                <span>{item.quantity}</span>
                <button
                  aria-label="Increase quantity"
                  disabled={item.quantity >= product.stockQuantity}
                  onClick={() => void updateQuantity(product.id, item.quantity + 1)}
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
        <Link className="primary-button checkout-button" href="/checkout">
          Continue to checkout
        </Link>
        <p>Secure payment is handled by Paystack. Delivery is currently waived.</p>
      </aside>
    </div>
  );
}
