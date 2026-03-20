import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: EmailOptions) {
  if (!resend) {
    console.log("Email would be sent to:", to, subject);
    return { success: true, mock: true };
  }

  const { data, error } = await resend.emails.send({
    from: process.env.EMAIL_FROM || "WMS Pro <noreply@wmspro.com>",
    to,
    subject,
    html,
  });

  if (error) throw new Error(error.message);
  return { success: true, id: data?.id };
}

export function orderConfirmationEmail(order: {
  order_number: string;
  total: number;
  items: Array<{ name: string; quantity: number; price: number }>;
}) {
  const itemsHtml = order.items
    .map((i) => `<tr><td>${i.name}</td><td>${i.quantity}</td><td>$${i.price.toFixed(2)}</td></tr>`)
    .join("");

  return {
    subject: `Order Confirmation - ${order.order_number}`,
    html: `
      <h2>Thank you for your order!</h2>
      <p>Order Number: <strong>${order.order_number}</strong></p>
      <p>Total: <strong>$${order.total.toFixed(2)}</strong></p>
      <table border="1" cellpadding="5">
        <tr><th>Item</th><th>Qty</th><th>Price</th></tr>
        ${itemsHtml}
      </table>
      <p>We will notify you when your order ships.</p>
    `,
  };
}

export function lowStockAlertEmail(item: { sku: string; name: string; quantity: number; reorder_point: number }) {
  return {
    subject: `Low Stock Alert - ${item.sku}`,
    html: `
      <h2>Low Stock Alert</h2>
      <p><strong>${item.name}</strong> (SKU: ${item.sku})</p>
      <p>Current Stock: ${item.quantity}</p>
      <p>Reorder Point: ${item.reorder_point}</p>
      <p>Please reorder soon.</p>
    `,
  };
}
