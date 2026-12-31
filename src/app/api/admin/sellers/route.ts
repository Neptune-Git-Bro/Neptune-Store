import { NextResponse } from "next/server";
import { getCurrentAccount, isAdminAccount } from "@/lib/auth";
import { getDatabase } from "@/lib/d1";

export const dynamic = "force-dynamic";

async function requireAdmin() {
  const account = await getCurrentAccount();
  if (!account || !isAdminAccount(account)) return null;
  return account;
}

export async function GET() {
  try {
    if (!await requireAdmin()) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    const { results } = await getDatabase().prepare(`
      SELECT s.id,s.display_name,s.email,s.status,s.created_at
      FROM sellers s
      WHERE s.status='pending'
      ORDER BY s.created_at ASC
    `).all<{id:string;display_name:string;email:string;status:string;created_at:string}>();
    return NextResponse.json({ sellers: results });
  } catch {
    return NextResponse.json({ error: "Could not load seller applications." }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    const body: unknown = await request.json();
    if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid review request." }, { status: 400 });
    const data = body as Record<string, unknown>;
    const sellerId = typeof data.sellerId === "string" ? data.sellerId : "";
    const decision = data.decision;
    if (!sellerId || (decision !== "approve" && decision !== "reject")) {
      return NextResponse.json({ error: "Choose a valid seller and decision." }, { status: 400 });
    }
    const status = decision === "approve" ? "active" : "suspended";
    const db = getDatabase();
    const seller = await db.prepare("SELECT id FROM sellers WHERE id=? AND status='pending' LIMIT 1")
      .bind(sellerId).first<{id:string}>();
    if (!seller) return NextResponse.json({ error: "This application is no longer pending." }, { status: 409 });
    await db.batch([
      db.prepare("UPDATE sellers SET status=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=? AND status='pending'").bind(status,sellerId),
      db.prepare("UPDATE auth_accounts SET status=? WHERE seller_id=? AND account_type='seller' AND status='pending'").bind(status,sellerId),
      db.prepare("INSERT INTO admin_audit_logs (id,admin_account_id,action,target_type,target_id,details_json) VALUES (?,?,?,?,?,?)")
        .bind(crypto.randomUUID(),admin.id,"seller_"+decision,"seller",sellerId,JSON.stringify({newStatus:status}))
    ]);
    return NextResponse.json({ message: decision === "approve" ? "Seller approved." : "Seller application rejected." });
  } catch {
    return NextResponse.json({ error: "The seller application could not be updated." }, { status: 503 });
  }
}
