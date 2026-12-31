import { NextResponse } from "next/server";
import { createSession, publicAccount, verifyPassword } from "@/lib/auth";
import { getDatabase } from "@/lib/d1";
import { createHash, randomUUID } from "node:crypto";

export const dynamic = "force-dynamic";

function key(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    if (typeof body !== "object" || body === null) return NextResponse.json({ error: "Enter your email and password." }, { status: 400 });
    const data = body as Record<string, unknown>;
    const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
    const password = typeof data.password === "string" ? data.password : "";
    if (!email || !password || email.length > 254 || password.length > 128) return NextResponse.json({ error: "Email or password is incorrect." }, { status: 400 });

    const db = getDatabase();
    const emailKey = key(email);
    const forwardedIp = request.headers.get("cf-connecting-ip") || request.headers.get("x-real-ip") || "unknown";
    const ipKey = key(forwardedIp);
    await db.prepare("DELETE FROM auth_login_attempts WHERE created_at < ?").bind(new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()).run();
    await db.prepare("INSERT INTO auth_login_attempts (id,email_key,ip_key) VALUES (?,?,?)").bind(randomUUID(),emailKey,ipKey).run();
    const limits = await db.prepare(`
      SELECT
        SUM(CASE WHEN email_key=? THEN 1 ELSE 0 END) AS email_attempts,
        SUM(CASE WHEN ip_key=? THEN 1 ELSE 0 END) AS ip_attempts
      FROM auth_login_attempts
      WHERE created_at > ?
    `).bind(emailKey,ipKey,new Date(Date.now() - 15 * 60 * 1000).toISOString())
      .first<{email_attempts:number|null;ip_attempts:number|null}>();
    if ((limits?.email_attempts ?? 0) > 10 || (limits?.ip_attempts ?? 0) > 30) {
      return NextResponse.json({ error: "Too many sign in attempts. Please wait 15 minutes and try again." }, { status: 429 });
    }

    const account = await db.prepare("SELECT id,email,full_name,account_type,status,customer_id,seller_id,password_hash FROM auth_accounts WHERE email=? LIMIT 1")
      .bind(email).first<{id:string;email:string;full_name:string;account_type:"customer"|"seller";status:"active"|"pending"|"suspended";customer_id:string|null;seller_id:string|null;password_hash:string}>();
    if (!account || !(await verifyPassword(password, account.password_hash))) return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
    if (account.status === "suspended") return NextResponse.json({ error: "This account is currently suspended. Contact support." }, { status: 403 });
    await createSession(account.id);
    return NextResponse.json({ account: publicAccount(account) });
  } catch (error) {
    console.error("Neptune Store login failed:", error instanceof Error ? error.message : "Unknown server error");
    return NextResponse.json({ error: "Sign in is temporarily unavailable. Please try again." }, { status: 503 });
  }
}
