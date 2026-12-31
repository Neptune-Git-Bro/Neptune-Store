import Link from "next/link";
import { notFound } from "next/navigation";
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
      <div className="announcement">
        Discover independent sellers on MarketHub.
      </div>
      <header className="site-header">
        <Link className="brand" href="/" aria-label="MarketHub home">
          <span className="brand-mark">M</span>
          <span>market<span className="brand-light">hub</span></span>
        </Link>
        <Link className="sign-in" href="/#shop">← Back to marketplace</Link>
      </header>

      <section className="product-detail">
        <div className={`product-detail-art ${product.tone}`}>
          {product.badge && (
            <span className="product-badge">{product.badge}</span>
          )}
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
            {product.oldPriceKobo !== undefined && (
              <del>{formatPrice(product.oldPriceKobo)}</del>
            )}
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
          <p className="demo-notice">
            This is a sample product page. Cart, checkout and real stock
            management will be connected when we build the backend.
          </p>
          <Link className="primary-button detail-back-button" href="/#shop">
            Continue shopping <span>→</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
