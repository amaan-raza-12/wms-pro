export const dynamic = "force-dynamic";

import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { z } from "zod";

const orderSchema = z.object({
  customer_id: z.string().uuid().optional(),
  order_number: z.string().min(1).max(50),
  status: z.enum(["draft", "pending", "confirmed", "picking", "packed", "shipped", "delivered", "cancelled", "on_hold"]).default("pending"),
  payment_status: z.enum(["unpaid", "partially_paid", "paid", "refunded", "voided"]).default("unpaid"),
  subtotal: z.number().default(0),
  tax_amount: z.number().default(0),
  shipping_amount: z.number().default(0),
  total: z.number().default(0),
  shipping_method: z.string().optional(),
  notes: z.string().optional(),
  items: z.array(z.object({
    item_id: z.string().uuid(),
    sku: z.string(),
    name: z.string(),
    quantity: z.number().int().positive(),
    unit_price: z.number(),
    line_total: z.number(),
  })).optional(),
});

export async function GET(request: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await supabase
    .from("profiles").select("organization_id").eq("id", user.id).single();

  const url = new URL(request.url);
  const status = url.searchParams.get("status");

  let query = supabase.from("orders").select("*, customers(company_name), profiles(full_name)")
    .eq("organization_id", profile?.organization_id).order("created_at", { ascending: false });

  if (status) query = query.eq("status", status);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await supabase
    .from("profiles").select("organization_id").eq("id", user.id).single();

  const body = await request.json();
  const result = orderSchema.safeParse(body);
  if (!result.success) return NextResponse.json({ error: result.error.errors }, { status: 400 });

  const orderData = { ...result.data, organization_id: profile?.organization_id, placed_by: user.id };
  const { data: order, error: orderError } = await supabase
    .from("orders").insert(orderData).select().single();

  if (orderError) return NextResponse.json({ error: orderError.message }, { status: 500 });

  if (result.data.items && result.data.items.length > 0) {
    const orderItems = result.data.items.map(item => ({
      order_id: order.id,
      item_id: item.item_id,
      sku: item.sku,
      name: item.name,
      quantity_ordered: item.quantity,
      quantity_picked: 0,
      quantity_shipped: 0,
      unit_price: item.unit_price,
      line_total: item.line_total,
    }));

    const { error: itemsError } = await supabase.from("order_items").insert(orderItems);
    if (itemsError) {
      await supabase.from("orders").delete().eq("id", order.id);
      return NextResponse.json({ error: itemsError.message }, { status: 500 });
    }
  }

  return NextResponse.json(order, { status: 201 });
}
