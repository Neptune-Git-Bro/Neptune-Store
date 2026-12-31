import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getCurrentAccount } from "@/lib/auth";
import { getDatabase } from "@/lib/d1";
import { getGuestCartId } from "@/lib/guest-cart";

export const dynamic = "force-dynamic";

type CheckoutItem = {
  product_id: string;
  name: string;
  seller_id: string;
  seller_name: string;
  quantity: number;
  price_kobo: number;
  stock_quantity: number;
};

export async function GET() {
  try {
    const account = await getCurrentAccount();
    if (!account || account.status !== "active" || account.account_type !== "customer" || !account.customer_id) {
      return NextResponse.json({ error: "Sign in with an active customer account to checkout." }, { status: 401 });
    }
    const db = getDatabase();
    const cartId = await getGuestCartId();
    const [customer, cart] = await Promise.all([
      db.prepare("SELECT full_name,email,phone FROM customers WHERE id=? LIMIT 1")
        .bind(account.customer_id).first<{full_name:string;email:string;phone:string|null}>(),
      db.prepare(`
        SELECT p.id AS product_id,p.name,p.seller_id,s.display_name AS seller_name,
          ci.quantity,p.price_kobo,p.stock_quantity
        FROM cart_items ci
        JOIN products p ON p.id=ci.product_id
        JOIN sellers s ON s.id=p.seller_id
        WHERE ci.cart_id=? AND p.status='active' AND s.status='active'
        ORDER BY ci.created_at
      `).bind(cartId).all<CheckoutItem>()
    ]);
    return NextResponse.json({
      customer: customer ? { fullName:customer.full_name,email:customer.email,phone:customer.phone ?? "" } : null,
      items: cart.results,
      subtotalKobo: cart.results.reduce((sum,item)=>sum+item.price_kobo*item.quantity,0)
    });
  } catch {
    return NextResponse.json({ error: "Could not prepare checkout." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    const account = await getCurrentAccount();
    if (!account || account.status !== "active" || account.account_type !== "customer" || !account.customer_id) {
      return NextResponse.json({ error: "Sign in with an active customer account to checkout." }, { status: 401 });
    }
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) return NextResponse.json({ error: "Online payment is not configured yet. Please try again later." }, { status: 503 });

    const body: unknown = await request.json();
    if (!body || typeof body !== "object") return NextResponse.json({ error: "Enter your delivery details." }, { status: 400 });
    const data = body as Record<string,unknown>;
    const recipientName = typeof data.recipientName==="string" ? data.recipientName.trim() : "";
    const phone = typeof data.phone==="string" ? data.phone.trim() : "";
    const addressLine1 = typeof data.addressLine1==="string" ? data.addressLine1.trim() : "";
    const addressLine2 = typeof data.addressLine2==="string" ? data.addressLine2.trim() : "";
    const city = typeof data.city==="string" ? data.city.trim() : "";
    const state = typeof data.state==="string" ? data.state.trim() : "";
    const postalCode = typeof data.postalCode==="string" ? data.postalCode.trim() : "";
    if (recipientName.length<2 || recipientName.length>100 || phone.length<7 || phone.length>24 ||
        addressLine1.length<5 || addressLine1.length>200 || addressLine2.length>200 ||
        city.length<2 || city.length>80 || state.length<2 || state.length>80 || postalCode.length>20) {
      return NextResponse.json({ error: "Please complete the required delivery fields with valid details." }, { status: 400 });
    }

    const db = getDatabase();
    const cartId = await getGuestCartId();
    const customer = await db.prepare("SELECT email FROM customers WHERE id=? LIMIT 1")
      .bind(account.customer_id).first<{email:string}>();
    if (!customer) return NextResponse.json({ error: "Customer profile not found." }, { status: 404 });
    const { results: items } = await db.prepare(`
      SELECT p.id AS product_id,p.name,p.seller_id,s.display_name AS seller_name,
        ci.quantity,p.price_kobo,p.stock_quantity
      FROM cart_items ci
      JOIN products p ON p.id=ci.product_id
      JOIN sellers s ON s.id=p.seller_id
      WHERE ci.cart_id=? AND p.status='active' AND s.status='active'
      ORDER BY ci.created_at
    `).bind(cartId).all<CheckoutItem>();
    if (!items.length) return NextResponse.json({ error: "Your cart is empty or its products are no longer available." }, { status: 409 });
    const unavailable = items.find(item=>item.stock_quantity<item.quantity);
    if (unavailable) return NextResponse.json({ error: unavailable.name+" does not have enough stock. Update your cart and try again." }, { status: 409 });

    const subtotalKobo = items.reduce((sum,item)=>sum+item.price_kobo*item.quantity,0);
    const deliveryFeeKobo = 0;
    const totalKobo = subtotalKobo+deliveryFeeKobo;
    if (!Number.isSafeInteger(totalKobo) || totalKobo<10000) return NextResponse.json({ error: "The order total must be at least ₦100." }, { status: 400 });

    const orderId = randomUUID();
    const orderNumber = "NS-"+Date.now().toString(36).toUpperCase()+"-"+randomUUID().slice(0,5).toUpperCase();
    const reference = "NS_"+randomUUID().replaceAll("-","");
    const now = new Date().toISOString();
    const paymentId = randomUUID();
    const shippingSnapshot = JSON.stringify({
      recipientName,phone,addressLine1,addressLine2,city,state,postalCode,countryCode:"NG"
    });
    const statements = [
      db.prepare(`INSERT INTO orders (id,order_number,customer_id,status,currency,subtotal_kobo,delivery_fee_kobo,total_kobo,shipping_address_snapshot,created_at,updated_at)
        VALUES (?,?,?,'pending','NGN',?,?,?,?,?,?)`)
        .bind(orderId,orderNumber,account.customer_id,subtotalKobo,deliveryFeeKobo,totalKobo,shippingSnapshot,now,now),
      ...items.map(item=>db.prepare(`INSERT INTO order_items (id,order_id,product_id,seller_id,product_name_snapshot,unit_price_kobo,quantity,line_total_kobo)
        VALUES (?,?,?,?,?,?,?,?)`).bind(randomUUID(),orderId,item.product_id,item.seller_id,item.name,item.price_kobo,item.quantity,item.price_kobo*item.quantity)),
      db.prepare("INSERT INTO payment_attempts (id,order_id,provider,provider_reference,amount_kobo,status,cart_id) VALUES (?,?,'paystack',?,?,'pending',?)")
        .bind(paymentId,orderId,reference,totalKobo,cartId),
      db.prepare("UPDATE carts SET status='converted',updated_at=? WHERE id=? AND status='active'").bind(now,cartId)
    ];
    await db.batch(statements);

    let payment: {status:boolean;message?:string;data?:{authorization_url?:string;reference?:string}};
    try {
      const response = await fetch("https://api.paystack.co/transaction/initialize",{
        method:"POST",
        headers:{"Authorization":"Bearer "+secret,"Content-Type":"application/json"},
        body:JSON.stringify({
          email:customer.email,
          amount:totalKobo,
          currency:"NGN",
          reference,
          callback_url:new URL("/checkout/verify",request.url).toString(),
          metadata:{order_id:orderId,order_number:orderNumber,customer_id:account.customer_id}
        }),
        cache:"no-store"
      });
      payment = await response.json() as typeof payment;
      if (!response.ok || !payment.status || !payment.data?.authorization_url) throw new Error(payment.message || "Payment initialization failed.");
    } catch {
      await db.batch([
        db.prepare("UPDATE orders SET status='cancelled',updated_at=? WHERE id=? AND status='pending'").bind(new Date().toISOString(),orderId),
        db.prepare("UPDATE payment_attempts SET status='failed',provider_response=?,updated_at=? WHERE id=?")
          .bind(JSON.stringify({message:"Payment initialization failed"}),new Date().toISOString(),paymentId),
        db.prepare("UPDATE carts SET status='active',updated_at=? WHERE id=?").bind(new Date().toISOString(),cartId)
      ]);
      return NextResponse.json({ error: "Paystack could not start this payment. Your cart is still available. Please try again." }, { status: 502 });
    }

    await db.prepare("UPDATE payment_attempts SET provider_response=?,updated_at=? WHERE id=?")
      .bind(JSON.stringify({initialized:true}),new Date().toISOString(),paymentId).run();
    return NextResponse.json({ authorizationUrl:payment.data?.authorization_url,reference,orderNumber });
  } catch (error) {
    console.error("Checkout initialization failed:",error instanceof Error?error.message:"Unknown error");
    return NextResponse.json({ error: "Checkout could not be started. Please try again." }, { status: 503 });
  }
}
