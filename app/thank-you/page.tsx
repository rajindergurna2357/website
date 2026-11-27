import type { Metadata } from "next";
import Link from "next/link";
import type Stripe from "stripe";
import { brand } from "@/config/brand";
import { getStripe } from "@/lib/stripe";
import { formatPrice } from "@/lib/format";
import { orderNumber } from "@/lib/email";
import { PurchaseTracker } from "@/components/PurchaseTracker";
import { CheckIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Thank you for your order", robots: { index: false } };
export const dynamic = "force-dynamic";

async function loadSession(id?: string) {
  if (!id || !id.startsWith("cs_")) return null;
  try {
    return await getStripe().checkout.sessions.retrieve(id, { expand: ["line_items.data.price.product"] });
  } catch {
    return null;
  }
}

export default async function ThankYouPage({ searchParams }: { searchParams: { session_id?: string } }) {
  const session = await loadSession(searchParams.session_id);

  if (!session || session.status !== "complete") {
    return (
      <section className="container max-w-xl py-20 text-center">
        <h1 className="font-heading text-3xl font-bold">We couldn't find that order</h1>
        <p className="mt-3 text-ink-soft">
          If you've just paid, check your inbox for a confirmation email, or contact{" "}
          <a className="text-primary-dark underline" href={`mailto:${brand.supportEmail}`}>{brand.supportEmail}</a>.
        </p>
        <Link href="/" className="btn-primary mt-8">Back to store</Link>
      </section>
    );
  }

  const lineItems = session.line_items?.data || [];
  const slugOf = (li: Stripe.LineItem) => (li.price?.product as Stripe.Product | undefined)?.metadata?.slug || li.description || "item";
  const unitsOf = (li: Stripe.LineItem) =>
    Number((li.price?.product as Stripe.Product | undefined)?.metadata?.units_per_line || 1) * (li.quantity || 1);
  const s = session as Stripe.Checkout.Session & {
    collected_information?: { shipping_details?: { name?: string; address?: Stripe.Address } | null };
    shipping_details?: { name?: string; address?: Stripe.Address } | null;
  };
  const ship = s.collected_information?.shipping_details || s.shipping_details;
  const total = session.amount_total || 0;
  const currency = (session.currency || "aud").toUpperCase();
  const firstName = session.customer_details?.name?.split(" ")[0];

  return (
    <section className="container max-w-2xl py-12 md:py-20">
      <PurchaseTracker
        eventId={session.id}
        value={total / 100}
        currency={currency}
        contentIds={lineItems.map(slugOf)}
        numItems={lineItems.reduce((n, li) => n + unitsOf(li), 0)}
        items={lineItems.map((li) => ({ item_id: slugOf(li), item_name: li.description || "", price: (li.price?.unit_amount || 0) / 100, quantity: li.quantity || 1 }))}
      />
      <div className="text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-primary-dark text-white">
          <CheckIcon width={32} height={32} />
        </span>
        <h1 className="mt-5 font-heading text-3xl font-bold md:text-4xl">Thank you{firstName ? `, ${firstName}` : ""}!</h1>
        <p className="mt-2 text-ink-soft">
          Order <strong>#{orderNumber(session.id)}</strong> is confirmed. A receipt is on its way to{" "}
          <strong>{session.customer_details?.email}</strong>.
        </p>
      </div>

      <div className="mt-10 rounded-brand bg-white p-6 ring-1 ring-line">
        <h2 className="font-heading text-lg font-semibold">Order summary</h2>
        <ul className="mt-4 divide-y divide-line text-sm">
          {lineItems.map((li) => (
            <li key={li.id} className="flex justify-between gap-4 py-3">
              <span>{li.description} × {li.quantity}</span>
              <span className="font-medium">{formatPrice(li.amount_total)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-1 border-t border-line pt-3 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(session.amount_subtotal || 0)}</dd></div>
          {!!session.total_details?.amount_discount && (
            <div className="flex justify-between text-primary-dark"><dt>Discount</dt><dd>−{formatPrice(session.total_details.amount_discount)}</dd></div>
          )}
          <div className="flex justify-between"><dt>Shipping</dt><dd>{session.total_details?.amount_shipping ? formatPrice(session.total_details.amount_shipping) : "Free"}</dd></div>
          <div className="flex justify-between pt-2 text-base font-bold"><dt>Total</dt><dd>{formatPrice(total)}</dd></div>
        </dl>
        {ship?.address && (
          <div className="mt-6 text-sm">
            <h3 className="font-semibold">Shipping to</h3>
            <p className="mt-1 text-ink-soft">
              {ship.name}<br />
              {ship.address.line1}{ship.address.line2 ? `, ${ship.address.line2}` : ""}<br />
              {ship.address.city} {ship.address.state} {ship.address.postal_code}, {ship.address.country}
            </p>
          </div>
        )}
      </div>

      <div className="mt-6 rounded-brand bg-cream/70 p-6 text-sm">
        <h2 className="font-heading text-base font-semibold">What happens next?</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-ink-soft">
          <li>We prepare your order within {brand.shipping.processingDays}.</li>
          <li>You'll get a tracking number by email once it ships.</li>
          <li>Standard delivery takes {brand.shipping.standardDays}.</li>
        </ol>
      </div>
      <p className="mt-8 text-center">
        <Link href="/" className="btn-outline">Continue shopping</Link>
      </p>
    </section>
  );
}
