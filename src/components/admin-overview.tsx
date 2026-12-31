"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type Overview = {
  stats: { customers:number; sellers:number; pendingSellers:number; products:number; activeProducts:number; orders:number; revenueKobo:number };
  latestOrders: { id:string; order_number:string; status:string; total_kobo:number; created_at:string; customer_name:string|null }[];
  latestProducts: { id:string; name:string; status:string; price_kobo:number; stock_quantity:number; seller_name:string|null }[];
  latestActivity: { id:string; action:string; target_type:string; target_id:string; created_at:string; admin_name:string|null }[];
};

const money = (kobo:number) => new Intl.NumberFormat("en-NG", { style:"currency", currency:"NGN", maximumFractionDigits:0 }).format(kobo / 100);

export function AdminOverview() {
  const [data,setData] = useState<Overview|null>(null);
  const [error,setError] = useState("");
  const [loading,setLoading] = useState(true);
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/admin/overview",{cache:"no-store"});
      const result = await response.json() as Overview & {error?:string};
      if (!response.ok) throw new Error(result.error || "Could not load dashboard.");
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load dashboard.");
    } finally { setLoading(false); }
  },[]);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); },[load]);

  const stats = data?.stats;
  const cards = [
    ["Customers",stats?.customers ?? 0,"Registered shoppers"],
    ["Sellers",stats?.sellers ?? 0,"All seller accounts"],
    ["Products",stats?.products ?? 0,stats ? stats.activeProducts+" active listings" : "Published catalogue"],
    ["Orders",stats?.orders ?? 0,"Orders recorded"],
    ["Revenue",stats ? money(stats.revenueKobo) : "₦0","Paid and fulfilled order value"],
    ["Needs review",stats?.pendingSellers ?? 0,"Pending seller applications"]
  ];

  return <div className="admin-dashboard-content">
    <div className="admin-dashboard-toolbar">
      <div><span className="eyebrow">PLATFORM OVERVIEW</span><p>Live figures from your Neptune Store database.</p></div>
      <button className="admin-refresh-button" type="button" onClick={() => void load()} disabled={loading}>{loading ? "Refreshing..." : "Refresh data"}</button>
    </div>
    {error && <p className="form-error" role="alert">{error}</p>}
    <section className="admin-stat-grid" aria-label="Store statistics">
      {cards.map(([label,value,note]) => <article className="admin-stat-card" key={label}>
        <span>{label}</span><strong>{loading && !data ? "..." : value}</strong><small>{note}</small>
      </article>)}
    </section>
    <section className="admin-management-links">
      <Link href="/admin/sellers"><strong>Seller applications</strong><span>Review and approve seller accounts</span></Link>
      <Link href="/admin/customers"><strong>Customer management</strong><span>View registered customer accounts</span></Link>
      <Link href="/admin/products"><strong>Product oversight</strong><span>Review listings, prices and stock levels</span></Link>
      <Link href="/admin/orders"><strong>Order monitoring</strong><span>Monitor order records and payment totals</span></Link>
      <div><strong>Platform settings</strong><span>Administrator and store configuration tools are planned next.</span></div>
    </section>
    <div className="admin-data-columns">
      <section className="admin-data-panel">
        <div className="admin-panel-heading"><h2>Recent orders</h2><Link href="/admin/orders">View all</Link></div>
        {!data?.latestOrders.length ? <p className="admin-data-empty">{loading ? "Loading orders..." : "No orders have been placed yet."}</p> :
          data.latestOrders.map(order => <article className="admin-data-row" key={order.id}>
            <div><strong>{order.order_number}</strong><span>{order.customer_name || "Customer"} · {new Date(order.created_at).toLocaleDateString()}</span></div>
            <div><strong>{money(order.total_kobo)}</strong><span className="admin-status">{order.status}</span></div>
          </article>)}
      </section>
      <section className="admin-data-panel">
        <div className="admin-panel-heading"><h2>Recent products</h2><Link href="/admin/products">View all</Link></div>
        {!data?.latestProducts.length ? <p className="admin-data-empty">{loading ? "Loading products..." : "No products have been added yet."}</p> :
          data.latestProducts.map(product => <article className="admin-data-row" key={product.id}>
            <div><strong>{product.name}</strong><span>{product.seller_name || "Seller"} · {product.stock_quantity} in stock</span></div>
            <div><strong>{money(product.price_kobo)}</strong><span className="admin-status">{product.status}</span></div>
          </article>)}
      </section>
    </div>
    <section className="admin-data-panel admin-activity-panel">
      <div className="admin-panel-heading"><h2>Admin activity log</h2><span>Latest 8 actions</span></div>
      {!data?.latestActivity.length ? <p className="admin-data-empty">No admin actions recorded yet.</p> :
        data.latestActivity.map(item => <article className="admin-data-row" key={item.id}>
          <div><strong>{item.action.replaceAll("_"," ")}</strong><span>{item.target_type} · {item.target_id}</span></div>
          <div><strong>{item.admin_name || "Administrator"}</strong><span>{new Date(item.created_at).toLocaleString()}</span></div>
        </article>)}
    </section>
  </div>;
}
