export const dynamic = "force-dynamic";

import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { z } from "zod";

const transferSchema = z.object({
  from_warehouse_id: z.string().uuid(),
  to_warehouse_id: z.string().uuid(),
  sku: z.string().min(1),
  quantity: z.number().int().positive(),
});

export async function POST(request: Request) {
  const supabase = createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = transferSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const { from_warehouse_id, to_warehouse_id, sku, quantity } = parsed.data;

  // Get item
  const { data: item } = await supabase
    .from("items")
    .select("id")
    .eq("sku", sku)
    .single();

  if (!item) {
    return NextResponse.json({ error: "Item not found" }, { status: 404 });
  }

  // Check source inventory
  const { data: sourceInventory } = await supabase
    .from("inventory")
    .select("id, quantity")
    .eq("part_id", item.id)
    .eq("warehouse_id", from_warehouse_id)
    .single();

  if (!sourceInventory || sourceInventory.quantity < quantity) {
    return NextResponse.json({ error: "Insufficient quantity" }, { status: 400 });
  }

  // Get profile for org_id
  const { data: profile } = await supabase
    .from("profiles")
    .select("organization_id")
    .eq("id", user.id)
    .single();

  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  // Execute transfer as transaction
  // 1. Deduct from source
  await supabase
    .from("inventory")
    .update({ quantity: sourceInventory.quantity - quantity })
    .eq("id", sourceInventory.id);

  // 2. Add to destination
  const { data: destInventory } = await supabase
    .from("inventory")
    .select("id, quantity")
    .eq("part_id", item.id)
    .eq("warehouse_id", to_warehouse_id)
    .single();

  if (destInventory) {
    await supabase
      .from("inventory")
      .update({ quantity: destInventory.quantity + quantity })
      .eq("id", destInventory.id);
  } else {
    await supabase.from("inventory").insert({
      part_id: item.id,
      warehouse_id: to_warehouse_id,
      quantity,
    });
  }

  // 3. Record transfer
  await supabase.from("inventory_movements").insert({
    organization_id: profile.organization_id,
    part_id: item.id,
    warehouse_id: from_warehouse_id,
    movement_type: "transfer_out",
    quantity: -quantity,
    quantity_before: sourceInventory.quantity,
    quantity_after: sourceInventory.quantity - quantity,
    reference_type: "transfer",
    created_by: user.id,
  });

  await supabase.from("inventory_movements").insert({
    organization_id: profile.organization_id,
    part_id: item.id,
    warehouse_id: to_warehouse_id,
    movement_type: "transfer_in",
    quantity,
    quantity_before: destInventory?.quantity || 0,
    quantity_after: (destInventory?.quantity || 0) + quantity,
    reference_type: "transfer",
    created_by: user.id,
  });

  return NextResponse.json({ success: true, message: "Transfer completed" });
}
