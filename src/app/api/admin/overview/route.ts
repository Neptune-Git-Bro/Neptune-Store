import { NextResponse } from "next/server";
import { getCurrentAccount, isAdminAccount } from "@/lib/auth";
import { getDatabase } from "@/lib/d1";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const account = await getCurrentAccount();
    if (!account || !isAdminAccount(account)) {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }

    const db = getDatabase();
    const [customers, sellers, pendingSellers, products, activeProducts, orders, revenue, latestOrders, latestProducts, latestActivity] = await Promise.all([
      db.prepare("SELECT COUNT(*) AS total FROM customers").first<{total:number}>(),
      db.prepare("SELECT COUNT(*) AS total FROM sellers").first<{total:number}>(),
      db.prepare("SELECT COUNT(*) AS total FROM sellers WHERE status='pending'").first<{total:number}>(),
      db.prepare("SELECT COUNT(*) AS total FROM products").first<{total:number}>(),
      db.prepare("SELECT COUNT(*) AS total FROM products WHERE status='active'").first<{total:number}>(),
      db.prepare("SELECT COUNT(*) AS total FROM orders").first<{total:number}>(),
      db.prepare("SELECT COALESCE(SUM(total_kobo),0) AS total FROM orders WHERE status IN ('paid','processing','shipped','delivered')").first<{total:number}>(),
      db.prepare("SELECT o.id,o.order_number,o.status,o.total_kobo,o.created_at,c.full_name AS customer_name FROM orders o LEFT JOIN customers c ON c.id=o.customer_id ORDER BY o.created_at DESC LIMIT 6").all<Record<string,unknown>>(),
      db.prepare("SELECT p.id,p.name,p.status,p.price_kobo,p.stock_quantity,s.display_name AS seller_name FROM products p LEFT JOIN sellers s ON s.id=p.seller_id ORDER BY p.created_at DESC LIMIT 6").all<Record<string,unknown>>(),
      db.prepare("SELECT l.id,l.action,l.target_type,l.target_id,l.created_at,a.full_name AS admin_name FROM admin_audit_logs l LEFT JOIN auth_accounts a ON a.id=l.admin_account_id ORDER BY l.created_at DESC LIMIT 8").all<Record<string,unknown>>()
    ]);

    return NextResponse.json({
      stats: {
        customers: customers?.total ?? 0,
        sellers: sellers?.total ?? 0,
        pendingSellers: pendingSellers?.total ?? 0,
        products: products?.total ?? 0,
        activeProducts: activeProducts?.total ?? 0,
        orders: orders?.total ?? 0,
        revenueKobo: revenue?.total ?? 0
      },
      latestOrders: latestOrders.results,
      latestProducts: latestProducts.results,
      latestActivity: latestActivity.results
    });
  } catch {
    return NextResponse.json({ error: "Could not load the admin overview." }, { status: 503 });
  }
}
