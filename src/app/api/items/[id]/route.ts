export const dynamic = "force-dynamic";

import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { z } from "zod";

const updateSchema = z.object({
  sku: z.string().min(1).max(50).optional(),
  name: z.string().min(1).max(255).optional(),
  description: z.string().optional(),
  category_id: z.string().uuid().optional().nullable(),
  brand: z.string().max(100).optional(),
  model: z.string().max(100).optional(),
  unit: z.string().max(20).optional(),
  barcode: z.string().max(100).optional(),
  cost: z.number().min(0).optional(),
  price: z.number().min(0).optional(),
  wholesale_price: z.number().min(0).optional(),
  min_stock_level: z.number().int().min(0).optional(),
  max_stock_level: z.number().int().min(0).optional(),
  reorder_point: z.number().int().min(0).optional(),
  weight: z.number().min(0).optional(),
  tax_rate: z.number().min(0).max(100).optional(),
  image_url: z.string().url().optional(),
  is_active: z.boolean().optional(),
  is_kit: z.boolean().optional(),
  notes: z.string().optional(),
});

// GET - Get single item
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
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

  const { data, error } = await supabase
    .from("items")
    .select("*")
    .eq("id", params.id)
    .eq("organization_id", profile.organization_id)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Item not found" }, { status: 404 });
  }

  // Get stock info for this item
  const { data: stockData } = await supabase
    .from("stock")
    .select("*")
    .eq("item_id", params.id)
    .eq("organization_id", profile.organization_id);

  // Get category if exists
  let category = null;
  if (data.category_id) {
    const { data: catData } = await supabase
      .from("categories")
      .select("*")
      .eq("id", data.category_id)
      .single();
    category = catData;
  }

  return NextResponse.json({
    ...data,
    stock: stockData || [],
    category,
  });
}

// PATCH - Update item
export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const supabase = createClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("organization_id, role")
    .eq("id", user.id)
    .single();

  if (!profile || !["owner", "admin"].includes(profile.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const result = updateSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: "Validation failed", details: result.error.flatten() },
      { status: 400 }
    );
  }

  // If SKU is being changed, check for duplicates
  if (result.data.sku) {
    const { data: existing } = await supabase
      .from("items")
      .select("id")
      .eq("organization_id", profile.organization_id)
      .eq("sku", result.data.sku)
      .neq("id", params.id)
      .single();

    if (existing) {
      return NextResponse.json(
        { error: "An item with this SKU already exists" },
        { status: 409 }
      );
    }
  }

  const { data, error } = await supabase
    .from("items")
    .update(result.data)
    .eq("id", params.id)
    .eq("organization_id", profile.organization_id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

// DELETE - Delete item
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  const supabase = createClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("organization_id, role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "owner") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Check if item has stock
  const { data: stock } = await supabase
    .from("stock")
    .select("id, quantity_on_hand")
    .eq("item_id", params.id)
    .eq("organization_id", profile.organization_id)
    .gt("quantity_on_hand", 0)
    .limit(1);

  if (stock && stock.length > 0) {
    return NextResponse.json(
      { error: "Cannot delete item with stock. Remove stock first." },
      { status: 400 }
    );
  }

  const { error } = await supabase
    .from("items")
    .delete()
    .eq("id", params.id)
    .eq("organization_id", profile.organization_id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
