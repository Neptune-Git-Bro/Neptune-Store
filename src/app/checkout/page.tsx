import Link from "next/link";
import { CheckoutContent } from "@/components/checkout-content";

export const dynamic = "force-dynamic";

export default function CheckoutPage() {
  return <main className="portal-page checkout-page">
    <header className="site-header">
      <Link className="brand" href="/" aria-label="Neptune Store home"><span className="brand-mark">N</span><span>Neptune<span className="brand-light"> Store</span></span></Link>
      <Link className="sign-in" href="/cart">Back to cart</Link>
    </header>
    <section className="checkout-intro">
      <div className="eyebrow">SECURE CHECKOUT</div>
      <h1>Almost yours.</h1>
      <p>Confirm your delivery details and continue to secure payment.</p>
    </section>
    <CheckoutContent />
  </main>;
}
