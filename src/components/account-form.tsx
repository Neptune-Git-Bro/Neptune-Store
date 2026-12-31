"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

type AccountFormProps = { mode: "login" | "register" };

export function AccountForm({ mode }: AccountFormProps) {
  const router = useRouter();
  const [fullName,setFullName] = useState("");
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [accountType,setAccountType] = useState<"customer"|"seller">("customer");
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    try {
      const response = await fetch(mode === "register" ? "/api/auth/register" : "/api/auth/login", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify(mode === "register" ? {fullName,email,password,accountType} : {email,password})
      });
      const result = await response.json() as {error?:string;account?:{accountType:"customer"|"seller"}};
      if (!response.ok || !result.account) { setError(result.error || "Something went wrong. Please try again."); return; }
      router.push(result.account.accountType === "seller" ? "/seller/dashboard" : "/account"); router.refresh();
    } catch { setError("We could not reach Neptune Store. Check your connection and try again."); }
    finally { setBusy(false); }
  }

  return <form className="account-form" onSubmit={submit}>
    {mode === "register" && <><label htmlFor="fullName">Full name</label><input id="fullName" name="fullName" autoComplete="name" value={fullName} onChange={event=>setFullName(event.target.value)} minLength={2} maxLength={80} required /></>}
    <label htmlFor="email">Email address</label><input id="email" name="email" type="email" autoComplete="email" value={email} onChange={event=>setEmail(event.target.value)} maxLength={254} required />
    <label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete={mode === "register" ? "new-password" : "current-password"} value={password} onChange={event=>setPassword(event.target.value)} minLength={mode === "register" ? 10 : 1} maxLength={128} required />
    {mode === "register" && <><label htmlFor="accountType">I want to</label><select id="accountType" value={accountType} onChange={event=>setAccountType(event.target.value as "customer"|"seller")}><option value="customer">Shop as a customer</option><option value="seller">Create a seller account</option></select><p className="form-hint">Use at least 10 characters for your password.</p></>}
    {error && <p className="form-error" role="alert">{error}</p>}
    <button className="primary-button" type="submit" disabled={busy}>{busy ? "Please wait..." : mode === "register" ? "Create account" : "Sign in"}</button>
    <p className="portal-switch">{mode === "register" ? "Already have an account?" : "New to Neptune Store?"} <Link href={mode === "register" ? "/account/sign-in" : "/account/register"}>{mode === "register" ? "Sign in" : "Create an account"}</Link></p>
  </form>;
}
