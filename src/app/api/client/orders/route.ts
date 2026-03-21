export const dynamic = "force-dynamic";

import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await supabase
    .from("profiles")
    .select("organization_id, role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "client") {
    return NextResponse.json({ error: "Client access only" }, { status: 403 });
  }

  const { data: clientUser } = await supabase
    .from("client_users")
    .select("client_id")
    .eq("user_id", user.id)
    .single();

  if (!clientUser) return NextResponse.json([]);

  const { data: orders } = await supabase
    .from("orders")
    .select(`
      *,
      order_items (
        part_name,
        quantity_ordered,
        unit_price,
        line_total
      )
    `)
    .eq("client_id", clientUser.client_id)
    .order("created_at", { ascending: false });

  return NextResponse.json(orders || []);
}
