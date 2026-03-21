export const dynamic = "force-dynamic";

import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { z } from "zod";

const receiveSchema = z.object({
  purchase_order_id: z.string().uuid().optional(),
  supplier_id: z.string().uuid().optional(),
  warehouse_id: z.string().uuid(),
  items: z.array(z.object({
    item_id: z.string().uuid(),
    quantity: z.number().int().positive(),
    bin_id: z.string().uuid().optional(),
    condition: z.enum(['new', 'used', 'damaged', 'defective']).default('new'),
    notes: z.string().optional(),
  })).min(1),
  reference_number: z.string().optional(),
  notes: z.string().optional(),
});

export async function GET(request: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase
    .from("receiving")
    .select("*, supplier:suppliers(name), warehouse:warehouses(name), items:receiving_items(*, item:items(sku, name))")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const json = await request.json();
  const validated = receiveSchema.parse(json);

  const { data: profile } = await supabase
    .from("profiles")
    .select("organization_id")
    .eq("id", user.id)
    .single();

  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  const receiveNumber = `RCV-${Date.now()}`;

  const { data: receiving, error: recvError } = await supabase
    .from("receiving")
    .insert({
      organization_id: profile.organization_id,
      receive_number: receiveNumber,
      supplier_id: validated.supplier_id,
      purchase_order_id: validated.purchase_order_id,
      warehouse_id: validated.warehouse_id,
      reference_number: validated.reference_number,
      status: "completed",
      received_by: user.id,
      notes: validated.notes,
    })
    .select()
    .single();

  if (recvError) return NextResponse.json({ error: recvError.message }, { status: 500 });

  const receivingItems = validated.items.map(item => ({
    receiving_id: receiving.id,
    item_id: item.item_id,
    quantity_received: item.quantity,
    bin_id: item.bin_id,
    condition: item.condition,
    notes: item.notes,
  }));

  const { error: itemsError } = await supabase.from("receiving_items").insert(receivingItems);
  if (itemsError) return NextResponse.json({ error: itemsError.message }, { status: 500 });

  for (const item of validated.items) {
    const { data: inv } = await supabase
      .from("inventory")
      .select("quantity_on_hand")
      .eq("item_id", item.item_id)
      .eq("warehouse_id", validated.warehouse_id)
      .single();

    const newQty = (inv?.quantity_on_hand || 0) + item.quantity;

    await supabase
      .from("inventory")
      .upsert({
        item_id: item.item_id,
        warehouse_id: validated.warehouse_id,
        bin_id: item.bin_id,
        quantity_on_hand: newQty,
      });

    await supabase.from("inventory_movements").insert({
      organization_id: profile.organization_id,
      item_id: item.item_id,
      warehouse_id: validated.warehouse_id,
      bin_id: item.bin_id,
      movement_type: "received",
      quantity: item.quantity,
      quantity_before: inv?.quantity_on_hand || 0,
      quantity_after: newQty,
      reference_type: "receiving",
      reference_id: receiving.id,
      created_by: user.id,
    });
  }

  return NextResponse.json(receiving, { status: 201 });
}
