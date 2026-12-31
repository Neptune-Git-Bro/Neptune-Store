import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAccount, isAdminAccount } from "@/lib/auth";
import { AdminOverview } from "@/components/admin-overview";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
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
          <Link className="sign-in" href="/admin/orders">Orders</Link>
          <Link className="sign-in" href="/admin/sellers">Seller reviews</Link>
          <form action="/api/auth/logout" method="post"><button className="sign-in" type="submit">Sign out</button></form>
        </div>
      </header>
      <section className="admin-page-intro">
        <div className="eyebrow">ADMIN WORKSPACE</div>
        <h1>Store management</h1>
        <p>Monitor customers, sellers, products, orders and the overall health of your marketplace.</p>
      </section>
      <AdminOverview />
    </main>
  );
}
