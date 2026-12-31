"use client";

import { useCallback, useEffect, useState } from "react";

type Order = { id:string; order_number:string; status:string; subtotal_kobo:number; delivery_fee_kobo:number; total_kobo:number; shipping_address_snapshot:string|null; created_at:string; updated_at:string; customer_name:string|null; customer_email:string|null; customer_phone:string|null; item_count:number; pending_items:number; processing_items:number; shipped_items:number; delivered_items:number };
const statuses=["all","pending","paid","processing","shipped","delivered","cancelled","refunded"];
const money=(kobo:number)=>new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN",maximumFractionDigits:2}).format(kobo/100);
function addressSummary(snapshot:string|null):string {
  if(!snapshot)return "No delivery address saved";
  try { const a=JSON.parse(snapshot) as Record<string,unknown>; return [a.addressLine1,a.addressLine2,a.city,a.state,a.postalCode].filter((v):v is string=>typeof v==="string"&&Boolean(v.trim())).join(", ")||"No delivery address saved"; }
  catch { return "Delivery address unavailable"; }
}
export function AdminOrders() {
  const [orders,setOrders]=useState<Order[]>([]),[status,setStatus]=useState("all"),[query,setQuery]=useState(""),[appliedQuery,setAppliedQuery]=useState(""),[loading,setLoading]=useState(true),[error,setError]=useState("");
  const load=useCallback(async()=>{
    setLoading(true);setError("");
    try { const params=new URLSearchParams({status});if(appliedQuery)params.set("q",appliedQuery);
      const response=await fetch("/api/admin/orders?"+params.toString(),{cache:"no-store"});
      const data=await response.json() as {orders?:Order[];error?:string};
      if(!response.ok)throw new Error(data.error||"Could not load orders.");setOrders(data.orders??[]);
    } catch(err) {setError(err instanceof Error?err.message:"Could not load orders.");}
    finally {setLoading(false);}
  },[status,appliedQuery]);
  // Refresh when filters change.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(()=>{void load();},[load]);
  function search(event:React.FormEvent<HTMLFormElement>){event.preventDefault();setAppliedQuery(query.trim());}
  return <section className="admin-orders-panel">
    <div className="admin-orders-toolbar"><div><span className="eyebrow">ORDER REGISTER</span><h2>All orders</h2><p>Showing up to 250 most recent matching orders.</p></div><button className="admin-refresh-button" type="button" onClick={()=>void load()} disabled={loading}>{loading?"Refreshing...":"Refresh orders"}</button></div>
    <div className="admin-orders-filters">
      <form onSubmit={search}><label htmlFor="admin-order-search">Search orders</label><div><input id="admin-order-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Order number, customer or email"/><button type="submit">Search</button></div></form>
      <label htmlFor="admin-order-status">Order status<select id="admin-order-status" value={status} onChange={e=>setStatus(e.target.value)}>{statuses.map(value=><option key={value} value={value}>{value==="all"?"All statuses":value[0].toUpperCase()+value.slice(1)}</option>)}</select></label>
    </div>
    {error&&<p className="form-error" role="alert">{error}</p>}
    {loading&&orders.length===0?<p className="admin-orders-empty">Loading orders...</p>:orders.length===0?<div className="admin-orders-empty"><strong>No matching orders</strong><span>Try another status or search term.</span></div>:
    <div className="admin-order-list">{orders.map(order=><article className="admin-order-card" key={order.id}>
      <div className="admin-order-card-heading"><div><span className="eyebrow">ORDER REFERENCE</span><h3>{order.order_number}</h3><p>{new Date(order.created_at).toLocaleString()}</p></div><span className={"admin-order-status "+order.status}>{order.status}</span></div>
      <div className="admin-order-facts"><div><span>Customer</span><strong>{order.customer_name||"Customer"}</strong><small>{order.customer_email||"Email unavailable"}</small></div><div><span>Order value</span><strong>{money(order.total_kobo)}</strong><small>{order.item_count} item{order.item_count===1?"":"s"}</small></div></div>
      <details className="admin-order-details"><summary>View order details</summary><div className="admin-order-detail-grid">
        <p><strong>Customer phone</strong><span>{order.customer_phone||"Not provided"}</span></p><p><strong>Delivery address</strong><span>{addressSummary(order.shipping_address_snapshot)}</span></p>
        <p><strong>Subtotal</strong><span>{money(order.subtotal_kobo)}</span></p><p><strong>Delivery fee</strong><span>{money(order.delivery_fee_kobo)}</span></p>
        <p><strong>Created</strong><span>{new Date(order.created_at).toLocaleString()}</span></p><p><strong>Last updated</strong><span>{new Date(order.updated_at).toLocaleString()}</span></p>
      </div><div className="admin-order-fulfillment"><strong>Seller fulfillment progress</strong><span>Pending: {order.pending_items} · Processing: {order.processing_items} · Shipped: {order.shipped_items} · Delivered: {order.delivered_items}</span></div></details>
    </article>)}</div>}
    <p className="admin-orders-footnote">This page is read only. It does not change order status, trigger payments or issue refunds.</p>
  </section>;
}