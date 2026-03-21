export const dynamic = "force-dynamic";

import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { z } from "zod";

const updateOrderSchema = z.object({
  status: z.enum(["draft", "pending", "confirmed", "picking", "packed", "shipped", "delivered", "cancelled", "on_hold"]).optional(),
  payment_status: z.enum(["unpaid", "partially_paid", "paid", "refunded", "voided"]).optional(),
  customer_id: z.string().uuid().optional().nullable(),
  warehouse_id: z.string().uuid().optional().nullable(),
  priority: z.enum(["low", "normal", "high", "urgent"]).optional(),
  shipping_method: z.string().optional(),
  tracking_number: z.string().optional(),
  notes: z.string().optional(),
});

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const supabase = createClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("organization_id")
    .eq("id", user.id)
    .single();

  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select(`
      *,
      customers:customer_id (id, company_name, contact_name, email, phone),
      warehouses:warehouse_id (id, name, code),
      profiles:placed_by (id, full_name)
    `)
    .eq("id", params.id)
    .eq("organization_id", profile.organization_id)
    .single();

  if (orderError || !order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  // Get order items
  const { data: items } = await supabase
    .from("order_items")
    .select("*")
    .eq("order_id", params.id);

  return NextResponse.json({ ...order, items });
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const supabase = createClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("organization_id, role")
    .eq("id", user.id)
    .single();

  if (!profile || !["owner", "admin", "staff"].includes(profile.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const result = updateOrderSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: "Validation failed", details: result.error.flatten() },
      { status: 400 }
    );
  }

  // Handle status transitions
  if (result.data.status) {
    const { data: currentOrder } = await supabase
      .from("orders")
      .select("status")
      .eq("id", params.id)
      .eq("organization_id", profile.organization_id)
      .single();

    if (!currentOrder) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Validate status transition
    const validTransitions: Record<string, string[]> = {
      draft: ["pending", "cancelled"],
      pending: ["confirmed", "cancelled", "on_hold"],
      confirmed: ["picking", "cancelled", "on_hold"],
      picking: ["packed", "cancelled"],
      packed: ["shipped", "cancelled"],
      shipped: ["delivered"],
      delivered: [],
      cancelled: [],
      on_hold: ["pending", "cancelled"],
    };

    if (!validTransitions[currentOrder.status]?.includes(result.data.status)) {
      return NextResponse.json(
        { error: `Cannot transition from ${currentOrder.status} to ${result.data.status}` },
        { status: 400 }
      );
    }
  }

  const { data, error } = await supabase
    .from("orders")
    .update(result.data)
    .eq("id", params.id)
    .eq("organization_id", profile.organization_id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
