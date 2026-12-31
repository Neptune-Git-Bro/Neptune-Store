import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAccount } from "@/lib/auth";
import { getDatabase } from "@/lib/d1";
import { SellerProductManager } from "@/components/seller-product-manager";

export const dynamic = "force-dynamic";

export default async function SellerDashboardPage() {
  const account = await getCurrentAccount();
  if (!account) redirect("/account/sign-in");
  if (account.account_type !== "seller") redirect("/account");

  const seller = account.seller_id
    ? await getDatabase().prepare("SELECT status FROM sellers WHERE id=? LIMIT 1").bind(account.seller_id).first<{ status: string }>()
    : null;
  const isApproved = account.status === "active" && seller?.status === "active";

  return (
    <main className="portal-page">
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Neptune Store home">
          <span className="brand-mark" aria-hidden="true" />
          <span>Neptune<span className="brand-light"> Store</span></span>
        </Link>
        <form action="/api/auth/logout" method="post">
          <button className="sign-in" type="submit">Sign out</button>
        </form>
      </header>
      <section className="seller-dashboard-intro">
        <div className="eyebrow">SELLER SPACE</div>
        <h1>Welcome, {account.full_name}.</h1>
        <p>{account.email}</p>
        <div className={isApproved ? "portal-notice seller-approved" : "portal-notice"}>
          <strong>{isApproved ? "Your seller account is active." : "Your seller account is awaiting review."}</strong>
          <span>{isApproved
            ? "You can now add products, update prices and manage your stock."
            : "Your seller profile has been created. Product publishing will become available after your account is approved."}</span>
        </div>
      </section>
      {isApproved ? (
        <div className="seller-dashboard-content"><div className="seller-dashboard-shortcuts"><Link className="primary-button" href="/seller/orders">Manage customer orders</Link></div><SellerProductManager /></div>
      ) : (
        <section className="seller-pending-panel">
          <h2>What happens next?</h2>
          <p>Our team needs to approve your seller account before you can publish products. You can return to this page later to check your status.</p>
          <Link className="primary-button" href="/">Explore the marketplace</Link>
        </section>
      )}
    </main>
  );
}
