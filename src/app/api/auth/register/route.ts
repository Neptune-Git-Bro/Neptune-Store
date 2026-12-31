import { NextResponse } from "next/server";
import { createSession, hashPassword, publicAccount } from "@/lib/auth";
import { getDatabase } from "@/lib/d1";
import { randomUUID } from "node:crypto";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    if (typeof body !== "object" || body === null) return NextResponse.json({ error: "Invalid registration details." }, { status: 400 });
    const data = body as Record<string, unknown>;
    const fullName = typeof data.fullName === "string" ? data.fullName.trim() : "";
    const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
    const password = typeof data.password === "string" ? data.password : "";
    const accountType = data.accountType;
    if (fullName.length < 2 || fullName.length > 80) return NextResponse.json({ error: "Enter your name (2 to 80 characters)." }, { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    if (password.length < 10 || password.length > 128) return NextResponse.json({ error: "Use a password between 10 and 128 characters." }, { status: 400 });
    if (accountType !== "customer" && accountType !== "seller") return NextResponse.json({ error: "Choose a customer or seller account." }, { status: 400 });

    const db = getDatabase();
    const existing = await db.prepare("SELECT id FROM auth_accounts WHERE email=?").bind(email).first<{ id: string }>();
    if (existing) return NextResponse.json({ error: "An account with this email already exists. Try signing in." }, { status: 409 });

    const id = randomUUID();
    const linkedId = randomUUID();
    const passwordHash = await hashPassword(password);
    if (accountType === "customer") {
      await db.prepare("INSERT INTO customers (id,email,full_name) VALUES (?,?,?)").bind(linkedId,email,fullName).run();
      await db.prepare("INSERT INTO auth_accounts (id,email,password_hash,full_name,account_type,status,customer_id) VALUES (?,?,?,?,?,'active',?)")
        .bind(id,email,passwordHash,fullName,accountType,linkedId).run();
    } else {
      const slug = `seller-${id.replaceAll("-", "").slice(0, 16)}`;
      await db.prepare("INSERT INTO sellers (id,display_name,slug,email,status) VALUES (?,?,?,?,'pending')")
        .bind(linkedId,fullName,slug,email).run();
      await db.prepare("INSERT INTO auth_accounts (id,email,password_hash,full_name,account_type,status,seller_id) VALUES (?,?,?,?,?,'pending',?)")
        .bind(id,email,passwordHash,fullName,accountType,linkedId).run();
    }
    const account = await db.prepare("SELECT id,email,full_name,account_type,status,customer_id,seller_id FROM auth_accounts WHERE id=?")
      .bind(id).first<{id:string;email:string;full_name:string;account_type:"customer"|"seller";status:"active"|"pending"|"suspended";customer_id:string|null;seller_id:string|null}>();
    if (!account) return NextResponse.json({ error: "Could not create your account." }, { status: 500 });
    await createSession(id);
    return NextResponse.json({ account: publicAccount(account) }, { status: 201 });
  } catch (error) {
    console.error("Neptune Store registration failed:", error instanceof Error ? error.message : "Unknown server error");
    return NextResponse.json({ error: "Registration could not be completed. Please try again." }, { status: 503 });
  }
}
