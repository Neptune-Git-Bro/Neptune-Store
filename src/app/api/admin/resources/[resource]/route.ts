import { NextResponse } from "next/server";
import { getCurrentAccount, isAdminAccount } from "@/lib/auth";
import { getDatabase } from "@/lib/d1";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ resource: string }> };

export async function GET(_request: Request, context: Context) {
  try {
    const account = await getCurrentAccount();
    if (!account || !isAdminAccount(account)) {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }

    const { resource } = await context.params;
    const db = getDatabase();

    if (resource === "customers") {
      const { results } = await db.prepare(`
        SELECT c.id,c.full_name,c.email,c.phone,c.created_at,a.status AS account_status
        FROM customers c LEFT JOIN auth_accounts a ON a.customer_id=c.id
        ORDER BY c.created_at DESC LIMIT 200
      `).all<Record<string, unknown>>();
      return NextResponse.json({ resource, rows: results });
    }

    if (resource === "products") {
      const { results } = await db.prepare(`
        SELECT p.id,p.name,p.category,p.price_kobo,p.stock_quantity,p.status,p.created_at,
          s.display_name AS seller_name,s.email AS seller_email
        FROM products p LEFT JOIN sellers s ON s.id=p.seller_id
        ORDER BY p.created_at DESC LIMIT 200
      `).all<Record<string, unknown>>();
      return NextResponse.json({ resource, rows: results });
    }

    if (resource === "orders") {
      const { results } = await db.prepare(`
        SELECT o.id,o.order_number,o.status,o.subtotal_kobo,o.delivery_fee_kobo,
          o.total_kobo,o.created_at,c.full_name AS customer_name,c.email AS customer_email,
          (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id=o.id) AS item_count
        FROM orders o LEFT JOIN customers c ON c.id=o.customer_id
        ORDER BY o.created_at DESC LIMIT 200
      `).all<Record<string, unknown>>();
      return NextResponse.json({ resource, rows: results });
    }

    return NextResponse.json({ error: "Unknown admin resource." }, { status: 404 });
  } catch {
    return NextResponse.json({ error: "Could not load this management view." }, { status: 503 });
  }
}
