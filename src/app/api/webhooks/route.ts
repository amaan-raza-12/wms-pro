export const dynamic = "force-dynamic";

import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  console.log("Webhook received, signature:", signature ? "present" : "missing");

  // Process webhook (placeholder)
  return NextResponse.json({ received: true });
}
