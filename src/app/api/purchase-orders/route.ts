export const dynamic = "force-dynamic";

import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { z } from "zod";

const poSchema = z.object({
  supplier_id: z.string().uuid(),
  warehouse_id: z.string().uuid(),
  status: z.enum(['draft', 'sent', 'partial', 'received', 'cancelled']).optional(),
  expected_date: z.string().optional(),
  notes: z.string().optional(),
  items: z.array(z.object({
    item_id: z.string().uuid(),
    quantity: z.number().int().positive(),
    cost: z.number().positive(),
  })).min(1),
});

export async function GET(request: Request) {
  const supabase = createClient();
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let query = supabase
    .from("purchase_orders")
    .select(`
      *,
      supplier:suppliers(id, name, code),
      warehouse:warehouses(id, name, code),
      items:purchase_order_items(
        *,
        item:items(id, sku, name, cost)
      )
    `)
    .eq("organization_id", user.id); // Simplified - use org from profile

  if (status) query = query.eq("status", status);

  const { data, error } = await query.order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const json = await request.json();
  const validated = poSchema.parse(json);

  // Get user's organization
  const { data: profile } = await supabase
    .from("profiles")
    .select("organization_id")
    .eq("id", user.id)
    .single();

  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  // Generate PO number
  const poNumber = `PO-${Date.now()}`;

  // Create PO
  const { data: po, error: poError } = await supabase
    .from("purchase_orders")
    .insert({
      organization_id: profile.organization_id,
      po_number: poNumber,
      supplier_id: validated.supplier_id,
      warehouse_id: validated.warehouse_id,
      status: "draft",
      expected_date: validated.expected_date,
      notes: validated.notes,
      created_by: user.id,
    })
    .select()
    .single();

  if (poError) return NextResponse.json({ error: poError.message }, { status: 500 });

  // Create PO items
  const poItems = validated.items.map(item => ({
    purchase_order_id: po.id,
    item_id: item.item_id,
    quantity_ordered: item.quantity,
    quantity_received: 0,
    cost: item.cost,
  }));

  const { error: itemsError } = await supabase
    .from("purchase_order_items")
    .insert(poItems);

  if (itemsError) return NextResponse.json({ error: itemsError.message }, { status: 500 });

  return NextResponse.json(po, { status: 201 });
}
