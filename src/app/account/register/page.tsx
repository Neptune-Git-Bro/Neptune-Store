import Link from "next/link";
import { AccountForm } from "@/components/account-form";
export default function RegisterPage() {
  return <main className="portal-page"><header className="site-header"><Link className="brand" href="/" aria-label="Neptune Store home"><span className="brand-mark">N</span><span>Neptune<span className="brand-light"> Store</span></span></Link><Link className="sign-in" href="/account/sign-in">Sign in</Link></header><section className="portal-card"><div className="eyebrow">JOIN THE MARKETPLACE</div><h1>Create your Neptune Store account.</h1><p>Choose a customer account to shop or a seller account to prepare your store.</p><AccountForm mode="register" /></section></main>;
}