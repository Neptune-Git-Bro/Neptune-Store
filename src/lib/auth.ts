import { createHash, randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { getDatabase } from "@/lib/d1";

const SESSION_COOKIE = "neptune_session";
const SESSION_SECONDS = 60 * 60 * 24 * 14;
// Cloudflare Workers Web Crypto supports up to 100,000 PBKDF2 iterations.
const ITERATIONS = 100_000;

type AuthAccountRow = {
  id: string;
  email: string;
  full_name: string;
  account_type: "customer" | "seller";
  status: "active" | "pending" | "suspended";
  customer_id: string | null;
  seller_id: string | null;
};

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function fromBase64(value: string): Uint8Array {
  return Uint8Array.from(atob(value), (character) => character.charCodeAt(0));
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: ITERATIONS }, key, 256);
  return `pbkdf2_sha256$${ITERATIONS}$${toBase64(salt)}$${toBase64(new Uint8Array(bits))}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, iterationText, saltText, expectedText] = stored.split("$");
  const iterations = Number(iterationText);
  if (scheme !== "pbkdf2_sha256" || !Number.isSafeInteger(iterations) || iterations < 100_000 || iterations > 100_000 || !saltText || !expectedText) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const saltBytes = fromBase64(saltText);
  const salt = new ArrayBuffer(saltBytes.byteLength);
  new Uint8Array(salt).set(saltBytes);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256);
  const actual = new Uint8Array(bits);
  const expected = fromBase64(expectedText);
  if (actual.length !== expected.length) return false;
  let difference = 0;
  for (let i = 0; i < actual.length; i++) difference |= actual[i] ^ expected[i];
  return difference === 0;
}

function digest(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(accountId: string): Promise<void> {
  const token = randomUUID() + randomUUID().replaceAll("-", "");
  const expiresAt = new Date(Date.now() + SESSION_SECONDS * 1000).toISOString();
  const db = getDatabase();
  await db.prepare("INSERT INTO auth_sessions (id,account_id,token_hash,expires_at) VALUES (?,?,?,?)")
    .bind(randomUUID(), accountId, digest(token), expiresAt).run();
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_SECONDS
  });
}

export async function getCurrentAccount(): Promise<AuthAccountRow | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token || !/^[0-9a-f-]{36}[0-9a-f]{32}$/i.test(token)) return null;
  const db = getDatabase();
  return db.prepare(`
    SELECT a.id,a.email,a.full_name,a.account_type,a.status,a.customer_id,a.seller_id
    FROM auth_sessions s INNER JOIN auth_accounts a ON a.id=s.account_id
    WHERE s.token_hash=? AND s.revoked_at IS NULL AND s.expires_at>?
    LIMIT 1
  `).bind(digest(token), new Date().toISOString()).first<AuthAccountRow>();
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    await getDatabase().prepare("UPDATE auth_sessions SET revoked_at=? WHERE token_hash=? AND revoked_at IS NULL")
      .bind(new Date().toISOString(), digest(token)).run();
  }
  store.set(SESSION_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
}

export function publicAccount(account: AuthAccountRow) {
  return {
    id: account.id,
    email: account.email,
    fullName: account.full_name,
    accountType: account.account_type,
    status: account.status
  };
}


export function isAdminAccount(account: Pick<AuthAccountRow, "email">): boolean {
  const allowed = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  return allowed.includes(account.email.toLowerCase());
}
