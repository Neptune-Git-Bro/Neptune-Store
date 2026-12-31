import { NextResponse } from "next/server";
import { getCurrentAccount } from "@/lib/auth";
import { getDatabase } from "@/lib/d1";

export const dynamic = "force-dynamic";

const categories = ["Electronics", "Fashion", "Home & Living", "Beauty", "Sports"] as const;

async function getSellerId() {
  const account = await getCurrentAccount();
  if (!account || account.account_type !== "seller" || !account.seller_id) return null;
  const seller = await getDatabase().prepare("SELECT id,status FROM sellers WHERE id=? LIMIT 1")
    .bind(account.seller_id).first<{ id: string; status: string }>();
  return seller?.status === "active" && account.status === "active" ? seller.id : null;
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const sellerId = await getSellerId();
    if (!sellerId) return NextResponse.json({ error: "Your approved seller account is required." }, { status: 403 });
    const { id } = await context.params;
    const body: unknown = await request.json();
    if (!body || typeof body !== "object") return NextResponse.json({ error: "Enter valid product details." }, { status: 400 });
    const data = body as Record<string, unknown>;
    const name = typeof data.name === "string" ? data.name.trim() : "";
    const description = typeof data.description === "string" ? data.description.trim() : "";
    const category = data.category;
    const priceNaira = Number(data.priceNaira);
    const stockQuantity = Number(data.stockQuantity);
    const imageUrl = typeof data.imageUrl === "string" && data.imageUrl.trim() ? data.imageUrl.trim() : null;
    const status = data.status === "draft" ? "draft" : "active";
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
    const result = await db.prepare(`
      UPDATE products SET name=?,description=?,category=?,price_kobo=?,stock_quantity=?,
        status=?,image_url=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')
      WHERE id=? AND seller_id=?
    `).bind(name,description,category as string,Math.round(priceNaira * 100),stockQuantity,stockQuantity === 0 ? "draft" : status,imageUrl,id,sellerId).run();
    if (!result.meta?.changes) return NextResponse.json({ error: "Product not found in your store." }, { status: 404 });
    return NextResponse.json({ message: "Product updated." });
  } catch {
    return NextResponse.json({ error: "Product could not be updated." }, { status: 503 });
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const sellerId = await getSellerId();
    if (!sellerId) return NextResponse.json({ error: "Your approved seller account is required." }, { status: 403 });
    const { id } = await context.params;
    const result = await getDatabase().prepare(`
      UPDATE products SET status='archived',updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')
      WHERE id=? AND seller_id=? AND status!='archived'
    `).bind(id,sellerId).run();
    if (!result.meta?.changes) return NextResponse.json({ error: "Product not found in your store." }, { status: 404 });
    return NextResponse.json({ message: "Product archived." });
  } catch {
    return NextResponse.json({ error: "Product could not be archived." }, { status: 503 });
  }
}
