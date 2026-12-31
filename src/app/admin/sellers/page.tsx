import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAccount, isAdminAccount } from "@/lib/auth";
import { AdminSellerReviews } from "@/components/admin-seller-reviews";

export const dynamic = "force-dynamic";

export default async function AdminSellersPage() {
  const account = await getCurrentAccount();
  if (!account || account.status !== "active" || !isAdminAccount(account)) redirect("/");
  return (
    <main className="portal-page admin-page">
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Neptune Store home">
          <span className="brand-mark" aria-hidden="true" />
          <span>Neptune<span className="brand-light"> Store</span></span>
        </Link>
        <div className="admin-header-actions">
          <span>ADMINISTRATION</span>
          <form action="/api/auth/logout" method="post"><button className="sign-in" type="submit">Sign out</button></form>
        </div>
      </header>
      <section className="admin-page-intro">
        <div className="eyebrow">TEAM WORKSPACE</div>
        <h1>Seller applications</h1>
        <p>Review new seller registrations before they can publish products on Neptune Store.</p>
      </section>
      <AdminSellerReviews />
    </main>
  );
}
