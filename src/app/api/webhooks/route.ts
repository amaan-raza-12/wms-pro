import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { sendEmail, orderConfirmationEmail, lowStockAlertEmail } from "@/lib/email/service";

export async function POST(request: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const json = await request.json();
  const { type, payload } = json;

  try {
    switch (type) {
      case "order.status_changed": {
        const { order } = payload;
        const { data: client } = await supabase
          .from("clients")
          .select("email, company_name")
          .eq("id", order.client_id)
          .single();

        if (client?.email && order.status === "confirmed") {
          const { data: items } = await supabase
            .from("order_items")
            .select("part_name, quantity_ordered, unit_price")
            .eq("order_id", order.id);

          await sendEmail({
            to: client.email,
            ...orderConfirmationEmail({
              order_number: order.order_number,
              total: Number(order.total),
              items: items || [],
            }),
          });
        }
        break;
      }

      case "inventory.low_stock": {
        const { item, warehouse } = payload;
        const { data: owners } = await supabase
          .from("profiles")
          .select("email")
          .eq("organization_id", item.organization_id)
          .eq("role", "owner");

        for (const owner of owners || []) {
          if (owner.email) {
            await sendEmail({
              to: owner.email,
              ...lowStockAlertEmail({
                sku: item.sku,
                name: item.name,
                quantity: item.quantity,
                reorder_point: item.reorder_point,
              }),
            });
          }
        }
        break;
      }

      default:
        return NextResponse.json({ error: "Unknown webhook type" }, { status: 400 });
    }
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
