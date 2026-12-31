import { createHash, randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { getDatabase } from "@/lib/d1";

const COOKIE_NAME = "markethub_cart";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30;

export async function getGuestCartId(): Promise<string> {
  const cookieStore = await cookies();
  let token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token || !/^[0-9a-f-]{36}$/i.test(token)) {
    token = randomUUID();
    cookieStore.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: COOKIE_MAX_AGE
    });
  }

  const tokenHash = createHash("sha256").update(token).digest("hex");
  const db = getDatabase();
  const existing = await db
    .prepare("SELECT id FROM carts WHERE guest_token_hash = ? AND status = 'active' LIMIT 1")
    .bind(tokenHash)
    .first<{ id: string }>();

  if (existing) return existing.id;

  const cartId = randomUUID();
  await db
    .prepare("INSERT INTO carts (id, guest_token_hash, status) VALUES (?, ?, 'active')")
    .bind(cartId, tokenHash)
    .run();

  return cartId;
}
