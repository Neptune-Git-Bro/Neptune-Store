type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  oldPrice?: number;
  rating: number;
  reviews: number;
  badge?: string;
  icon: string;
  tone: string;
};

const products: Product[] = [
  { id: 1, name: "Studio Wireless Headphones", category: "Electronics", price: 68500, oldPrice: 82000, rating: 4.8, reviews: 124, badge: "Bestseller", icon: "🎧", tone: "lavender" },
  { id: 2, name: "Everyday Classic Sneakers", category: "Fashion", price: 42000, rating: 4.7, reviews: 86, badge: "Popular", icon: "👟", tone: "sand" },
  { id: 3, name: "Minimal Ceramic Desk Lamp", category: "Home & Living", price: 28500, oldPrice: 35000, rating: 4.9, reviews: 52, icon: "💡", tone: "mint" },
  { id: 4, name: "Everyday Smart Watch", category: "Electronics", price: 79500, rating: 4.6, reviews: 203, icon: "⌚", tone: "blue" }
];

const categories = ["All products", "Electronics", "Fashion", "Home & Living", "Beauty", "Sports"];

function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0
  }).format(price);
}

export default function HomePage() {
  return (
    <main>
      <div className="announcement">A better way to shop independent. Discover something good today.</div>
      <header className="site-header">
        <a className="brand" href="#" aria-label="MarketHub home">
          <span className="brand-mark">M</span>
          <span>market<span className="brand-light">hub</span></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a className="active" href="#shop">Discover</a>
          <a href="#categories">Categories</a>
          <a href="#sell">Sell on MarketHub</a>
        </nav>
        <div className="header-actions">
          <button className="icon-button" aria-label="Search">⌕</button>
          <button className="icon-button" aria-label="Shopping bag">♧</button>
          <a className="sign-in" href="#signin">Sign in</a>
          <a className="header-cta" href="#signup">Get started <span>↗</span></a>
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> THE MARKETPLACE FOR EVERYDAY FINDS</div>
          <h1>Good finds.<br /><span>Great stories.</span></h1>
          <p>Discover thoughtful products from independent sellers. Find your next favourite thing, all in one place.</p>
          <div className="hero-actions">
            <a className="primary-button" href="#shop">Explore the marketplace <span>↗</span></a>
            <a className="text-link" href="#sell">I'm a seller <span>→</span></a>
          </div>
          <div className="hero-proof"><div className="avatar-stack"><i>J</i><i>A</i><i>K</i><i>+</i></div><span><strong>Local sellers,</strong> one happy marketplace.</span></div>
        </div>
        <div className="hero-art" aria-label="Featured shopping collection">
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <div className="art-note note-top">THE EVERYDAY EDIT <span>✳</span></div>
          <div className="art-card art-card-back"><span>✳</span></div>
          <div className="art-card art-card-main"><div className="art-sun" /><div className="art-object">🛍️</div><div className="art-card-label">A LITTLE<br />SOMETHING<br /><b>GOOD.</b></div></div>
          <div className="art-sticker">MADE TO<br />DISCOVER <span>↗</span></div>
          <div className="art-note note-bottom">CURATED WITH CARE · 001</div>
        </div>
      </section>

      <section className="trust-strip">
        <div><span>✳</span> Discover independent brands</div><div><span>✳</span> Shop with confidence</div><div><span>✳</span> Support local businesses</div>
      </section>

      <section className="shop-section" id="shop">
        <div className="section-heading">
          <div><div className="eyebrow">A FEW GOOD THINGS</div><h2>Worth a closer look.</h2><p>Handpicked finds from sellers you'll love.</p></div>
          <a className="view-all" href="#categories">View all products <span>→</span></a>
        </div>
        <div className="category-list" id="categories">
          {categories.map((category, index) => <button className={index === 0 ? "category-chip selected" : "category-chip"} key={category}>{category}</button>)}
        </div>
        <div className="product-grid">
          {products.map((product) => (
            <article className="product-card" key={product.id}>
              <div className={`product-art ${product.tone}`}>
                {product.badge && <span className="product-badge">{product.badge}</span>}
                <button className="favourite" aria-label={`Save ${product.name}`}>♡</button>
                <span className="product-emoji">{product.icon}</span>
              </div>
              <div className="product-info">
                <div className="product-category">{product.category}</div>
                <h3>{product.name}</h3>
                <div className="rating"><span>★</span> {product.rating} <small>({product.reviews} reviews)</small></div>
                <div className="price-row"><strong>{formatPrice(product.price)}</strong>{product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}</div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="seller-banner" id="sell">
        <div><div className="eyebrow">BUILT FOR THE DOERS</div><h2>Your store deserves<br />a bigger stage.</h2><p>Bring your products to a community ready to discover them. Your next customer is closer than you think.</p><a className="primary-button light-button" href="#signup">Start selling on MarketHub <span>↗</span></a></div>
        <div className="seller-art"><span className="seller-spark">✳</span><div className="seller-circle">YOUR<br /><b>BRAND</b><br />BELONGS<br />HERE.</div><span className="seller-caption">INDEPENDENT BY NATURE.</span></div>
      </section>

      <footer className="footer"><a className="brand footer-brand" href="#"><span className="brand-mark">M</span><span>market<span className="brand-light">hub</span></span></a><span>Good finds bring us together.</span><span>© 2026 MarketHub. Built with ambition.</span></footer>
    </main>
  );
}
