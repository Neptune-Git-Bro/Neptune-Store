"use client";

import Link from "next/link";
import { useCallback,useEffect,useMemo,useState } from "react";
import { formatPrice } from "@/lib/format-price";

type OrderItem={order_id:string;order_number:string;order_status:string;total_kobo:number;created_at:string;item_id:string|null;product_name_snapshot:string|null;quantity:number|null;unit_price_kobo:number|null;line_total_kobo:number|null;fulfillment_status:string|null};
type OrderGroup={id:string;number:string;status:string;total:number;created:string;items:OrderItem[]};

export function CustomerOrderHistory(){
  const [rows,setRows]=useState<OrderItem[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const load=useCallback(async()=>{
    setLoading(true);setError("");
    try{
      const response=await fetch("/api/customer/orders",{cache:"no-store"});
      const data=await response.json() as {items?:OrderItem[];error?:string};
      if(!response.ok)throw new Error(data.error||"Could not load your orders.");
      setRows(data.items??[]);
    }catch(err){setError(err instanceof Error?err.message:"Could not load your orders.");}
    finally{setLoading(false);}
  },[]);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(()=>{void load();},[load]);
  const orders=useMemo(()=>{
    const grouped=new Map<string,OrderGroup>();
    for(const row of rows){
      let order=grouped.get(row.order_id);
      if(!order){
        order={id:row.order_id,number:row.order_number,status:row.order_status,total:row.total_kobo,created:row.created_at,items:[]};
        grouped.set(row.order_id,order);
      }
      if(row.item_id)order.items.push(row);
    }
    return [...grouped.values()];
  },[rows]);

  return <section className="customer-order-history">
    <div className="customer-order-heading"><div><h2>Your orders</h2><p>Track purchases made on Neptune Store.</p></div><button type="button" className="admin-refresh-button" disabled={loading} onClick={()=>void load()}>{loading?"Refreshing...":"Refresh"}</button></div>
    {error&&<p className="form-error" role="alert">{error}</p>}
    {loading&&!orders.length?<p className="admin-data-empty">Loading your orders...</p>:!orders.length?<div className="customer-orders-empty"><h3>No orders yet</h3><p>Your completed checkouts will appear here.</p><Link className="primary-button" href="/#shop">Explore products</Link></div>:
      <div className="customer-order-list">{orders.map(order=><article className="customer-order-card" key={order.id}>
        <div className="customer-order-card-heading"><div><span className="eyebrow">ORDER {order.number}</span><p>{new Date(order.created).toLocaleDateString("en-NG",{day:"numeric",month:"short",year:"numeric"})}</p></div><span className={"customer-order-status "+order.status}>{order.status}</span></div>
        <div className="customer-order-lines">{order.items.map(item=><div className="customer-order-line" key={item.item_id}><div><strong>{item.product_name_snapshot}</strong><span>Qty {item.quantity} · {item.fulfillment_status||"pending"}</span></div><strong>{formatPrice(item.line_total_kobo??0)}</strong></div>)}</div>
        <div className="customer-order-total"><span>Order total</span><strong>{formatPrice(order.total)}</strong></div>
      </article>)}</div>}
  </section>;
}
