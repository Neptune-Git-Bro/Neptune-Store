import { NextResponse } from "next/server";
import { getCurrentAccount } from "@/lib/auth";
import { getDatabase } from "@/lib/d1";

export const dynamic="force-dynamic";

export async function GET(){
  try{
    const account=await getCurrentAccount();
    if(!account||account.account_type!=="customer"||!account.customer_id||account.status!=="active"){
      return NextResponse.json({error:"Sign in with your customer account to view orders."},{status:401});
    }
    const {results}=await getDatabase().prepare(`
      SELECT o.id AS order_id,o.order_number,o.status AS order_status,o.total_kobo,o.created_at,
        oi.id AS item_id,oi.product_name_snapshot,oi.quantity,oi.unit_price_kobo,
        oi.line_total_kobo,oi.fulfillment_status
      FROM orders o LEFT JOIN order_items oi ON oi.order_id=o.id
      WHERE o.customer_id=?
      ORDER BY o.created_at DESC,oi.id ASC
      LIMIT 500
    `).bind(account.customer_id).all<Record<string,unknown>>();
    return NextResponse.json({items:results});
  }catch{
    return NextResponse.json({error:"Could not load your orders."},{status:503});
  }
}
