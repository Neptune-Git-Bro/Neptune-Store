import { NextResponse } from "next/server";
import { getProductsFromDatabase } from "@/lib/product-records";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const products = await getProductsFromDatabase();
    return NextResponse.json({ products });
  } catch {
    return NextResponse.json(
      { error: "The product catalogue is temporarily unavailable." },
      { status: 503 }
    );
  }
}
