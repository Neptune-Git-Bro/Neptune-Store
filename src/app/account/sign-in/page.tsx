import Link from "next/link";

export default function SignInPage() {
  return (
    <main className="portal-page">
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Neptune Store home"><span className="brand-mark">N</span><span>Neptune<span className="brand-light"> Store</span></span></Link>
        <Link className="sign-in" href="/account/register">Create an account</Link>
      </header>
      <section className="portal-card">
        <div className="eyebrow">WELCOME BACK</div>
        <h1>Sign in to Neptune Store.</h1>
        <p>Customer and seller sign in will be available here once secure account authentication is connected.</p>
        <div className="portal-notice"><strong>Account access is coming next.</strong><span>We are preparing secure sign in, customer profiles and seller access. No password or personal information is collected on this preview page.</span></div>
        <Link className="primary-button" href="/#shop">Continue shopping</Link>
        <p className="portal-switch">New to Neptune Store? <Link href="/account/register">Create an account</Link></p>
      </section>
    </main>
  );
}
