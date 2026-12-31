import { NextResponse } from "next/server";
import { getDatabase } from "@/lib/d1";
import { getGuestCartId } from "@/lib/guest-cart";
import type { Product } from "@/types/product";

type CartRow = {
  product_id: string;
  quantity: number;
  name: string;
  category: Product["category"];
  price_kobo: number;
  compare_at_price_kobo: number | null;
  stock_quantity: number;
  description: string;
  seller_name: string;
};

const CART_SELECT = `
  SELECT ci.product_id, ci.quantity, p.name, p.category, p.price_kobo,
         p.compare_at_price_kobo, p.stock_quantity, p.description,
         s.display_name AS seller_name
  FROM cart_items ci
  INNER JOIN products p ON p.id = ci.product_id
  INNER JOIN sellers s ON s.id = p.seller_id
  WHERE ci.cart_id = ? AND p.status = 'active' AND s.status = 'active'
  ORDER BY ci.created_at ASC
`;

const presentation: Record<string, { icon: string; tone: Product["tone"]; rating: number; reviews: number }> = {
  "1": { icon: "🎧", tone: "lavender", rating: 4.8, reviews: 124 },
  "2": { icon: "👟", tone: "sand", rating: 4.7, reviews: 86 },
  "3": { icon: "💡", tone: "mint", rating: 4.9, reviews: 52 },
  "4": { icon: "⌚", tone: "blue", rating: 4.6, reviews: 203 }
};

function toCartItems(rows: CartRow[]) {
  return rows.map((row) => {
    const style = presentation[row.product_id] ?? {
      icon: "🛍️",
      tone: "sand" as const,
      rating: 0,
      reviews: 0
    };
    const product: Product = {
      id: Number(row.product_id),
      name: row.name,
      category: row.category,
      priceKobo: row.price_kobo,
      ...(row.compare_at_price_kobo === null ? {} : { oldPriceKobo: row.compare_at_price_kobo }),
      rating: style.rating,
      reviews: style.reviews,
      icon: style.icon,
      tone: style.tone,
      description: row.description,
      sellerName: row.seller_name,
      stockQuantity: row.stock_quantity
    };
    return { product, quantity: row.quantity };
  });
}

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const cartId = await getGuestCartId();
    const db = getDatabase();
    const { results } = await db.prepare(CART_SELECT).bind(cartId).all<CartRow>();
    return NextResponse.json({ items: toCartItems(results) });
  } catch {
    return NextResponse.json({ error: "Could not load your cart." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    if (
      typeof body !== "object" ||
      body === null ||
      !("productId" in body) ||
      !("quantity" in body) ||
      !Number.isSafeInteger(body.productId) ||
      !Number.isSafeInteger(body.quantity) ||
      Number(body.quantity) < 1 ||
      Number(body.quantity) > 99
    ) {
      return NextResponse.json({ error: "Invalid product or quantity." }, { status: 400 });
    }

    const productId = String(body.productId);
    const quantity = Number(body.quantity);
    const db = getDatabase();
    const product = await db
      .prepare("SELECT stock_quantity FROM products WHERE id = ? AND status = 'active'")
      .bind(productId)
      .first<{ stock_quantity: number }>();

    if (!product || product.stock_quantity < 1) {
      return NextResponse.json({ error: "This product is unavailable." }, { status: 404 });
    }

    const cartId = await getGuestCartId();
    const existing = await db
      .prepare("SELECT quantity FROM cart_items WHERE cart_id = ? AND product_id = ?")
      .bind(cartId, productId)
      .first<{ quantity: number }>();
    const nextQuantity = Math.min((existing?.quantity ?? 0) + quantity, product.stock_quantity, 99);

    await db.prepare(`
      INSERT INTO cart_items (cart_id, product_id, quantity)
      VALUES (?, ?, ?)
      ON CONFLICT(cart_id, product_id) DO UPDATE SET
        quantity = excluded.quantity,
        updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
    `).bind(cartId, productId, nextQuantity).run();

    const { results } = await db.prepare(CART_SELECT).bind(cartId).all<CartRow>();
    return NextResponse.json({ items: toCartItems(results) });
  } catch {
    return NextResponse.json({ error: "Could not update your cart." }, { status: 503 });
  }
}

export async function DELETE(request: Request) {
  try {
    const body: unknown = await request.json();
    if (typeof body !== "object" || body === null || !("productId" in body)) {
      return NextResponse.json({ error: "A product ID is required." }, { status: 400 });
    }

    const cartId = await getGuestCartId();
    const db = getDatabase();
    await db.prepare("DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?")
      .bind(cartId, String(body.productId)).run();
    const { results } = await db.prepare(CART_SELECT).bind(cartId).all<CartRow>();
    return NextResponse.json({ items: toCartItems(results) });
  } catch {
    return NextResponse.json({ error: "Could not remove this item." }, { status: 503 });
  }
}
