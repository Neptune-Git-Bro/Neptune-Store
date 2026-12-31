import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { CartLink } from "@/components/cart-link";
import { formatPrice } from "@/lib/format-price";
import { products } from "@/lib/products";

type ProductPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const productId = Number(id);

  if (!Number.isSafeInteger(productId) || productId < 1) {
    notFound();
  }

  const product = products.find((item) => item.id === productId);

  if (!product) {
    notFound();
  }

  return (
    <main>
      <div className="announcement">Discover independent sellers on MarketHub.</div>
      <header className="site-header">
        <Link className="brand" href="/" aria-label="MarketHub home">
          <span className="brand-mark">M</span>
          <span>market<span className="brand-light">hub</span></span>
        </Link>
        <div className="header-actions">
          <CartLink />
          <Link className="sign-in" href="/#shop">← Back to marketplace</Link>
        </div>
      </header>

      <section className="product-detail">
        <div className={`product-detail-art ${product.tone}`}>
          {product.badge && <span className="product-badge">{product.badge}</span>}
          <span aria-hidden="true">{product.icon}</span>
        </div>

        <div className="product-detail-copy">
          <div className="eyebrow">{product.category.toUpperCase()}</div>
          <h1>{product.name}</h1>
          <div className="detail-rating">
            <span>★</span> {product.rating} ({product.reviews} reviews)
          </div>
          <div className="detail-price">
            <strong>{formatPrice(product.priceKobo)}</strong>
            {product.oldPriceKobo !== undefined && <del>{formatPrice(product.oldPriceKobo)}</del>}
          </div>
          <p className="detail-description">{product.description}</p>
          <div className="seller-panel">
            <span className="seller-label">SOLD BY</span>
            <strong>{product.sellerName}</strong>
            <span className="stock-status">
              {product.stockQuantity > 0
                ? `${product.stockQuantity} available in this demo catalogue`
                : "Currently out of stock"}
            </span>
          </div>
          <AddToCartButton productId={product.id} disabled={product.stockQuantity < 1} />
          <p className="demo-notice">
            Cart items are currently saved on this device. Checkout and live stock validation will be connected to the server database next.
          </p>
          <Link className="text-link detail-continue-link" href="/#shop">Continue shopping →</Link>
        </div>
      </section>
    </main>
  );
}
