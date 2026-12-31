import Link from "next/link";

export default function AccountPage() {
  return (
    <main className="portal-page">
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Neptune Store home"><span className="brand-mark">N</span><span>Neptune<span className="brand-light"> Store</span></span></Link>
        <Link className="sign-in" href="/#shop">Shop</Link>
      </header>
      <section className="portal-card">
        <div className="eyebrow">YOUR ACCOUNT</div>
        <h1>Your Neptune Store account.</h1>
        <p>Customer profiles, saved details and order history will be available here after secure sign in is ready.</p>
        <div className="portal-notice"><strong>Account features are being built.</strong><span>Your shopping cart remains available while account features are under development.</span></div>
        <div className="portal-actions"><Link className="primary-button" href="/account/sign-in">Sign in</Link><Link className="text-link" href="/account/register">Create an account</Link></div>
      </section>
    </main>
  );
}
