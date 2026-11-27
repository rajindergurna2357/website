import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { brand } from "@/config/brand";
import { getStripe } from "@/lib/stripe";
import { lineName, priceCart, type CartItem } from "@/lib/cart-pricing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function siteUrl(req: NextRequest) {
  return (process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin).replace(/\/$/, "");
}

export async function POST(req: NextRequest) {
  let body: { items?: CartItem[]; returnPath?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const lines = priceCart(Array.isArray(body.items) ? body.items.slice(0, 20) : []);
  if (!lines.length) return NextResponse.json({ error: "Your cart is empty" }, { status: 400 });

  const base = siteUrl(req);
  const imagesAllowed = base.startsWith("https://"); // Stripe can't load localhost images
  const returnPath =
    typeof body.returnPath === "string" && body.returnPath.startsWith("/") && !body.returnPath.startsWith("//")
      ? body.returnPath
      : "/";

  const line_items: Stripe.Checkout.SessionCreateParams.LineItem[] = lines.map((l) => ({
    quantity: l.quantity,
    price_data: {
      currency: brand.currency.toLowerCase(),
      unit_amount: l.bundle.price,
      product_data: {
        name: lineName(l.product, l.bundle),
        images: imagesAllowed && l.product.images[0] ? [`${base}${l.product.images[0].src}`] : undefined,
        metadata: { slug: l.product.slug, bundle_id: l.bundle.id, units_per_line: String(l.bundle.quantity) },
      },
    },
  }));

  // Data for the server-side Conversions API event (better match quality).
  const ua = req.headers.get("user-agent") || "";
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || req.headers.get("x-real-ip") || "";
  const metadata: Record<string, string> = {
    fbp: req.cookies.get("_fbp")?.value || "",
    fbc: req.cookies.get("_fbc")?.value || "",
    client_ip: ip.slice(0, 100),
    user_agent: ua.slice(0, 490),
    event_source_url: `${base}${returnPath}`.slice(0, 490),
  };

  const shipping_options: Stripe.Checkout.SessionCreateParams.ShippingOption[] = [
    {
      shipping_rate_data: {
        type: "fixed_amount",
        display_name: brand.shipping.standardPrice === 0 ? "Free Standard Shipping" : "Standard Shipping",
        fixed_amount: { amount: brand.shipping.standardPrice, currency: brand.currency.toLowerCase() },
        delivery_estimate: { minimum: { unit: "business_day", value: 7 }, maximum: { unit: "business_day", value: 12 } },
      },
    },
    {
      shipping_rate_data: {
        type: "fixed_amount",
        display_name: "Express Shipping",
        fixed_amount: { amount: brand.shipping.expressPrice, currency: brand.currency.toLowerCase() },
        delivery_estimate: { minimum: { unit: "business_day", value: 4 }, maximum: { unit: "business_day", value: 7 } },
      },
    },
  ];

  try {
    const session = await getStripe().checkout.sessions.create({
      mode: "payment",
      // No payment_method_types → Stripe shows every method enabled in your
      // Dashboard (cards, Apple Pay, Google Pay, Afterpay, Link…).
      line_items,
      allow_promotion_codes: true,
      shipping_address_collection: {
        allowed_countries: [...brand.shipping.countries] as Stripe.Checkout.SessionCreateParams.ShippingAddressCollection.AllowedCountry[],
      },
      shipping_options,
      phone_number_collection: { enabled: true },
      billing_address_collection: "auto",
      customer_creation: "always",
      locale: "auto",
      metadata,
      payment_intent_data: { metadata: { source: "storefront" } },
      success_url: `${base}/thank-you?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}${returnPath}`,
    });
    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[checkout] failed to create session", err);
    return NextResponse.json({ error: "Checkout is temporarily unavailable. Please try again." }, { status: 500 });
  }
}
