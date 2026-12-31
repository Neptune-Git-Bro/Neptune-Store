import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAccount } from "@/lib/auth";
import { SavedProductsList } from "@/components/saved-products";

export const dynamic = "force-dynamic";

export default async function SavedProductsPage() {
  const account = await getCurrentAccount();
  if (!account) redirect("/account/sign-in");
  if (account.account_type !== "customer") redirect("/seller/dashboard");

  return (
    <main className="portal-page">
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Neptune Store home"><span className="brand-mark">N</span><span>Neptune<span className="brand-light"> Store</span></span></Link>
        <Link className="sign-in" href="/account">My account</Link>
      </header>
      <section className="customer-orders-intro"><div className="eyebrow">CUSTOMER ACCOUNT</div><h1>Your saved finds.</h1><p>Products you have saved for another day.</p></section>
      <SavedProductsList />
    </main>
  );
}
