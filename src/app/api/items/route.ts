export const dynamic = "force-dynamic";

import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { z } from "zod";

const itemSchema = z.object({
  sku: z.string().min(1).max(50),
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  category_id: z.string().uuid().optional().nullable(),
  brand: z.string().max(100).optional(),
  model: z.string().max(100).optional(),
  unit: z.string().max(20).default("each"),
  barcode: z.string().max(100).optional(),
  cost: z.number().min(0).default(0),
  price: z.number().min(0).default(0),
  wholesale_price: z.number().min(0).optional(),
  min_stock_level: z.number().int().min(0).default(0),
  max_stock_level: z.number().int().min(0).default(0),
  reorder_point: z.number().int().min(0).default(0),
  weight: z.number().min(0).optional(),
  tax_rate: z.number().min(0).max(100).default(0),
  image_url: z.string().url().optional(),
  is_active: z.boolean().default(true),
  is_kit: z.boolean().default(false),
  notes: z.string().optional(),
});

// GET - List items
export async function GET(request: Request) {
  const supabase = createClient();
  
  // Get current user
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Get user's organization
  const { data: profile } = await supabase
    .from("profiles")
    .select("organization_id")
    .eq("id", user.id)
    .single();

  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "50");
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const status = searchParams.get("status") || "";
  const sortBy = searchParams.get("sortBy") || "created_at";
  const sortOrder = searchParams.get("sortOrder") || "desc";

  let query = supabase
    .from("items")
    .select("*", { count: "exact" })
    .eq("organization_id", profile.organization_id);

  // Apply filters
  if (search) {
    query = query.or(`name.ilike.%${search}%,sku.ilike.%${search}%,barcode.ilike.%${search}%`);
  }
  if (category) {
    query = query.eq("category_id", category);
  }
  if (status === "active") {
    query = query.eq("is_active", true);
  } else if (status === "inactive") {
    query = query.eq("is_active", false);
  }
  if (status === "low_stock") {
    query = query.lte("reorder_point", 10); // Simplified for demo
  }

  // Apply sorting
  query = query.order(sortBy, { ascending: sortOrder === "asc" });

  // Apply pagination
  const from = (page - 1) * limit;
  const to = from + limit - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    items: data,
    pagination: {
      page,
      limit,
      total: count || 0,
      totalPages: Math.ceil((count || 0) / limit),
    },
  });
}

// POST - Create item
export async function POST(request: Request) {
  const supabase = createClient();

  // Get current user
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Get user's organization
  const { data: profile } = await supabase
    .from("profiles")
    .select("organization_id, role")
    .eq("id", user.id)
    .single();

  if (!profile || !["owner", "admin"].includes(profile.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const result = itemSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: "Validation failed", details: result.error.flatten() },
      { status: 400 }
    );
  }

  // Check for duplicate SKU
  const { data: existing } = await supabase
    .from("items")
    .select("id")
    .eq("organization_id", profile.organization_id)
    .eq("sku", result.data.sku)
    .single();

  if (existing) {
    return NextResponse.json(
      { error: "An item with this SKU already exists" },
      { status: 409 }
    );
  }

  const { data, error } = await supabase
    .from("items")
    .insert({
      ...result.data,
      organization_id: profile.organization_id,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
