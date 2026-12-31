import { NextResponse } from "next/server";
import { getCurrentAccount } from "@/lib/auth";
import { getDatabase } from "@/lib/d1";

export const dynamic = "force-dynamic";

type PaystackVerification = {
  status: boolean;
  message?: string;
  data?: {
    status?: string;
    reference?: string;
    amount?: number;
    currency?: string;
    gateway_response?: string;
    paid_at?: string;
  };
};

export async function POST(request: Request) {
  try {
    const account = await getCurrentAccount();
    if (!account || account.status !== "active" || account.account_type !== "customer" || !account.customer_id) {
      return NextResponse.json({ error: "Sign in to verify your order payment." }, { status: 401 });
    }
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) return NextResponse.json({ error: "Payment verification is not configured." }, { status: 503 });
    const body: unknown = await request.json();
    const reference = body && typeof body==="object" && "reference" in body && typeof body.reference==="string" ? body.reference : "";
    if (!/^[A-Za-z0-9_-]{10,100}$/.test(reference)) return NextResponse.json({ error: "Invalid payment reference." }, { status: 400 });

    const db = getDatabase();
    const attempt = await db.prepare(`
      SELECT pa.id AS payment_id,pa.order_id,pa.amount_kobo,pa.status AS payment_status,pa.cart_id,
        o.order_number,o.status AS order_status,o.customer_id
      FROM payment_attempts pa JOIN orders o ON o.id=pa.order_id
      WHERE pa.provider='paystack' AND pa.provider_reference=? AND o.customer_id=?
      LIMIT 1
    `).bind(reference,account.customer_id).first<{
      payment_id:string;order_id:string;amount_kobo:number;payment_status:string;cart_id:string|null;
      order_number:string;order_status:string;customer_id:string
    }>();
    if (!attempt) return NextResponse.json({ error: "We could not find this payment for your account." }, { status: 404 });
    if (attempt.payment_status==="successful") {
      if (attempt.order_status==="cancelled") return NextResponse.json({
        success:false,paid:true,orderNumber:attempt.order_number,orderStatus:"cancelled",
        error:"Payment was received, but the order could not be confirmed because stock changed. Please contact Neptune Store support for a refund."
      },{status:409});
      return NextResponse.json({ success:true,orderNumber:attempt.order_number,orderStatus:attempt.order_status });
    }
    if (attempt.payment_status!=="pending") return NextResponse.json({ error: "This payment attempt is no longer pending." }, { status: 409 });

    const response = await fetch("https://api.paystack.co/transaction/verify/"+encodeURIComponent(reference),{
      headers:{"Authorization":"Bearer "+secret},
      cache:"no-store"
    });
    const verified = await response.json() as PaystackVerification;
    if (!response.ok || !verified.status || !verified.data) {
      return NextResponse.json({ error: "Paystack could not verify this payment yet. Please retry." }, { status: 502 });
    }
    const transaction = verified.data;
    if (transaction.reference!==reference || transaction.currency!=="NGN" || transaction.amount!==attempt.amount_kobo) {
      return NextResponse.json({ error: "The payment details did not match this order. Contact support before retrying." }, { status: 409 });
    }
    if (transaction.status!=="success") {
      await db.batch([
        db.prepare("UPDATE payment_attempts SET status='failed',provider_response=?,updated_at=? WHERE id=? AND status='pending'")
          .bind(JSON.stringify({status:transaction.status,gateway_response:transaction.gateway_response}),new Date().toISOString(),attempt.payment_id),
        db.prepare("UPDATE orders SET status='cancelled',updated_at=? WHERE id=? AND status='pending'")
          .bind(new Date().toISOString(),attempt.order_id),
        ...(attempt.cart_id ? [db.prepare("UPDATE carts SET status='active',updated_at=? WHERE id=? AND status='converted'")
          .bind(new Date().toISOString(),attempt.cart_id)] : [])
      ]);
      return NextResponse.json({ error: "Payment was not successful. Your order has not been confirmed." }, { status: 402 });
    }

    const now = new Date().toISOString();
    await db.batch([
      db.prepare(`UPDATE orders SET status=CASE
        WHEN NOT EXISTS (
          SELECT 1 FROM order_items oi JOIN products p ON p.id=oi.product_id
          WHERE oi.order_id=orders.id AND p.stock_quantity<oi.quantity
        ) THEN 'paid' ELSE 'cancelled' END,updated_at=?
        WHERE id=? AND status='pending' AND EXISTS (
          SELECT 1 FROM payment_attempts WHERE id=? AND status='pending'
        )`).bind(now,attempt.order_id,attempt.payment_id),
      db.prepare("UPDATE payment_attempts SET status='successful',provider_response=?,updated_at=? WHERE id=? AND status='pending'")
        .bind(JSON.stringify({status:transaction.status,gateway_response:transaction.gateway_response,paid_at:transaction.paid_at}),now,attempt.payment_id),
      db.prepare(`INSERT OR IGNORE INTO order_stock_deductions (order_item_id,product_id,quantity)
        SELECT oi.id,oi.product_id,oi.quantity FROM order_items oi
        WHERE oi.order_id=? AND EXISTS (SELECT 1 FROM orders o WHERE o.id=oi.order_id AND o.status='paid')`)
        .bind(attempt.order_id),
      db.prepare(`UPDATE products SET stock_quantity=stock_quantity-(
        SELECT COALESCE(SUM(d.quantity),0) FROM order_stock_deductions d
        WHERE d.product_id=products.id AND d.applied_at IS NULL
          AND d.order_item_id IN (SELECT id FROM order_items WHERE order_id=?)
      ),updated_at=? WHERE id IN (
        SELECT d.product_id FROM order_stock_deductions d
        WHERE d.applied_at IS NULL
          AND d.order_item_id IN (SELECT id FROM order_items WHERE order_id=?)
      )`).bind(attempt.order_id,now,attempt.order_id),
      db.prepare(`UPDATE order_stock_deductions SET applied_at=?
        WHERE applied_at IS NULL AND order_item_id IN (SELECT id FROM order_items WHERE order_id=?)`)
        .bind(now,attempt.order_id)
    ]);

    const order = await db.prepare("SELECT status FROM orders WHERE id=? LIMIT 1")
      .bind(attempt.order_id).first<{status:string}>();
    if (order?.status==="cancelled") {
      return NextResponse.json({
        success:false,paid:true,orderNumber:attempt.order_number,orderStatus:"cancelled",
        error:"Payment was received, but stock changed before confirmation. Please contact Neptune Store support for a refund."
      },{status:409});
    }
    return NextResponse.json({ success:true,orderNumber:attempt.order_number,orderStatus:order?.status ?? "paid" });
  } catch (error) {
    console.error("Paystack verification failed:",error instanceof Error?error.message:"Unknown error");
    return NextResponse.json({ error: "Payment verification is temporarily unavailable. Please retry." }, { status: 503 });
  }
}
