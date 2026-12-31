import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAccount } from "@/lib/auth";
import { getDatabase } from "@/lib/d1";
import { SellerOrders } from "@/components/seller-orders";

export const dynamic="force-dynamic";

export default async function SellerOrdersPage(){
  const account=await getCurrentAccount();
  if(!account)redirect("/account/sign-in");
  if(account.account_type!=="seller")redirect("/account");
  const seller=account.seller_id?await getDatabase().prepare("SELECT status FROM sellers WHERE id=? LIMIT 1").bind(account.seller_id).first<{status:string}>():null;
  if(account.status!=="active"||seller?.status!=="active")redirect("/seller/dashboard");
  return <main className="portal-page seller-orders-page">
    <header className="site-header">
      <Link className="brand" href="/" aria-label="Neptune Store home"><span className="brand-mark">N</span><span>Neptune<span className="brand-light"> Store</span></span></Link>
      <Link className="sign-in" href="/seller/dashboard">Seller dashboard</Link>
    </header>
    <section className="seller-dashboard-intro"><div className="eyebrow">SELLER SPACE</div><h1>Manage your orders.</h1><p>Prepare, dispatch and complete orders for your products.</p></section>
    <SellerOrders/>
  </main>;
}
