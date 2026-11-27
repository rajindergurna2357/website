import "server-only";
import { Resend } from "resend";
import { brand } from "@/config/brand";
import { formatPrice } from "./format";
import type { OrderRecord } from "./orders";

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function orderNumber(sessionId: string) {
  return sessionId.slice(-8).toUpperCase();
}

function renderOrderEmail(order: OrderRecord) {
  const c = brand.colors;
  const a = order.shipping_address;
  const rows = order.items
    .map(
      (i) => `<tr>
        <td style="padding:8px 0;border-bottom:1px solid #eee">${esc(i.name)} × ${i.quantity}</td>
        <td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right">${formatPrice(i.amount_total)}</td>
      </tr>`,
    )
    .join("");
  const line = (label: string, cents: number, bold = false) =>
    `<tr><td style="padding:4px 0;${bold ? "font-weight:700" : ""}">${label}</td><td style="padding:4px 0;text-align:right;${bold ? "font-weight:700" : ""}">${formatPrice(cents)}</td></tr>`;

  return `<!doctype html><html><body style="margin:0;background:${c.background};font-family:Arial,Helvetica,sans-serif;color:${c.ink}">
  <div style="max-width:560px;margin:0 auto;padding:32px 20px">
    <h1 style="font-size:24px;color:${c.primaryDark};margin:0 0 4px">${esc(brand.name)}</h1>
    <p style="margin:0 0 24px;color:#555">Order #${orderNumber(order.stripe_session_id)}</p>
    <div style="background:#fff;border-radius:12px;padding:24px">
      <h2 style="font-size:20px;margin:0 0 8px">Thanks${order.customer_name ? `, ${esc(order.customer_name.split(" ")[0])}` : ""}! Your order is confirmed.</h2>
      <p style="margin:0 0 16px;color:#555">We're getting it ready now. You'll get another email with tracking as soon as it ships (usually within ${esc(brand.shipping.processingDays)}).</p>
      <table width="100%" style="border-collapse:collapse;font-size:14px">${rows}
        ${line("Subtotal", order.subtotal)}
        ${order.discount_total ? line("Discount", -order.discount_total) : ""}
        ${line("Shipping", order.shipping_total)}
        ${line("Total", order.total, true)}
      </table>
      ${
        a
          ? `<h3 style="font-size:15px;margin:24px 0 4px">Shipping to</h3>
      <p style="margin:0;font-size:14px;color:#555;line-height:1.5">${[a.name, a.line1, a.line2, `${a.city ?? ""} ${a.state ?? ""} ${a.postal_code ?? ""}`, a.country]
        .filter((x) => x && String(x).trim())
        .map(esc)
        .join("<br>")}</p>`
          : ""
      }
    </div>
    <p style="font-size:13px;color:#777;margin-top:24px">Questions? Just reply to this email or contact ${esc(brand.supportEmail)}.<br>${esc(brand.guarantee.label)}.</p>
  </div></body></html>`;
}

export async function sendOrderConfirmation(order: OrderRecord) {
  const key = process.env.RESEND_API_KEY;
  if (!key || !order.customer_email) {
    console.info("[email] skipped — RESEND_API_KEY not set or no customer email");
    return;
  }
  const resend = new Resend(key);
  const from = process.env.EMAIL_FROM || `${brand.name} <onboarding@resend.dev>`;
  const bcc = process.env.ORDER_NOTIFICATION_EMAIL ? [process.env.ORDER_NOTIFICATION_EMAIL] : undefined;
  const { error } = await resend.emails.send({
    from,
    to: order.customer_email,
    bcc,
    replyTo: brand.supportEmail,
    subject: `Your ${brand.name} order #${orderNumber(order.stripe_session_id)} is confirmed`,
    html: renderOrderEmail(order),
  });
  if (error) throw new Error(`[email] ${error.message}`);
}
