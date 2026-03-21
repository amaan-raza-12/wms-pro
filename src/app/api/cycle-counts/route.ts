export const dynamic = "force-dynamic";

import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { z } from "zod";

const cycleCountSchema = z.object({
  warehouse_id: z.string().uuid(),
  bin_ids: z.array(z.string().uuid()).optional(),
  notes: z.string().optional(),
});

export async function GET(request: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase
    .from("cycle_counts")
    .select(`
      *,
      warehouse:warehouses(id, name, code),
      assigned:profiles(full_name),
      items:cycle_count_items(*, item:items(sku, name))
    `)
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const json = await request.json();
  const validated = cycleCountSchema.parse(json);

  const { data: profile } = await supabase
    .from("profiles")
    .select("organization_id")
    .eq("id", user.id)
    .single();

  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  const countNumber = `CC-${Date.now()}`;

  const { data: cycleCount, error: ccError } = await supabase
    .from("cycle_counts")
    .insert({
      organization_id: profile.organization_id,
      warehouse_id: validated.warehouse_id,
      count_number: countNumber,
      status: "pending",
      assigned_to: user.id,
      notes: validated.notes,
    })
    .select()
    .single();

  if (ccError) return NextResponse.json({ error: ccError.message }, { status: 500 });

  let query = supabase
    .from("inventory")
    .select("*, item:items(id, sku, name)")
    .eq("warehouse_id", validated.warehouse_id);

  if (validated.bin_ids && validated.bin_ids.length > 0) {
    query = query.in("bin_id", validated.bin_ids);
  }

  const { data: inventory } = await query;

  if (inventory) {
    const countItems = inventory.map(inv => ({
      cycle_count_id: cycleCount.id,
      item_id: inv.item_id,
      bin_id: inv.bin_id,
      system_quantity: inv.quantity_on_hand,
      counted_quantity: null,
      variance: 0,
    }));

    await supabase.from("cycle_count_items").insert(countItems);
  }

  return NextResponse.json(cycleCount, { status: 201 });
}
