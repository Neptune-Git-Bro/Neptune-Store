"use client";

import Link from "next/link";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { useState, type FormEvent } from "react";

type AccountFormProps = { mode: "login" | "register"; nextPath?: string };

export function AccountForm({ mode, nextPath }: AccountFormProps) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [accountType, setAccountType] = useState<"customer" | "seller">("customer");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (mode === "register" && password !== confirmPassword) {
      setError("Your passwords do not match. Please check and try again.");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch(mode === "register" ? "/api/auth/register" : "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        cache: "no-store",
        body: JSON.stringify(mode === "register" ? { fullName, email, password, accountType } : { email, password })
      });
      const result = await response.json() as { error?: string; account?: { accountType: "customer" | "seller"; status?: string } };
      if (!response.ok || !result.account) {
        setError(result.error || "Something went wrong. Please try again.");
        return;
      }
      const destination = result.account.accountType === "seller" ? "/seller/dashboard" : (nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/account");
      router.replace(destination as Route);
      router.refresh();
    } catch {
      setError("We could not reach Neptune Store. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="account-form" onSubmit={submit}>
      {mode === "register" && (
        <>
          <label htmlFor="fullName">Full name</label>
          <input id="fullName" name="fullName" autoComplete="name" value={fullName} onChange={event => setFullName(event.target.value)} minLength={2} maxLength={80} required />
        </>
      )}
      <label htmlFor="email">Email address</label>
      <input id="email" name="email" type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} maxLength={254} required />

      <label htmlFor="password">Password</label>
      <div className="password-field">
        <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete={mode === "register" ? "new-password" : "current-password"} value={password} onChange={event => setPassword(event.target.value)} minLength={mode === "register" ? 10 : 1} maxLength={128} required />
        <button className="password-visibility" type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword}>
          {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </div>

      {mode === "register" && (
        <>
          <label htmlFor="confirmPassword">Confirm password</label>
          <div className="password-field">
            <input id="confirmPassword" name="confirmPassword" type={showConfirmPassword ? "text" : "password"} autoComplete="new-password" value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} minLength={10} maxLength={128} required />
            <button className="password-visibility" type="button" onClick={() => setShowConfirmPassword(value => !value)} aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"} aria-pressed={showConfirmPassword}>
              {showConfirmPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>
          <label htmlFor="accountType">I want to</label>
          <select id="accountType" value={accountType} onChange={event => setAccountType(event.target.value as "customer" | "seller")}>
            <option value="customer">Shop as a customer</option>
            <option value="seller">Create a seller account</option>
          </select>
          <p className="form-hint">Use at least 10 characters. Both password fields must match.</p>
        </>
      )}

      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="primary-button" type="submit" disabled={busy}>
        {busy ? "Please wait..." : mode === "register" ? "Create account" : "Sign in"}
      </button>
      <p className="portal-switch">
        {mode === "register" ? "Already have an account?" : "New to Neptune Store?"}{" "}
        <Link href={mode === "register" ? "/account/sign-in" : "/account/register"}>{mode === "register" ? "Sign in" : "Create an account"}</Link>
      </p>
    </form>
  );
}
