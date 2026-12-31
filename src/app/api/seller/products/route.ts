import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getCurrentAccount } from "@/lib/auth";
import { getDatabase } from "@/lib/d1";

export const dynamic = "force-dynamic";

const categories = ["Electronics", "Fashion", "Home & Living", "Beauty", "Sports"] as const;

async function getActiveSeller() {
  const account = await getCurrentAccount();
  if (!account || account.account_type !== "seller" || !account.seller_id) {
    return { response: NextResponse.json({ error: "Sign in with a seller account to continue." }, { status: 401 }) };
  }
  const seller = await getDatabase()
    .prepare("SELECT id,status FROM sellers WHERE id=? LIMIT 1")
    .bind(account.seller_id)
    .first<{ id: string; status: string }>();
  if (!seller || seller.status !== "active" || account.status !== "active") {
    return { response: NextResponse.json({ error: "Your seller account must be approved before you can manage products." }, { status: 403 }) };
  }
  return { sellerId: seller.id };
}

export async function GET() {
  try {
    const access = await getActiveSeller();
    if ("response" in access) return access.response;
    const { results } = await getDatabase().prepare(`
      SELECT id,name,description,category,price_kobo,compare_at_price_kobo,
             stock_quantity,status,image_url,created_at,updated_at
      FROM products WHERE seller_id=? ORDER BY created_at DESC
    `).bind(access.sellerId).all();
    return NextResponse.json({ products: results });
  } catch {
    return NextResponse.json({ error: "Could not load your products." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    const access = await getActiveSeller();
    if ("response" in access) return access.response;
    const body: unknown = await request.json();
    if (!body || typeof body !== "object") return NextResponse.json({ error: "Enter valid product details." }, { status: 400 });
    const data = body as Record<string, unknown>;
    const name = typeof data.name === "string" ? data.name.trim() : "";
    const description = typeof data.description === "string" ? data.description.trim() : "";
    const category = data.category;
    const priceNaira = Number(data.priceNaira);
    const stockQuantity = Number(data.stockQuantity);
    const imageUrl = typeof data.imageUrl === "string" && data.imageUrl.trim() ? data.imageUrl.trim() : null;
    if (name.length < 3 || name.length > 100) return NextResponse.json({ error: "Product name must be between 3 and 100 characters." }, { status: 400 });
    if (description.length < 10 || description.length > 2000) return NextResponse.json({ error: "Description must be between 10 and 2,000 characters." }, { status: 400 });
    if (!categories.includes(category as (typeof categories)[number])) return NextResponse.json({ error: "Choose a valid product category." }, { status: 400 });
    if (!Number.isFinite(priceNaira) || priceNaira <= 0 || priceNaira > 100000000) return NextResponse.json({ error: "Enter a valid price." }, { status: 400 });
    if (!Number.isSafeInteger(stockQuantity) || stockQuantity < 0 || stockQuantity > 1000000) return NextResponse.json({ error: "Stock must be a whole number between 0 and 1,000,000." }, { status: 400 });
    if (imageUrl) {
      try { if (new URL(imageUrl).protocol !== "https:") throw new Error(); }
      catch { return NextResponse.json({ error: "Product image must be a valid HTTPS URL." }, { status: 400 }); }
    }
    const db = getDatabase();
    const id = String(Date.now()) + String(Math.floor(Math.random() * 9000 + 1000));
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + id.slice(-6);
    await db.prepare(`
      INSERT INTO products (id,seller_id,name,slug,description,category,price_kobo,stock_quantity,status,image_url)
      VALUES (?,?,?,?,?,?,?,?,?,?)
    `).bind(id,access.sellerId,name,slug,description,category,Math.round(priceNaira * 100),stockQuantity,stockQuantity > 0 ? "active" : "draft",imageUrl).run();
    return NextResponse.json({ message: "Product created.", id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Product could not be created. Please try again." }, { status: 503 });
  }
}
