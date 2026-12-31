import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAccount } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const account = await getCurrentAccount();
  if (!account) redirect("/account/sign-in");
  if (account.account_type === "seller") redirect("/seller/dashboard");

  return (
    <main className="portal-page">
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Neptune Store home"><span className="brand-mark">N</span><span>Neptune<span className="brand-light"> Store</span></span></Link>
        <form action="/api/auth/logout" method="post"><button className="sign-in" type="submit">Sign out</button></form>
      </header>
      <section className="portal-card customer-account-card">
        <div className="eyebrow">CUSTOMER ACCOUNT</div>
        <h1>Welcome back, {account.full_name}.</h1>
        <p>{account.email}</p>
        <div className="account-overview-grid">
          <Link className="account-overview-card" href="/account/orders"><span className="account-overview-icon">01</span><strong>Order history</strong><span>Review purchases and follow delivery progress.</span><b>View orders</b></Link>
          <Link className="account-overview-card" href="/account/saved"><span className="account-overview-icon">02</span><strong>Saved products</strong><span>Keep your favourite finds together for later.</span><b>View saved products</b></Link>
          <Link className="account-overview-card" href="/#shop"><span className="account-overview-icon">03</span><strong>Discover products</strong><span>Explore new products from independent sellers.</span><b>Browse marketplace</b></Link>
        </div>
        <div className="portal-notice"><strong>Your account is active.</strong><span>Order updates appear in your order history as sellers process and fulfil purchases.</span></div>
      </section>
    </main>
  );
}
