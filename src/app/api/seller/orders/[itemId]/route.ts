import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getCurrentAccount } from "@/lib/auth";
import { getDatabase } from "@/lib/d1";

export const dynamic = "force-dynamic";
type Context={params:Promise<{itemId:string}>};

export async function PATCH(request:Request,context:Context) {
  try {
    const account=await getCurrentAccount();
    if(!account || account.account_type!=="seller" || !account.seller_id || account.status!=="active") {
      return NextResponse.json({error:"An approved seller account is required."},{status:403});
    }
    const db=getDatabase();
    const seller=await db.prepare("SELECT id,status FROM sellers WHERE id=? LIMIT 1")
      .bind(account.seller_id).first<{id:string;status:string}>();
    if(!seller || seller.status!=="active") return NextResponse.json({error:"Your seller account is not active."},{status:403});
    const {itemId}=await context.params;
    if(!itemId || itemId.length>128) return NextResponse.json({error:"Invalid order item."},{status:400});
    const body:unknown=await request.json();
    const action=body&&typeof body==="object"&&"status" in body&&typeof body.status==="string"?body.status:"";
    const item=await db.prepare("SELECT oi.id,oi.order_id,oi.fulfillment_status,o.status AS order_status FROM order_items oi JOIN orders o ON o.id=oi.order_id WHERE oi.id=? AND oi.seller_id=? LIMIT 1")
      .bind(itemId,seller.id).first<{id:string;order_id:string;fulfillment_status:string;order_status:string}>();
    if(!item) return NextResponse.json({error:"Order item not found."},{status:404});
    if(!["paid","processing","shipped","delivered"].includes(item.order_status)) return NextResponse.json({error:"This order is no longer available for fulfillment."},{status:409});
    const allowed:Record<string,string>={pending:"processing",processing:"shipped",shipped:"delivered"};
    if(allowed[item.fulfillment_status]!==action) {
      return NextResponse.json({error:"This fulfillment status change is not allowed."},{status:409});
    }
    const now=new Date().toISOString();
    await db.batch([
      db.prepare("UPDATE order_items SET fulfillment_status=? WHERE id=? AND seller_id=? AND fulfillment_status=?")
        .bind(action,itemId,seller.id,item.fulfillment_status),
      db.prepare(`INSERT INTO seller_order_events (id,seller_id,auth_account_id,order_item_id,previous_status,new_status)
        SELECT ?,?,?,?,?,? WHERE EXISTS (SELECT 1 FROM order_items WHERE id=? AND fulfillment_status=?)`)
        .bind(randomUUID(),seller.id,account.id,itemId,item.fulfillment_status,action,itemId,action),
      db.prepare(`UPDATE orders SET status=CASE
        WHEN NOT EXISTS (SELECT 1 FROM order_items WHERE order_id=? AND fulfillment_status<>'delivered') THEN 'delivered'
        WHEN EXISTS (SELECT 1 FROM order_items WHERE order_id=? AND fulfillment_status='shipped')
          AND NOT EXISTS (SELECT 1 FROM order_items WHERE order_id=? AND fulfillment_status NOT IN ('shipped','delivered')) THEN 'shipped'
        WHEN EXISTS (SELECT 1 FROM order_items WHERE order_id=? AND fulfillment_status IN ('processing','shipped','delivered')) THEN 'processing'
        ELSE status END,updated_at=? WHERE id=? AND status IN ('paid','processing','shipped','delivered')`)
        .bind(item.order_id,item.order_id,item.order_id,item.order_id,now,item.order_id)
    ]);
    const updated=await db.prepare("SELECT fulfillment_status FROM order_items WHERE id=? AND seller_id=?")
      .bind(itemId,seller.id).first<{fulfillment_status:string}>();
    if(updated?.fulfillment_status!==action) return NextResponse.json({error:"The order item changed before your update. Refresh and try again."},{status:409});
    return NextResponse.json({message:"Order item marked as "+action+".",status:action});
  } catch {
    return NextResponse.json({error:"Could not update this order item."},{status:503});
  }
}
