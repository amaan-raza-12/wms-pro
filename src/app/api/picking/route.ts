export const dynamic = "force-dynamic";

import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { z } from "zod";

const pickSchema = z.object({
  order_id: z.string().uuid(),
  items: z.array(z.object({
    order_item_id: z.string().uuid(),
    quantity: z.number().int().positive(),
    bin_id: z.string().uuid().optional(),
    serial_number_id: z.string().uuid().optional(),
  })).min(1),
  notes: z.string().optional(),
});

export async function GET(request: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase
    .from("picking_tasks")
    .select(`
      *,
      order:orders(id, order_number, status),
      assigned:profiles(full_name)
    `)
    .order("priority", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const json = await request.json();
  const validated = pickSchema.parse(json);

  const { data: profile } = await supabase
    .from("profiles")
    .select("organization_id, warehouse_id")
    .eq("id", user.id)
    .single();

  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  const pickNumber = `PICK-${Date.now()}`;

  const { data: pickingTask, error: taskError } = await supabase
    .from("picking_tasks")
    .insert({
      organization_id: profile.organization_id,
      order_id: validated.order_id,
      pick_number: pickNumber,
      assigned_to: user.id,
      warehouse_id: profile.warehouse_id,
      status: "in_progress",
      started_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (taskError) return NextResponse.json({ error: taskError.message }, { status: 500 });

  const pickItems = validated.items.map(item => ({
    picking_task_id: pickingTask.id,
    order_item_id: item.order_item_id,
    quantity_picked: item.quantity,
    bin_id: item.bin_id,
    serial_number_id: item.serial_number_id,
  }));

  await supabase.from("picking_task_items").insert(pickItems);

  for (const item of validated.items) {
    const { data: inv } = await supabase
      .from("inventory")
      .select("quantity_on_hand, quantity_reserved")
      .eq("item_id", item.order_item_id)
      .eq("warehouse_id", profile.warehouse_id)
      .single();

    if (inv) {
      await supabase
        .from("inventory")
        .update({
          quantity_on_hand: inv.quantity_on_hand - item.quantity,
          quantity_reserved: Math.max(0, inv.quantity_reserved - item.quantity),
        })
        .eq("item_id", item.order_item_id)
        .eq("warehouse_id", profile.warehouse_id);

      await supabase.from("inventory_movements").insert({
        organization_id: profile.organization_id,
        item_id: item.order_item_id,
        warehouse_id: profile.warehouse_id,
        bin_id: item.bin_id,
        movement_type: "picked",
        quantity: -item.quantity,
        quantity_before: inv.quantity_on_hand,
        quantity_after: inv.quantity_on_hand - item.quantity,
        reference_type: "picking_task",
        reference_id: pickingTask.id,
        created_by: user.id,
      });
    }
  }

  await supabase
    .from("picking_tasks")
    .update({ status: "completed", completed_at: new Date().toISOString() })
    .eq("id", pickingTask.id);

  return NextResponse.json(pickingTask, { status: 201 });
}
