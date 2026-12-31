import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAccount } from "@/lib/auth";
export const dynamic = "force-dynamic";
export default async function AccountPage() {
  const account = await getCurrentAccount();
  if (!account) redirect("/account/sign-in");
  if (account.account_type === "seller") redirect("/seller/dashboard");
  return <main className="portal-page"><header className="site-header"><Link className="brand" href="/" aria-label="Neptune Store home"><span className="brand-mark">N</span><span>Neptune<span className="brand-light"> Store</span></span></Link><form action="/api/auth/logout" method="post"><button className="sign-in" type="submit">Sign out</button></form></header><section className="portal-card"><div className="eyebrow">CUSTOMER ACCOUNT</div><h1>Welcome, {account.full_name}.</h1><p>{account.email}</p><div className="dashboard-preview"><div><span>ACCOUNT</span><strong>Active</strong></div><div><span>ORDERS</span><strong><Link className="account-orders-link" href="/account/orders">View your orders</Link></strong></div><div><span>PROFILE</span><strong>Details coming next</strong></div></div><div className="portal-notice"><strong>Your account is ready.</strong><span>Your account is active. You can now check your order history and track seller fulfillment updates.</span></div><Link className="primary-button" href="/#shop">Continue shopping</Link></section></main>;
}