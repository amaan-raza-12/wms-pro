import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.text();
    const signature = request.headers.get("stripe-signature");
    
    // Verify webhook signature here if needed
    // const event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    
    const supabase = await createClient();
    
    // Process the webhook event
    // For now, just acknowledge receipt
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }
}
