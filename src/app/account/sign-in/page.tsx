import Link from "next/link";
import type { Route } from "next";
import { AccountForm } from "@/components/account-form";

export default async function SignInPage({searchParams}:{searchParams:Promise<{next?:string}>}) {
  const params=await searchParams;
  const nextPath=params.next && params.next.startsWith("/") && !params.next.startsWith("//") ? params.next : undefined;
  return <main className="portal-page"><header className="site-header"><Link className="brand" href="/" aria-label="Neptune Store home"><span className="brand-mark">N</span><span>Neptune<span className="brand-light"> Store</span></span></Link><Link className="sign-in" href={(nextPath ? "/account/register?next="+encodeURIComponent(nextPath) : "/account/register") as Route}>Create an account</Link></header><section className="portal-card"><div className="eyebrow">WELCOME BACK</div><h1>Sign in to Neptune Store.</h1><p>Access your customer account or seller space with your registered email and password.</p><AccountForm mode="login" nextPath={nextPath} /></section></main>;
}
