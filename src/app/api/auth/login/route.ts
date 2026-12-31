import { NextResponse } from "next/server";
import { createSession, publicAccount, verifyPassword } from "@/lib/auth";
import { getDatabase } from "@/lib/d1";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    if (typeof body !== "object" || body === null) return NextResponse.json({ error: "Enter your email and password." }, { status: 400 });
    const data = body as Record<string, unknown>;
    const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
    const password = typeof data.password === "string" ? data.password : "";
    if (!email || !password || email.length > 254 || password.length > 128) return NextResponse.json({ error: "Email or password is incorrect." }, { status: 400 });
    const account = await getDatabase().prepare("SELECT id,email,full_name,account_type,status,customer_id,seller_id,password_hash FROM auth_accounts WHERE email=? LIMIT 1")
      .bind(email).first<{id:string;email:string;full_name:string;account_type:"customer"|"seller";status:"active"|"pending"|"suspended";customer_id:string|null;seller_id:string|null;password_hash:string}>();
    if (!account || !(await verifyPassword(password, account.password_hash))) return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
    if (account.status === "suspended") return NextResponse.json({ error: "This account is currently suspended. Contact support." }, { status: 403 });
    await createSession(account.id);
    return NextResponse.json({ account: publicAccount(account) });
  } catch {
    return NextResponse.json({ error: "Sign in is temporarily unavailable. Please try again." }, { status: 503 });
  }
}
