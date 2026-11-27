import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { saveOrder, updateOrderStatusByPaymentIntent, type OrderItem, type OrderRecord, type ShippingAddress } from "@/lib/orders";
import { sendOrderConfirmation } from "@/lib/email";
import { sendCapiPurchase } from "@/lib/meta-capi";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = req.headers.get("stripe-signature");
  if (!secret || !signature) return NextResponse.json({ error: "Missing signature" }, { status: 400 });

  const stripe = getStripe();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await req.text(), signature, secret);
  } catch (err) {
    console.error("[webhook] signature verification failed", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        const session = event.data.object as Stripe.Checkout.Session;
        // Delayed methods (e.g. bank debits) complete as "unpaid" first — wait for async_payment_succeeded.
        if (session.payment_status !== "paid") {
          console.info("[webhook] session not paid yet", session.id, session.payment_status);
          break;
        }
        await handlePaidSession(session.id);
        break;
      }
      case "charge.refunded": {
        const charge = event.data.object as Stripe.Charge;
        if (typeof charge.payment_intent === "string") {
          await updateOrderStatusByPaymentIntent(
            charge.payment_intent,
            charge.amount_refunded >= charge.amount ? "refunded" : "partially_refunded",
          );
        }
        break;
      }
      default:
        break;
    }
  } catch (err) {
    console.error(`[webhook] error handling ${event.type}`, err);
    // 500 → Stripe retries with backoff. saveOrder is idempotent, so retries are safe.
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}

async function handlePaidSession(sessionId: string) {
  const stripe = getStripe();
  const session = await stripe.checkout.sessions.retrieve(sessionId, {
    expand: ["line_items.data.price.product", "shipping_cost.shipping_rate"],
  });

  const items: OrderItem[] = (session.line_items?.data || []).map((li) => {
    const product = li.price?.product as Stripe.Product | undefined;
    const perLine = Number(product?.metadata?.units_per_line || 1);
    return {
      slug: product?.metadata?.slug || null,
      bundle_id: product?.metadata?.bundle_id || null,
      name: li.description || product?.name || "Item",
      quantity: li.quantity || 1,
      units: perLine * (li.quantity || 1),
      unit_amount: li.price?.unit_amount || 0,
      amount_total: li.amount_total,
    };
  });

  // Stripe moved shipping_details under collected_information in newer API versions.
  const s = session as Stripe.Checkout.Session & {
    collected_information?: { shipping_details?: { name?: string; address?: Stripe.Address } | null };
    shipping_details?: { name?: string; address?: Stripe.Address } | null;
  };
  const ship = s.collected_information?.shipping_details || s.shipping_details || null;
  const address: ShippingAddress | null = ship?.address
    ? {
        name: ship.name,
        line1: ship.address.line1,
        line2: ship.address.line2,
        city: ship.address.city,
        state: ship.address.state,
        postal_code: ship.address.postal_code,
        country: ship.address.country,
      }
    : null;

  const shippingRate = session.shipping_cost?.shipping_rate;
  const order: OrderRecord = {
    stripe_session_id: session.id,
    stripe_payment_intent: typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id || null,
    status: "paid",
    customer_email: session.customer_details?.email || null,
    customer_name: session.customer_details?.name || ship?.name || null,
    customer_phone: session.customer_details?.phone || null,
    shipping_address: address,
    shipping_method: typeof shippingRate === "object" && shippingRate ? shippingRate.display_name : null,
    items,
    subtotal: session.amount_subtotal || 0,
    shipping_total: session.total_details?.amount_shipping || 0,
    discount_total: session.total_details?.amount_discount || 0,
    tax_total: session.total_details?.amount_tax || 0,
    total: session.amount_total || 0,
    currency: session.currency || "aud",
  };

  const result = await saveOrder(order);
  console.info("[webhook] order", session.id, result);
  if (result === "duplicate") return; // already processed on an earlier delivery

  // Side effects run independently so one failing doesn't block the other.
  const [emailRes, capiRes] = await Promise.allSettled([
    sendOrderConfirmation(order),
    (() => {
      const md = session.metadata || {};
      const [firstName, ...rest] = (order.customer_name || "").split(" ");
      return sendCapiPurchase({
        eventId: session.id, // same as browser Pixel eventID on /thank-you → deduplicated
        eventTime: session.created,
        eventSourceUrl: md.event_source_url,
        value: order.total / 100,
        currency: order.currency.toUpperCase(),
        contentIds: items.map((i) => i.slug || i.name),
        numItems: items.reduce((n, i) => n + i.units, 0),
        orderId: session.id,
        email: order.customer_email,
        phone: order.customer_phone,
        firstName,
        lastName: rest.join(" "),
        city: address?.city,
        state: address?.state,
        postcode: address?.postal_code,
        country: address?.country,
        clientIp: md.client_ip,
        userAgent: md.user_agent,
        fbp: md.fbp,
        fbc: md.fbc,
      });
    })(),
  ]);
  if (emailRes.status === "rejected") console.error("[webhook] email failed", emailRes.reason);
  if (capiRes.status === "rejected") console.error("[webhook] CAPI failed", capiRes.reason);
}
