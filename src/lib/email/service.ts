// Email service placeholder
// To enable, install resend: npm install resend
// Then add RESEND_API_KEY to your environment variables

export async function sendEmail({ to, subject, html }: { to: string; subject: string; html: string }) {
  console.log("Email would be sent to:", to, subject);
  return { success: true, messageId: "placeholder" };
}
