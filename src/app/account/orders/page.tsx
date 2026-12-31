import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAccount } from "@/lib/auth";
import { CustomerOrderHistory } from "@/components/customer-order-history";

export const dynamic="force-dynamic";

export default async function CustomerOrdersPage(){
  const account=await getCurrentAccount();
  if(!account)redirect("/account/sign-in");
  if(account.account_type!=="customer")redirect("/seller/dashboard");
  return <main className="portal-page">
    <header className="site-header"><Link className="brand" href="/" aria-label="Neptune Store home"><span className="brand-mark">N</span><span>Neptune<span className="brand-light"> Store</span></span></Link><Link className="sign-in" href="/account">My account</Link></header>
    <section className="customer-orders-intro"><div className="eyebrow">CUSTOMER ACCOUNT</div><h1>Your orders.</h1><p>Review your purchases and follow their fulfillment progress.</p></section>
    <CustomerOrderHistory/>
  </main>;
}
