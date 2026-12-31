"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type Row = Record<string, string | number | null>;
type Resource = "customers" | "products" | "orders";

const labels: Record<Resource,string> = {
  customers: "Customer management",
  products: "Product oversight",
  orders: "Order monitoring"
};

const columns: Record<Resource,{key:string;label:string;money?:boolean;date?:boolean}[]> = {
  customers: [
    {key:"full_name",label:"Customer"},
    {key:"email",label:"Email"},
    {key:"phone",label:"Phone"},
    {key:"account_status",label:"Account status"},
    {key:"created_at",label:"Joined",date:true}
  ],
  products: [
    {key:"name",label:"Product"},
    {key:"seller_name",label:"Seller"},
    {key:"category",label:"Category"},
    {key:"price_kobo",label:"Price",money:true},
    {key:"stock_quantity",label:"Stock"},
    {key:"status",label:"Status"}
  ],
  orders: [
    {key:"order_number",label:"Order"},
    {key:"customer_name",label:"Customer"},
    {key:"item_count",label:"Items"},
    {key:"total_kobo",label:"Total",money:true},
    {key:"status",label:"Status"},
    {key:"created_at",label:"Placed",date:true}
  ]
};

function display(value: string | number | null, money = false, date = false) {
  if (value === null || value === undefined || value === "") return "Not provided";
  if (money && typeof value === "number") return new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN",maximumFractionDigits:0}).format(value/100);
  if (date && typeof value === "string") return new Date(value).toLocaleDateString("en-NG",{day:"numeric",month:"short",year:"numeric"});
  return String(value);
}

function actionsFor(resource: Resource,row: Row): {action:string;label:string;confirm:string}[] {
  const status = String(resource === "customers" ? row.account_status ?? "" : row.status ?? "");
  if (resource === "customers") {
    if (status === "active") return [{action:"suspend",label:"Suspend",confirm:"Suspend this customer's ability to sign in?"}];
    if (status === "suspended") return [{action:"reactivate",label:"Reactivate",confirm:"Restore this customer's ability to sign in?"}];
  }
  if (resource === "products") {
    if (status === "active") return [{action:"draft",label:"Move to draft",confirm:"Remove this product from the active catalogue?"},{action:"archive",label:"Archive",confirm:"Archive this product listing?"}];
    if (status === "draft") return [{action:"activate",label:"Activate",confirm:"Publish this product? The seller must already be approved."},{action:"archive",label:"Archive",confirm:"Archive this product listing?"}];
    if (status === "archived") return [{action:"draft",label:"Restore to draft",confirm:"Restore this product as a draft?"}];
  }
  if (resource === "orders") {
    if (status === "pending") return [{action:"cancelled",label:"Cancel order",confirm:"Cancel this pending order?"}];
    if (status === "paid") return [{action:"processing",label:"Start processing",confirm:"Move this paid order to processing?"},{action:"cancelled",label:"Cancel order",confirm:"Cancel this paid order? Confirm the refund separately with the payment provider."}];
    if (status === "processing") return [{action:"shipped",label:"Mark shipped",confirm:"Mark this order as shipped?"},{action:"cancelled",label:"Cancel order",confirm:"Cancel this order? Confirm the refund separately with the payment provider."}];
    if (status === "shipped") return [{action:"delivered",label:"Mark delivered",confirm:"Confirm that this order has been delivered?"}];
  }
  return [];
}

export function AdminResourceTable({ resource }: { resource: Resource }) {
  const [rows,setRows] = useState<Row[]>([]);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState("");
  const [notice,setNotice] = useState("");
  const [busy,setBusy] = useState("");
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/admin/resources/"+resource,{cache:"no-store"});
      const result = await response.json() as {rows?:Row[];error?:string};
      if (!response.ok) throw new Error(result.error || "Unable to load records.");
      setRows(result.rows ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load records.");
    } finally { setLoading(false); }
  },[resource]);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); },[load]);

  async function performAction(row: Row, action: string, confirmation: string) {
    if (!window.confirm(confirmation)) return;
    const id = String(row.id ?? "");
    setBusy(id); setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/resources/"+resource+"/"+encodeURIComponent(id),{
        method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({action})
      });
      const result = await response.json() as {message?:string;error?:string};
      if (!response.ok) throw new Error(result.error || "Action failed.");
      setNotice(result.message || "Action completed.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed.");
    } finally { setBusy(""); }
  }

  return <main className="portal-page admin-resource-page">
    <header className="site-header">
      <Link className="brand" href="/" aria-label="Neptune Store home"><span className="brand-mark" aria-hidden="true"/><span>Neptune<span className="brand-light"> Store</span></span></Link>
      <div className="admin-header-actions"><Link className="sign-in" href="/admin">Admin home</Link><Link className="sign-in" href="/admin/sellers">Seller reviews</Link></div>
    </header>
    <section className="admin-page-intro">
      <div className="eyebrow">ADMIN WORKSPACE</div>
      <h1>{labels[resource]}</h1>
      <p>Live records from Neptune Store. Administrative changes are confirmed and recorded.</p>
    </section>
    <section className="admin-resource-content">
      <div className="admin-resource-toolbar"><span>{rows.length} records shown, maximum 200</span><button type="button" className="admin-refresh-button" onClick={() => void load()} disabled={loading}>{loading ? "Loading..." : "Refresh"}</button></div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {notice && <p className="admin-action-notice" role="status">{notice}</p>}
      {loading && !rows.length ? <p className="admin-data-empty">Loading records...</p> : !rows.length ? <p className="admin-data-empty">No {resource} found yet.</p> :
        <div className="admin-table-scroll"><table className="admin-record-table"><thead><tr>{columns[resource].map(col=><th key={col.key}>{col.label}</th>)}<th>Actions</th></tr></thead>
          <tbody>{rows.map((row,index)=><tr key={String(row.id ?? index)}>{columns[resource].map(col=><td key={col.key}>{display(row[col.key] ?? null,col.money,col.date)}</td>)}<td><div className="admin-row-actions">{actionsFor(resource,row).map(item=><button key={item.action} type="button" className="admin-row-action" disabled={busy===String(row.id)} onClick={()=>void performAction(row,item.action,item.confirm)}>{busy===String(row.id)?"Saving...":item.label}</button>)}{actionsFor(resource,row).length===0 && <span className="admin-no-action">No action</span>}</div></td></tr>)}</tbody>
        </table></div>}
    </section>
  </main>;
}
