import Link from "next/link";
import { ProductExplorer } from "@/components/product-explorer";
import { CartLink } from "@/components/cart-link";
import { ThemeToggle } from "@/components/theme-toggle";
import { MobileMenu } from "@/components/mobile-menu";
import { getProductsFromDatabase } from "@/lib/product-records";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = await getProductsFromDatabase();

  return (
    <main>
      <div className="announcement">A better way to shop independent. Discover something good today.</div>
      <header className="site-header">
        <a className="brand" href="#" aria-label="Neptune Store home">
          <span className="brand-mark">N</span>
          <span>Neptune<span className="brand-light"> Store</span></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a className="active" href="#shop">Discover</a>
          <a href="#categories">Categories</a>
          <a href="/sell">Sell on Neptune Store</a>
        </nav>
        <div className="header-actions">
          <div className="desktop-theme"><ThemeToggle /></div>
          <CartLink />
          <a className="sign-in" href="/account/sign-in">Sign in</a>
          <a className="header-cta" href="/account/register">Get started</a>
          <MobileMenu />
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> THE MARKETPLACE FOR EVERYDAY FINDS</div>
          <h1>Good finds.<br /><span>Great stories.</span></h1>
          <p>Discover thoughtful products from independent sellers. Find your next favourite thing, all in one place.</p>
          <div className="hero-actions">
            <a className="primary-button" href="#shop">Explore the marketplace</a>
            <a className="text-link" href="/sell">I&apos;m a seller</a>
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
          <div><div className="eyebrow">A FEW GOOD THINGS</div><h2>Worth a closer look.</h2><p>Handpicked finds from sellers you&apos;ll love.</p></div>
          <a className="view-all" href="#categories">View all products</a>
        </div>
        <ProductExplorer products={products} />
      </section>

      <section className="seller-banner" id="sell">
        <div><div className="eyebrow">BUILT FOR THE DOERS</div><h2>Your store deserves<br />a bigger stage.</h2><p>Bring your products to a community ready to discover them. Your next customer is closer than you think.</p><a className="primary-button light-button" href="/sell">Start selling on Neptune Store</a></div>
        <div className="seller-art"><span className="seller-spark">✳</span><div className="seller-circle">YOUR<br /><b>BRAND</b><br />BELONGS<br />HERE.</div><span className="seller-caption">INDEPENDENT BY NATURE.</span></div>
      </section>

      <footer className="footer"><Link className="brand footer-brand" href="/"><span className="brand-mark" aria-hidden="true" /><span>Neptune<span className="brand-light"> Store</span></span></Link><span>Good finds bring us together.</span><span>© 2026 Neptune Store. Built with ambition.</span></footer>
    </main>
  );
}
