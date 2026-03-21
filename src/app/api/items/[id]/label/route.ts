export const dynamic = "force-dynamic";

import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import PDFDocument from "pdfkit";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: item } = await supabase
    .from("items")
    .select("*, organizations(name)")
    .eq("id", params.id)
    .single();

  if (!item) return NextResponse.json({ error: "Item not found" }, { status: 404 });

  const doc = new PDFDocument({ size: [252, 144], margin: 8 });
  const chunks: Buffer[] = [];

  doc.on("data", (chunk) => chunks.push(chunk));

  doc.fontSize(8).text(item.organizations.name, { align: "center" });
  doc.moveDown(0.3);
  doc.fontSize(10).text(item.name, { align: "center", bold: true });
  doc.moveDown(0.3);
  doc.fontSize(12).text(`SKU: ${item.sku}`, { align: "center" });
  if (item.barcode) {
    doc.moveDown(0.3);
    doc.fontSize(8).text(`UPC: ${item.barcode}`, { align: "center" });
  }
  doc.moveDown(0.3);
  doc.fontSize(8).text(`$${Number(item.msrp).toFixed(2)}`, { align: "center" });

  doc.end();
  await new Promise((resolve) => doc.on("end", resolve));

  return new Response(Buffer.concat(chunks), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="label-${item.sku}.pdf"`,
    },
  });
}
