import { NextResponse } from "next/server";
import { getCurrentAccount, isAdminAccount } from "@/lib/auth";
import { getDatabase } from "@/lib/d1";

export const dynamic = "force-dynamic";
const STATUSES = ["pending","paid","processing","shipped","delivered","cancelled","refunded"] as const;

export async function GET(request: Request) {
  try {
    const account = await getCurrentAccount();
    if (!account || !isAdminAccount(account)) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    const params = new URL(request.url).searchParams;
    const status = params.get("status") ?? "all";
    const search = (params.get("q") ?? "").trim().slice(0, 100);
    if (status !== "all" && !STATUSES.includes(status as typeof STATUSES[number])) return NextResponse.json({ error: "Choose a valid order status." }, { status: 400 });
    const conditions: string[] = [];
    const values: string[] = [];
    if (status !== "all") { conditions.push("o.status = ?"); values.push(status); }
    if (search) { conditions.push("(o.order_number LIKE ? OR c.full_name LIKE ? OR c.email LIKE ?)"); const pattern = "%" + search + "%"; values.push(pattern, pattern, pattern); }
    const where = conditions.length ? "WHERE " + conditions.join(" AND ") : "";
    const sql = "SELECT o.id,o.order_number,o.status,o.subtotal_kobo,o.delivery_fee_kobo,o.total_kobo,o.shipping_address_snapshot,o.created_at,o.updated_at,c.full_name AS customer_name,c.email AS customer_email,c.phone AS customer_phone,(SELECT COUNT(*) FROM order_items oi WHERE oi.order_id=o.id) AS item_count,(SELECT COUNT(*) FROM order_items oi WHERE oi.order_id=o.id AND oi.fulfillment_status='pending') AS pending_items,(SELECT COUNT(*) FROM order_items oi WHERE oi.order_id=o.id AND oi.fulfillment_status='processing') AS processing_items,(SELECT COUNT(*) FROM order_items oi WHERE oi.order_id=o.id AND oi.fulfillment_status='shipped') AS shipped_items,(SELECT COUNT(*) FROM order_items oi WHERE oi.order_id=o.id AND oi.fulfillment_status='delivered') AS delivered_items FROM orders o LEFT JOIN customers c ON c.id=o.customer_id " + where + " ORDER BY o.created_at DESC LIMIT 250";
    const { results } = await getDatabase().prepare(sql).bind(...values).all<Record<string, unknown>>();
    return NextResponse.json({ orders: results, count: results.length, limit: 250 });
  } catch { return NextResponse.json({ error: "Could not load marketplace orders." }, { status: 503 }); }
}