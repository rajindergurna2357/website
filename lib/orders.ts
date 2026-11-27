import "server-only";
import { getSupabaseAdmin } from "./supabase";

export type OrderItem = {
  slug: string | null;
  bundle_id: string | null;
  name: string;
  quantity: number; // line quantity (number of bundles)
  units: number; // physical units shipped
  unit_amount: number; // cents
  amount_total: number; // cents
};

export type ShippingAddress = {
  name?: string | null;
  line1?: string | null;
  line2?: string | null;
  city?: string | null;
  state?: string | null;
  postal_code?: string | null;
  country?: string | null;
};

export type OrderRecord = {
  stripe_session_id: string;
  stripe_payment_intent: string | null;
  status: "paid" | "pending" | "refunded" | "partially_refunded";
  customer_email: string | null;
  customer_name: string | null;
  customer_phone: string | null;
  shipping_address: ShippingAddress | null;
  shipping_method: string | null;
  items: OrderItem[];
  subtotal: number;
  shipping_total: number;
  discount_total: number;
  tax_total: number;
  total: number;
  currency: string;
};

/**
 * Insert an order. Returns "created" the first time, "duplicate" if Stripe
 * retried the webhook (unique stripe_session_id), "skipped" if no DB configured.
 */
export async function saveOrder(order: OrderRecord): Promise<"created" | "duplicate" | "skipped"> {
  const db = getSupabaseAdmin();
  if (!db) {
    console.info("[orders] Supabase not configured — order NOT stored:", JSON.stringify(order));
    return "skipped";
  }
  const { error } = await db.from("orders").insert(order);
  if (error) {
    if (error.code === "23505") return "duplicate";
    throw new Error(`[orders] insert failed: ${error.message}`);
  }
  return "created";
}

export async function updateOrderStatusByPaymentIntent(paymentIntent: string, status: OrderRecord["status"]) {
  const db = getSupabaseAdmin();
  if (!db) return;
  const { error } = await db.from("orders").update({ status }).eq("stripe_payment_intent", paymentIntent);
  if (error) throw new Error(`[orders] status update failed: ${error.message}`);
}
