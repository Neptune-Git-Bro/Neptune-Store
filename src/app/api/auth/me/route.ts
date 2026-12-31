import { NextResponse } from "next/server";
import { getCurrentAccount, publicAccount } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const account = await getCurrentAccount();
    return NextResponse.json({ account: account ? publicAccount(account) : null });
  } catch {
    return NextResponse.json({ error: "Could not load account." }, { status: 503 });
  }
}
