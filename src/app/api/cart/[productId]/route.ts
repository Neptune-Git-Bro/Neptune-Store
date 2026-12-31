import { NextResponse } from "next/server";
import { getDatabase } from "@/lib/d1";
import { getGuestCartId } from "@/lib/guest-cart";
import { GET as getCart } from "@/app/api/cart/route";

type RouteContext = { params: Promise<{ productId: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { productId } = await context.params;
    const body: unknown = await request.json();
    if (typeof body !== "object" || body === null || !("quantity" in body) ||
        !Number.isSafeInteger(body.quantity) || Number(body.quantity) < 1 || Number(body.quantity) > 99) {
      return NextResponse.json({ error: "Quantity must be between 1 and 99." }, { status: 400 });
    }

    const db = getDatabase();
    const cartId = await getGuestCartId();
    const product = await db.prepare("SELECT stock_quantity FROM products WHERE id = ? AND status = 'active'")
      .bind(productId).first<{ stock_quantity: number }>();

    if (!product) return NextResponse.json({ error: "Product not found." }, { status: 404 });

    const quantity = Math.min(Number(body.quantity), product.stock_quantity, 99);
    if (quantity < 1) {
      await db.prepare("DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?")
        .bind(cartId, productId).run();
    } else {
      await db.prepare("UPDATE cart_items SET quantity = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE cart_id = ? AND product_id = ?")
        .bind(quantity, cartId, productId).run();
    }

    return getCart();
  } catch {
    return NextResponse.json({ error: "Could not update this quantity." }, { status: 503 });
  }
}
