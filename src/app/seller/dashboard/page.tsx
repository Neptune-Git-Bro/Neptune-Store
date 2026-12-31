import Link from "next/link";

export default function SellerDashboardPage() {
  return (
    <main className="portal-page">
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Neptune Store home"><span className="brand-mark">N</span><span>Neptune<span className="brand-light"> Store</span></span></Link>
        <Link className="sign-in" href="/account/sign-in">Sign in</Link>
      </header>
      <section className="portal-card">
        <div className="eyebrow">SELLER SPACE</div>
        <h1>Your store, all in one place.</h1>
        <p>The seller dashboard will bring product listings, inventory, orders and store settings together.</p>
        <div className="dashboard-preview">
          <div><span>PRODUCTS</span><strong>Manage listings</strong></div>
          <div><span>ORDERS</span><strong>Track sales</strong></div>
          <div><span>INVENTORY</span><strong>Update stock</strong></div>
        </div>
        <div className="portal-notice"><strong>Seller dashboard is not connected yet.</strong><span>Sign in and seller permissions must be implemented before private store information can be displayed.</span></div>
        <Link className="primary-button" href="/sell">Learn about selling</Link>
      </section>
    </main>
  );
}
