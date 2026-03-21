export const dynamic = "force-dynamic";

import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { z } from "zod";

const adjustmentSchema = z.object({
  item_id: z.string().uuid(),
  warehouse_id: z.string().uuid(),
  bin_id: z.string().uuid().optional().nullable(),
  quantity_change: z.number().int(),
  reason: z.string().min(1),
  notes: z.string().optional(),
});

export async function POST(request: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await supabase
    .from("profiles").select("organization_id").eq("id", user.id).single();

  const body = await request.json();
  const result = adjustmentSchema.safeParse(body);
  if (!result.success) return NextResponse.json({ error: result.error.errors }, { status: 400 });

  const { item_id, warehouse_id, bin_id, quantity_change, reason, notes } = result.data;

  const { data: current } = await supabase
    .from("inventory").select("quantity_on_hand")
    .eq("item_id", item_id).eq("warehouse_id", warehouse_id)
    .single();

  const quantity_before = current?.quantity_on_hand || 0;
  const quantity_after = quantity_before + quantity_change;

  const { data: inventory, error: invError } = await supabase
    .from("inventory")
    .upsert({
      item_id,
      warehouse_id,
      bin_id,
      quantity_on_hand: quantity_after,
    })
    .select().single();

  if (invError) return NextResponse.json({ error: invError.message }, { status: 500 });

  const { error: movError } = await supabase.from("inventory_movements").insert({
    organization_id: profile?.organization_id,
    item_id,
    warehouse_id,
    bin_id,
    movement_type: quantity_change > 0 ? "adjustment_in" : "adjustment_out",
    quantity: Math.abs(quantity_change),
    quantity_before,
    quantity_after,
    reason,
    notes,
    created_by: user.id,
  });

  if (movError) return NextResponse.json({ error: movError.message }, { status: 500 });

  return NextResponse.json(inventory);
}
