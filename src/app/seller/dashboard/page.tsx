import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAccount } from "@/lib/auth";
export const dynamic = "force-dynamic";
export default async function SellerDashboardPage() {
  const account = await getCurrentAccount();
  if (!account) redirect("/account/sign-in");
  if (account.account_type !== "seller") redirect("/account");
  return <main className="portal-page"><header className="site-header"><Link className="brand" href="/" aria-label="Neptune Store home"><span className="brand-mark">N</span><span>Neptune<span className="brand-light"> Store</span></span></Link><form action="/api/auth/logout" method="post"><button className="sign-in" type="submit">Sign out</button></form></header><section className="portal-card"><div className="eyebrow">SELLER SPACE</div><h1>Welcome, {account.full_name}.</h1><p>{account.email}</p><div className="portal-notice"><strong>{account.status === "pending" ? "Your seller account is awaiting review." : "Your seller account is active."}</strong><span>{account.status === "pending" ? "Your seller profile has been created. Store publishing will be enabled after seller approval." : "Your seller workspace is ready for product and order management."}</span></div><div className="dashboard-preview"><div><span>PRODUCTS</span><strong>Product manager coming next</strong></div><div><span>ORDERS</span><strong>Sales management coming next</strong></div><div><span>STORE</span><strong>{account.status === "pending" ? "Pending review" : "Active"}</strong></div></div><Link className="primary-button" href="/#shop">View marketplace</Link></section></main>;
}