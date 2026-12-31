"use client";

import { useState } from "react";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

export function MobileMenu() {
  const [open,setOpen]=useState(false);
  return <div className="mobile-menu">
    <button className="mobile-menu-trigger" type="button" aria-label={open?"Close navigation menu":"Open navigation menu"} aria-expanded={open} onClick={()=>setOpen(value=>!value)}>
      <span className={open?"menu-lines menu-lines-open":"menu-lines"}><i/><i/><i/></span>
    </button>
    {open&&<div className="mobile-menu-panel">
      <nav aria-label="Mobile navigation">
        <Link href="/#shop" onClick={()=>setOpen(false)}>Discover</Link>
        <Link href="/#categories" onClick={()=>setOpen(false)}>Categories</Link>
        <Link href="/sell" onClick={()=>setOpen(false)}>Sell on Neptune Store</Link>
        <Link href="/account/sign-in" onClick={()=>setOpen(false)}>Sign in</Link>
        <Link href="/account/register" onClick={()=>setOpen(false)}>Create an account</Link>
      </nav>
      <div className="mobile-menu-theme"><span>Appearance</span><ThemeToggle/></div>
    </div>}
  </div>;
}
