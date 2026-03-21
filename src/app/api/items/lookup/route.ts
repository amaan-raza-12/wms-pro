export const dynamic = "force-dynamic";

import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const supabase = createClient();
  const { searchParams } = new URL(request.url);
  const sku = searchParams.get("sku");
  const warehouseId = searchParams.get("warehouse");

  if (!sku) {
    return NextResponse.json({ error: "SKU required" }, { status: 400 });
  }

  // Get item with inventory
  let query = supabase
    .from("items")
    .select(`
      id,
      sku,
      name,
      msrp,
      (inventory:inventory(quantity, bin_locations(bin)))
    `)
    .eq("sku", sku)
    .single();

  const { data: item, error } = await query.single();

  if (error || !item) {
    return NextResponse.json({ error: "Item not found" }, { status: 404 });
  }

  // Find inventory for specific warehouse
  const inventory = item.inventory?.[0];
  const quantity = inventory?.quantity || 0;
  const binLocation = inventory?.bin_locations?.bin || null;

  return NextResponse.json({
    id: item.id,
    sku: item.sku,
    name: item.name,
    price: item.msrp,
    quantity,
    bin_location: binLocation,
  });
}
