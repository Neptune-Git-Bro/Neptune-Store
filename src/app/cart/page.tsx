import Link from "next/link";
import { CartContent } from "@/components/cart-content";

export default function CartPage() {
  return (
    <main>
      <div className="announcement">Your next good find is only a few steps away.</div>
      <header className="site-header">
        <Link className="brand" href="/" aria-label="MarketHub home">
          <span className="brand-mark">M</span>
          <span>market<span className="brand-light">hub</span></span>
        </Link>
        <Link className="sign-in" href="/#shop">← Continue shopping</Link>
      </header>
      <section className="cart-page">
        <div className="eyebrow">YOUR SELECTION</div>
        <h1>Shopping cart</h1>
        <CartContent />
      </section>
    </main>
  );
}
