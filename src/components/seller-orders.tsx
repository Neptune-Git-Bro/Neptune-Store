"use client";

import Link from "next/link";
import { useCallback,useEffect,useState } from "react";
import { formatPrice } from "@/lib/format-price";

type SellerOrder={
  item_id:string;order_id:string;product_name_snapshot:string;quantity:number;
  unit_price_kobo:number;line_total_kobo:number;fulfillment_status:string;
  order_number:string;order_status:string;created_at:string;shipping_address_snapshot:string;
  customer_name:string;customer_phone:string|null;
};
type Address={recipientName?:string;phone?:string;addressLine1?:string;addressLine2?:string;city?:string;state?:string;postalCode?:string};

function addressOf(value:string):Address {
  try{return JSON.parse(value) as Address;}catch{return {};}
}

export function SellerOrders() {
  const [orders,setOrders]=useState<SellerOrder[]>([]);
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState("");
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const load=useCallback(async()=>{
    setLoading(true);setError("");
    try{
      const response=await fetch("/api/seller/orders",{cache:"no-store"});
      const data=await response.json() as {orders?:SellerOrder[];error?:string};
      if(!response.ok)throw new Error(data.error||"Could not load orders.");
      setOrders(data.orders??[]);
    }catch(err){setError(err instanceof Error?err.message:"Could not load orders.");}
    finally{setLoading(false);}
  },[]);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(()=>{void load();},[load]);

  async function update(item:SellerOrder,status:string){
    const label=status==="processing"?"start processing":status==="shipped"?"mark as shipped":"mark as delivered";
    if(!window.confirm("Are you sure you want to "+label+" "+item.product_name_snapshot+" for order "+item.order_number+"?"))return;
    setBusy(item.item_id);setError("");setNotice("");
    try{
      const response=await fetch("/api/seller/orders/"+encodeURIComponent(item.item_id),{
        method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({status})
      });
      const data=await response.json() as {message?:string;error?:string};
      if(!response.ok)throw new Error(data.error||"Could not update this order.");
      setNotice(data.message||"Order updated.");
      await load();
    }catch(err){setError(err instanceof Error?err.message:"Could not update this order.");}
    finally{setBusy("");}
  }

  return <section className="seller-orders-panel">
    <div className="seller-orders-toolbar"><div><h2>Customer orders</h2><p>Only orders containing your products are shown here.</p></div><button className="admin-refresh-button" type="button" disabled={loading} onClick={()=>void load()}>{loading?"Refreshing...":"Refresh orders"}</button></div>
    {error&&<p className="form-error" role="alert">{error}</p>}
    {notice&&<p className="admin-action-notice" role="status">{notice}</p>}
    {loading&&!orders.length?<p className="admin-data-empty">Loading orders...</p>:!orders.length?<div className="seller-orders-empty"><h3>No orders yet</h3><p>When customers purchase your products, their orders will appear here.</p></div>:
      <div className="seller-order-list">{orders.map(item=>{
        const address=addressOf(item.shipping_address_snapshot);
        const next=item.fulfillment_status==="pending"?"processing":item.fulfillment_status==="processing"?"shipped":item.fulfillment_status==="shipped"?"delivered":"";
        const label=next==="processing"?"Start processing":next==="shipped"?"Mark shipped":next==="delivered"?"Mark delivered":"Completed";
        return <article className="seller-order-card" key={item.item_id}>
          <div className="seller-order-card-top"><div><span className="eyebrow">ORDER {item.order_number}</span><h3>{item.product_name_snapshot}</h3><p>{item.customer_name} · {new Date(item.created_at).toLocaleDateString("en-NG",{day:"numeric",month:"short",year:"numeric"})}</p></div><span className={"seller-fulfillment-status "+item.fulfillment_status}>{item.fulfillment_status}</span></div>
          <div className="seller-order-item-meta"><span>Quantity <strong>{item.quantity}</strong></span><span>Unit price <strong>{formatPrice(item.unit_price_kobo)}</strong></span><span>Item total <strong>{formatPrice(item.line_total_kobo)}</strong></span></div>
          <div className="seller-order-address"><strong>Delivery details</strong><span>{address.recipientName||item.customer_name}</span><span>{address.phone||item.customer_phone||"Phone not provided"}</span><span>{[address.addressLine1,address.addressLine2,address.city,address.state].filter(Boolean).join(", ")||"Address unavailable"}</span></div>
          {next?<button type="button" className="seller-order-action" disabled={busy===item.item_id} onClick={()=>void update(item,next)}>{busy===item.item_id?"Updating...":label}</button>:<span className="seller-order-complete">Fulfillment completed</span>}
        </article>;
      })}</div>}
    <Link className="seller-orders-back" href="/seller/dashboard">Back to seller dashboard</Link>
  </section>;
}
