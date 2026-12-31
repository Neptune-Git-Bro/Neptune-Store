import Link from "next/link";

export default function RegisterPage() {
  return (
    <main className="portal-page">
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Neptune Store home"><span className="brand-mark">N</span><span>Neptune<span className="brand-light"> Store</span></span></Link>
        <Link className="sign-in" href="/account/sign-in">Sign in</Link>
      </header>
      <section className="portal-card">
        <div className="eyebrow">JOIN THE MARKETPLACE</div>
        <h1>Create your Neptune Store account.</h1>
        <p>One account will let customers manage orders and give sellers a place to manage their stores.</p>
        <div className="portal-choice-grid">
          <article><span className="portal-choice-icon">♡</span><h2>Shop with us</h2><p>Save your details, follow orders and keep your shopping organised.</p></article>
          <article><span className="portal-choice-icon">✳</span><h2>Sell with us</h2><p>Set up your seller profile and manage products from one dashboard.</p></article>
        </div>
        <div className="portal-notice"><strong>Registration is not active yet.</strong><span>We are building the secure account system before accepting customer or seller details.</span></div>
        <Link className="primary-button" href="/#shop">Explore the marketplace</Link>
        <p className="portal-switch">Already have an account? <Link href="/account/sign-in">Sign in</Link></p>
      </section>
    </main>
  );
}
