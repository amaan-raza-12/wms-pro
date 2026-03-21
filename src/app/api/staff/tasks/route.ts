export const dynamic = "force-dynamic";

import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Get user's warehouse assignment
  const { data: profile } = await supabase
    .from("profiles")
    .select("warehouse_id")
    .eq("id", user.id)
    .single();

  // Get picking tasks assigned to user or their warehouse
  const { data: pickingTasks } = await supabase
    .from("picking_tasks")
    .select(`
      id,
      type:picking_type,
      priority,
      status,
      order:orders!inner(order_number),
      created_at
    `)
    .eq("assigned_to", user.id)
    .in("status", ["pending", "in_progress"]);

  const tasks = (pickingTasks || []).map((t: any) => ({
    id: t.id,
    type: "pick",
    priority: t.priority || 5,
    status: t.status,
    reference: t.order?.order_number || "Unknown",
    items_count: 0,
    created_at: t.created_at,
  }));

  return NextResponse.json({ tasks });
}
