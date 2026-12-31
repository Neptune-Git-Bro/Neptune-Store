import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAccount, isAdminAccount } from "@/lib/auth";
import { AdminOrders } from "@/components/admin-orders";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const account = await getCurrentAccount();
  if (!account || !isAdminAccount(account)) redirect("/");
  return (
    <main className="portal-page admin-page">
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Neptune Store home">
          <span className="brand-mark" aria-hidden="true" />
          <span>Neptune<span className="brand-light"> Store</span></span>
        </Link>
        <div className="admin-header-actions">
          <span>ADMINISTRATION</span>
          <Link className="sign-in" href="/admin">Dashboard</Link>
          <Link className="sign-in" href="/admin/sellers">Seller reviews</Link>
          <form action="/api/auth/logout" method="post"><button className="sign-in" type="submit">Sign out</button></form>
        </div>
      </header>
      <section className="admin-page-intro">
        <div className="eyebrow">MARKETPLACE OPERATIONS</div>
        <h1>Order monitoring</h1>
        <p>Review order records, customer details and seller fulfillment progress. Payment and refund actions are not available here.</p>
      </section>
      <AdminOrders />
    </main>
  );
}
