import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { SaveProductButton } from "@/components/saved-products";
import { CartLink } from "@/components/cart-link";
import { formatPrice } from "@/lib/format-price";
import { getProductFromDatabase } from "@/lib/product-records";

export const dynamic = "force-dynamic";

type ProductPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id)) notFound();

  const product = await getProductFromDatabase(id);
  if (!product) notFound();

  return (
    <main>
      <div className="announcement">Discover independent sellers on Neptune Store.</div>
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Neptune Store home">
          <span className="brand-mark">N</span>
          <span>Neptune<span className="brand-light"> Store</span></span>
        </Link>
        <div className="header-actions">
          <CartLink />
          <Link className="sign-in" href="/#shop">Back to marketplace</Link>
        </div>
      </header>

      <section className="product-detail">
        <div className={`product-detail-art ${product.tone}`} style={product.imageUrl ? { backgroundImage: `url("${product.imageUrl}")`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}>
          {product.badge && <span className="product-badge">{product.badge}</span>}
          {!product.imageUrl && <span aria-hidden="true">{product.icon}</span>}
        </div>
        <div className="product-detail-copy">
          <div className="eyebrow">{product.category.toUpperCase()}</div>
          <h1>{product.name}</h1>
          <div className="detail-rating"><span>★</span> {product.rating} ({product.reviews} reviews)</div>
          <div className="detail-price">
            <strong>{formatPrice(product.priceKobo)}</strong>
            {product.oldPriceKobo !== undefined && <del>{formatPrice(product.oldPriceKobo)}</del>}
          </div>
          <p className="detail-description">{product.description}</p>
          <div className="seller-panel">
            <span className="seller-label">SOLD BY</span>
            <strong><Link href={`/store/${encodeURIComponent(product.sellerSlug)}`}>{product.sellerName}</Link></strong>
            <span className="stock-status">
              {product.stockQuantity > 0 ? `${product.stockQuantity} available` : "Currently out of stock"}
            </span>
          </div>
          <div className="product-detail-actions"><AddToCartButton productId={product.id} disabled={product.stockQuantity < 1} /><SaveProductButton productId={product.id} /></div>
          <p className="demo-notice">Your cart is saved securely in the Neptune Store database and linked to this browser.</p>
          <Link className="text-link detail-continue-link" href="/#shop">Continue shopping</Link>
        </div>
      </section>
    </main>
  );
}
