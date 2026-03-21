export const dynamic = "force-dynamic";

import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { z } from "zod";

const bulkItemSchema = z.object({
  items: z.array(z.object({
    sku: z.string().min(1),
    name: z.string().min(1),
    description: z.string().optional(),
    category: z.string().optional(),
    brand: z.string().optional(),
    cost: z.number().optional(),
    msrp: z.number().optional(),
    weight: z.number().optional(),
    reorder_point: z.number().optional(),
  })).min(1).max(500),
  updateExisting: z.boolean().default(false),
});

export async function POST(request: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const json = await request.json();
  const validated = bulkItemSchema.parse(json);

  const { data: profile } = await supabase
    .from("profiles")
    .select("organization_id")
    .eq("id", user.id)
    .single();

  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  const orgId = profile.organization_id;
  const results = { created: 0, updated: 0, errors: [] as string[] };

  for (const item of validated.items) {
    try {
      const { data: existing } = await supabase
        .from("items")
        .select("id")
        .eq("organization_id", orgId)
        .eq("sku", item.sku)
        .single();

      if (existing) {
        if (validated.updateExisting) {
          await supabase
            .from("items")
            .update({
              name: item.name,
              description: item.description,
              brand: item.brand,
              cost: item.cost,
              msrp: item.msrp,
              weight_lbs: item.weight,
              reorder_point: item.reorder_point,
              updated_at: new Date().toISOString(),
            })
            .eq("id", existing.id);
          results.updated++;
        }
      } else {
        await supabase.from("items").insert({
          organization_id: orgId,
          sku: item.sku,
          name: item.name,
          description: item.description,
          brand: item.brand,
          cost: item.cost,
          msrp: item.msrp,
          weight_lbs: item.weight,
          reorder_point: item.reorder_point,
        });
        results.created++;
      }
    } catch (e) {
      results.errors.push(`SKU ${item.sku}: ${(e as Error).message}`);
    }
  }

  return NextResponse.json(results);
}
