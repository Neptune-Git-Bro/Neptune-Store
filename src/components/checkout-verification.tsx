"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/components/cart-provider";

type Result={success?:boolean;paid?:boolean;orderNumber?:string;error?:string};

export function CheckoutVerification({reference}:{reference:string}) {
  const [result,setResult]=useState<Result|null>(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const {clearCart}=useCart();

  useEffect(()=>{
    let active=true;
    if(!reference){setError("The payment reference is missing.");setLoading(false);return;}
    void fetch("/api/checkout/verify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({reference})})
      .then(async response=>{
        const data=await response.json() as Result;
        if(!response.ok) throw new Error(data.error||"Payment could not be verified.");
        if(active){setResult(data);if(data.success)clearCart();}
      })
      .catch(err=>{if(active)setError(err instanceof Error?err.message:"Payment verification failed.");})
      .finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[reference,clearCart]);

  return <section className="checkout-result-card">
    {loading?<><div className="checkout-result-mark">···</div><h1>Verifying your payment</h1><p>Please keep this page open while we confirm your transaction with Paystack.</p></>:
      result?.success?<><div className="checkout-result-mark success">✓</div><div className="eyebrow">PAYMENT CONFIRMED</div><h1>Thank you for your order.</h1><p>Your payment has been verified and your order is now confirmed.</p><div className="checkout-order-reference">Order number <strong>{result.orderNumber}</strong></div><Link className="primary-button" href="/account">Go to your account</Link></>:
      <><div className="checkout-result-mark">!</div><div className="eyebrow">PAYMENT NEEDS ATTENTION</div><h1>We could not confirm this order.</h1><p>{error||result?.error||"Please check your payment status or contact support."}</p><p className="checkout-note">Do not pay again until you have checked whether your first payment succeeded.</p><Link className="primary-button" href="/account">Return to account</Link><Link className="checkout-back-link" href="/cart">Back to shopping cart</Link></>}
  </section>;
}
