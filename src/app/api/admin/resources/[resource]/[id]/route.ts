import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getCurrentAccount, isAdminAccount } from "@/lib/auth";
import { getDatabase } from "@/lib/d1";

export const dynamic = "force-dynamic";
type Context = { params: Promise<{ resource: string; id: string }> };

export async function PATCH(request: Request, context: Context) {
  try {
    const admin = await getCurrentAccount();
    if (!admin || !isAdminAccount(admin)) {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }

    const { resource, id } = await context.params;
    if (!id || id.length > 128) return NextResponse.json({ error: "Invalid record." }, { status: 400 });
    const body: unknown = await request.json();
    if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid action." }, { status: 400 });
    const action = (body as Record<string, unknown>).action;
    const db = getDatabase();
    const auditId = randomUUID();
    const now = new Date().toISOString();

    if (resource === "customers") {
      if (action !== "suspend" && action !== "reactivate") {
        return NextResponse.json({ error: "Choose suspend or reactivate." }, { status: 400 });
      }
      const customer = await db.prepare("SELECT id FROM customers WHERE id=? LIMIT 1").bind(id).first<{id:string}>();
      if (!customer) return NextResponse.json({ error: "Customer not found." }, { status: 404 });
      const account = await db.prepare("SELECT id,status FROM auth_accounts WHERE customer_id=? LIMIT 1")
        .bind(id).first<{id:string;status:string}>();
      if (!account) return NextResponse.json({ error: "No customer login account is linked to this record." }, { status: 409 });
      if (account.status === "pending") return NextResponse.json({ error: "Pending accounts cannot be managed here." }, { status: 409 });
      const nextStatus = action === "suspend" ? "suspended" : "active";
      if (account.status === nextStatus) return NextResponse.json({ message: "Account already has that status." });
      await db.batch([
        db.prepare("UPDATE auth_accounts SET status=?,updated_at=? WHERE id=?").bind(nextStatus,now,account.id),
        db.prepare("INSERT INTO admin_audit_logs (id,admin_account_id,action,target_type,target_id,details_json) VALUES (?,?,?,?,?,?)")
          .bind(auditId,admin.id,action,"customer",id,JSON.stringify({previousStatus:account.status,newStatus:nextStatus}))
      ]);
      return NextResponse.json({ message: action === "suspend" ? "Customer account suspended." : "Customer account reactivated.",status:nextStatus });
    }

    if (resource === "products") {
      if (action !== "draft" && action !== "activate" && action !== "archive") {
        return NextResponse.json({ error: "Choose draft, activate or archive." }, { status: 400 });
      }
      const product = await db.prepare("SELECT p.id,p.status,s.status AS seller_status FROM products p JOIN sellers s ON s.id=p.seller_id WHERE p.id=? LIMIT 1")
        .bind(id).first<{id:string;status:string;seller_status:string}>();
      if (!product) return NextResponse.json({ error: "Product not found." }, { status: 404 });
      const nextStatus = action === "activate" ? "active" : action === "archive" ? "archived" : "draft";
      if (nextStatus === "active" && product.seller_status !== "active") {
        return NextResponse.json({ error: "Approve the seller before activating their products." }, { status: 409 });
      }
      if (product.status === nextStatus) return NextResponse.json({ message: "Product already has that status." });
      await db.batch([
        db.prepare("UPDATE products SET status=?,updated_at=? WHERE id=?").bind(nextStatus,now,id),
        db.prepare("INSERT INTO admin_audit_logs (id,admin_account_id,action,target_type,target_id,details_json) VALUES (?,?,?,?,?,?)")
          .bind(auditId,admin.id,action,"product",id,JSON.stringify({previousStatus:product.status,newStatus:nextStatus}))
      ]);
      return NextResponse.json({ message: "Product status updated.",status:nextStatus });
    }

    if (resource === "orders") {
      const allowed: Record<string,string[]> = {
        pending: ["cancelled"],
        paid: ["processing","cancelled"],
        processing: ["shipped","cancelled"],
        shipped: ["delivered"]
      };
      if (typeof action !== "string") return NextResponse.json({ error: "Choose a valid order status." }, { status: 400 });
      const order = await db.prepare("SELECT id,status FROM orders WHERE id=? LIMIT 1")
        .bind(id).first<{id:string;status:string}>();
      if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
      if (!allowed[order.status]?.includes(action)) {
        return NextResponse.json({ error: "That order status transition is not allowed." }, { status: 409 });
      }
      await db.batch([
        db.prepare("UPDATE orders SET status=?,updated_at=? WHERE id=? AND status=?").bind(action,now,id,order.status),
        db.prepare("INSERT INTO admin_audit_logs (id,admin_account_id,action,target_type,target_id,details_json) VALUES (?,?,?,?,?,?)")
          .bind(auditId,admin.id,"order_status_"+action,"order",id,JSON.stringify({previousStatus:order.status,newStatus:action}))
      ]);
      return NextResponse.json({ message: "Order status updated.",status:action });
    }

    return NextResponse.json({ error: "Unknown admin resource." }, { status: 404 });
  } catch {
    return NextResponse.json({ error: "The admin action could not be completed." }, { status: 503 });
  }
}
