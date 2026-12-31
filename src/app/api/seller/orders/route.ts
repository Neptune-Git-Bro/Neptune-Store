import { NextResponse } from "next/server";
import { getCurrentAccount } from "@/lib/auth";
import { getDatabase } from "@/lib/d1";

export const dynamic = "force-dynamic";

async function activeSeller() {
  const account = await getCurrentAccount();
  if (!account || account.account_type!=="seller" || !account.seller_id || account.status!=="active") {
    return { error:NextResponse.json({error:"An approved seller account is required."},{status:403}) };
  }
  const seller = await getDatabase().prepare("SELECT id,status FROM sellers WHERE id=? LIMIT 1")
    .bind(account.seller_id).first<{id:string;status:string}>();
  if (!seller || seller.status!=="active") return { error:NextResponse.json({error:"Your seller account is not active."},{status:403}) };
  return { account,sellerId:seller.id };
}

export async function GET() {
  try {
    const access=await activeSeller();
    if("error" in access) return access.error;
    const {results}=await getDatabase().prepare(`
      SELECT oi.id AS item_id,oi.order_id,oi.product_id,oi.product_name_snapshot,
        oi.quantity,oi.unit_price_kobo,oi.line_total_kobo,oi.fulfillment_status,
        o.order_number,o.status AS order_status,o.created_at,o.shipping_address_snapshot,
        c.full_name AS customer_name,c.phone AS customer_phone
      FROM order_items oi
      JOIN orders o ON o.id=oi.order_id
      JOIN customers c ON c.id=o.customer_id
      WHERE oi.seller_id=? AND o.status IN ('paid','processing','shipped','delivered')
      ORDER BY o.created_at DESC LIMIT 200
    `).bind(access.sellerId).all<Record<string,unknown>>();
    return NextResponse.json({orders:results});
  } catch {
    return NextResponse.json({error:"Could not load seller orders."},{status:503});
  }
}
