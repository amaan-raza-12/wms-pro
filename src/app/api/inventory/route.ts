export const dynamic = "force-dynamic";

import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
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

  const { searchParams } = new URL(request.url);
  const warehouseId = searchParams.get("warehouse_id");
  const itemId = searchParams.get("item_id");
  const lowStock = searchParams.get("low_stock") === "true";

  let query = supabase
    .from("stock")
    .select(`
      *,
      items:id (id, sku, name, price, reorder_point),
      warehouses:warehouse_id (id, name, code),
      bins:bin_id (id, zone, aisle, rack, bin)
    `)
    .eq("organization_id", profile.organization_id);

  if (warehouseId) {
    query = query.eq("warehouse_id", warehouseId);
  }
  if (itemId) {
    query = query.eq("item_id", itemId);
  }
  if (lowStock) {
    query = query.lte("quantity_on_hand", supabase.rpc("get_reorder_point", { p_item_id: itemId }));
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ inventory: data });
}
