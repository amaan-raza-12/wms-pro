export const dynamic = "force-dynamic";

import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "summary";

  const { data: profile } = await supabase
    .from("profiles")
    .select("organization_id")
    .eq("id", user.id)
    .single();

  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  const orgId = profile.organization_id;

  switch (type) {
    case "summary": {
      const [items, orders, customers] = await Promise.all([
        supabase.from("items").select("id", { count: "exact" }).eq("organization_id", orgId),
        supabase.from("orders").select("id", { count: "exact" }).eq("organization_id", orgId),
        supabase.from("customers").select("id", { count: "exact" }).eq("organization_id", orgId),
      ]);

      return NextResponse.json({
        total_items: items.count || 0,
        total_orders: orders.count || 0,
        total_customers: customers.count || 0,
      });
    }

    case "low-stock": {
      const { data } = await supabase
        .from("inventory")
        .select("*, item:items(id, sku, name, reorder_point), warehouse:warehouses(name)")
        .eq("organization_id", orgId)
        .lt("quantity_on_hand", 10);

      return NextResponse.json(data || []);
    }

    case "sales": {
      const { data } = await supabase
        .from("orders")
        .select("created_at, total")
        .eq("organization_id", orgId)
        .gte("created_at", new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

      return NextResponse.json(data || []);
    }

    default:
      return NextResponse.json({ error: "Unknown report type" }, { status: 400 });
  }
}
