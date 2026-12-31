import Link from "next/link";

export default function SellPage() {
  return (
    <main className="portal-page">
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Neptune Store home"><span className="brand-mark">N</span><span>Neptune<span className="brand-light"> Store</span></span></Link>
        <Link className="sign-in" href="/account/sign-in">Sign in</Link>
      </header>
      <section className="seller-page-hero">
        <div className="eyebrow">SELL ON NEPTUNE STORE</div>
        <h1>Make room for your next customer.</h1>
        <p>Bring your products to a marketplace built to help independent sellers reach more people.</p>
        <Link className="primary-button" href="/account/register">Get ready to become a seller</Link>
      </section>
      <section className="seller-steps">
        <article><span>01</span><h2>Create your account</h2><p>Set up your customer account and prepare your seller profile.</p></article>
        <article><span>02</span><h2>Set up your store</h2><p>Add your store details and the products you want to offer.</p></article>
        <article><span>03</span><h2>Manage your sales</h2><p>Track orders, stock and store activity from your seller dashboard.</p></article>
      </section>
      <p className="portal-footnote">Seller registration and store management are being built. No applications or payments are being collected yet.</p>
    </main>
  );
}
