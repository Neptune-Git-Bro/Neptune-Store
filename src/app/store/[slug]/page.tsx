import Link from "next/link";
import { notFound } from "next/navigation";
import { getDatabase } from "@/lib/d1";
import { formatPrice } from "@/lib/format-price";

export const dynamic = "force-dynamic";

type StoreProduct = {
  id: string;
  name: string;
  category: string;
  description: string;
  price_kobo: number;
  stock_quantity: number;
  image_url: string | null;
};

export default async function PublicStorePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const db = getDatabase();
  const seller = await db.prepare(
    "SELECT id,display_name,slug FROM sellers WHERE slug=? AND status='active' LIMIT 1"
  ).bind(slug).first<{ id: string; display_name: string; slug: string }>();

  if (!seller) notFound();

  const { results } = await db.prepare(`
    SELECT id,name,category,description,price_kobo,stock_quantity,image_url
    FROM products
    WHERE seller_id=? AND status='active' AND stock_quantity>0
    ORDER BY created_at DESC
  `).bind(seller.id).all<StoreProduct>();

  return (
    <main className="public-store-page">
      <div className="announcement">Discover independent sellers on Neptune Store.</div>
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Neptune Store home">
          <span className="brand-mark">N</span>
          <span>Neptune<span className="brand-light"> Store</span></span>
        </Link>
        <Link className="sign-in" href="/#shop">Explore marketplace</Link>
      </header>
      <section className="public-store-hero">
        <div className="eyebrow">INDEPENDENT SELLER</div>
        <h1>{seller.display_name}</h1>
        <p>Shop products from {seller.display_name} on Neptune Store.</p>
        <span>{results.length} {results.length === 1 ? "product" : "products"} available</span>
      </section>
      <section className="public-store-products">
        <div className="section-heading">
          <div><div className="eyebrow">THE COLLECTION</div><h2>Products from this store</h2></div>
        </div>
        {results.length ? (
          <div className="public-store-grid">
            {results.map((product) => (
              <article className="product-card" key={product.id}>
                <Link className="public-store-product-image" href={`/products/${product.id}`} style={product.image_url ? { backgroundImage: `url("${product.image_url}")` } : undefined}>
                  {!product.image_url && <span>◇</span>}
                </Link>
                <div className="product-info">
                  <div className="product-category">{product.category}</div>
                  <h3><Link className="product-title-link" href={`/products/${product.id}`}>{product.name}</Link></h3>
                  <p className="public-store-description">{product.description}</p>
                  <div className="price-row"><strong>{formatPrice(product.price_kobo)}</strong></div>
                  <div className="catalogue-stock">{product.stock_quantity} available</div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="catalogue-empty"><h3>No products available yet</h3><p>This seller has not published any available products.</p><Link className="primary-button" href="/#shop">Browse marketplace</Link></div>
        )}
      </section>
    </main>
  );
}
