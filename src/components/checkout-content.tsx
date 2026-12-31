"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { formatPrice } from "@/lib/format-price";

type CheckoutData = {
  customer:{fullName:string;email:string;phone:string}|null;
  items:{product_id:string;name:string;seller_name:string;quantity:number;price_kobo:number;stock_quantity:number}[];
  subtotalKobo:number;
};

export function CheckoutContent() {
  const router=useRouter();
  const [data,setData] = useState<CheckoutData|null>(null);
  const [loading,setLoading] = useState(true);
  const [submitting,setSubmitting] = useState(false);
  const [error,setError] = useState("");
  const [form,setForm] = useState({recipientName:"",phone:"",addressLine1:"",addressLine2:"",city:"",state:"",postalCode:""});

  useEffect(()=>{
    let active=true;
    void fetch("/api/checkout",{cache:"no-store"}).then(async response=>{
      const result=await response.json() as CheckoutData & {error?:string};
      if(response.status===401){router.push("/account/sign-in?next=/checkout");return;}
      if(!response.ok) throw new Error(result.error||"Could not load checkout.");
      if(active){
        setData(result);
        setForm(current=>({...current,recipientName:result.customer?.fullName??"",phone:result.customer?.phone??""}));
      }
    }).catch(err=>{if(active)setError(err instanceof Error?err.message:"Could not load checkout.");})
      .finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[router]);

  function update(field:keyof typeof form,value:string){
    setForm(current=>({...current,[field]:value}));
  }

  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    setError("");
    if(!data?.items.length){setError("Your cart is empty.");return;}
    setSubmitting(true);
    try{
      const response=await fetch("/api/checkout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)});
      const result=await response.json() as {authorizationUrl?:string;error?:string};
      if(!response.ok||!result.authorizationUrl) throw new Error(result.error||"Could not start payment.");
      window.location.assign(result.authorizationUrl);
    }catch(err){
      setError(err instanceof Error?err.message:"Could not start payment. Please try again.");
      setSubmitting(false);
    }
  }

  if(loading) return <div className="checkout-empty">Preparing your secure checkout...</div>;
  if(error&&!data) return <div className="checkout-empty"><p className="form-error">{error}</p><Link className="primary-button" href="/cart">Return to cart</Link></div>;
  if(!data?.items.length) return <div className="checkout-empty"><h2>Your cart is empty.</h2><p>Add products before checking out.</p><Link className="primary-button" href="/#shop">Explore products</Link></div>;

  return <div className="checkout-layout">
    <form className="checkout-form" onSubmit={submit}>
      <section className="checkout-form-section">
        <div className="checkout-section-heading"><span>01</span><div><h2>Delivery details</h2><p>Where should we deliver your order?</p></div></div>
        <div className="checkout-field-grid">
          <label>Recipient name<input required minLength={2} maxLength={100} autoComplete="name" value={form.recipientName} onChange={e=>update("recipientName",e.target.value)} /></label>
          <label>Phone number<input required minLength={7} maxLength={24} autoComplete="tel" value={form.phone} onChange={e=>update("phone",e.target.value)} placeholder="e.g. 08012345678" /></label>
          <label className="checkout-field-wide">Street address<input required minLength={5} maxLength={200} autoComplete="street-address" value={form.addressLine1} onChange={e=>update("addressLine1",e.target.value)} /></label>
          <label className="checkout-field-wide">Apartment, suite or landmark <span>Optional</span><input maxLength={200} value={form.addressLine2} onChange={e=>update("addressLine2",e.target.value)} /></label>
          <label>City<input required minLength={2} maxLength={80} autoComplete="address-level2" value={form.city} onChange={e=>update("city",e.target.value)} /></label>
          <label>State<input required minLength={2} maxLength={80} autoComplete="address-level1" value={form.state} onChange={e=>update("state",e.target.value)} /></label>
          <label>Postal code <span>Optional</span><input maxLength={20} autoComplete="postal-code" value={form.postalCode} onChange={e=>update("postalCode",e.target.value)} /></label>
          <label>Country<input value="Nigeria" disabled /></label>
        </div>
      </section>
      {error&&<p className="form-error" role="alert">{error}</p>}
      <button className="primary-button checkout-pay-button" type="submit" disabled={submitting||data.subtotalKobo<10000}>
        {submitting?"Connecting to Paystack...":"Continue to secure payment"}
      </button>
      {data.subtotalKobo<10000&&<p className="checkout-note">Paystack checkout requires a minimum order of ₦100.</p>}
      <p className="checkout-security-note">Your card or bank details are entered securely on Paystack. Neptune Store does not store your card details.</p>
    </form>
    <aside className="checkout-summary">
      <h2>Order summary</h2>
      <div className="checkout-summary-items">{data.items.map(item=><div className="checkout-summary-item" key={item.product_id}><div><strong>{item.name}</strong><span>{item.seller_name} · Qty {item.quantity}</span></div><strong>{formatPrice(item.price_kobo*item.quantity)}</strong></div>)}</div>
      <div className="checkout-summary-line"><span>Subtotal</span><strong>{formatPrice(data.subtotalKobo)}</strong></div>
      <div className="checkout-summary-line"><span>Delivery</span><strong>Currently waived</strong></div>
      <div className="checkout-summary-total"><span>Total</span><strong>{formatPrice(data.subtotalKobo)}</strong></div>
      <p>Prices and available stock are checked again on the server before payment begins.</p>
    </aside>
  </div>;
}
