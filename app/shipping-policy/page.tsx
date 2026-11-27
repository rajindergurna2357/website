import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { formatPrice } from "@/lib/format";
import { LegalPage, POLICY_UPDATED } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Shipping Policy" };

export default function ShippingPolicy() {
  const s = brand.shipping;
  return (
    <LegalPage title="Shipping Policy" updated={POLICY_UPDATED}>
      <h2>Where we ship</h2>
      <p>We currently ship to Australia and New Zealand.</p>

      <h2>Processing time</h2>
      <p>Orders are processed within {s.processingDays} (excluding weekends and public holidays). Orders ship from {s.shipsFrom}.</p>

      <h2>Shipping options & delivery times</h2>
      <ul>
        <li><strong>Standard:</strong> {s.standardPrice === 0 ? "FREE" : formatPrice(s.standardPrice)} — estimated {s.standardDays} after dispatch.</li>
        <li><strong>Express:</strong> {formatPrice(s.expressPrice)} — estimated {s.expressDays} after dispatch.</li>
      </ul>
      <p>Delivery times are estimates and can be affected by carrier delays, customs (NZ) and peak periods.</p>

      <h2>Tracking</h2>
      <p>Once your order ships you'll receive an email with your tracking number. Tracking can take 24–48 hours to show updates.</p>

      <h2>Address errors</h2>
      <p>Please double-check your shipping address at checkout. If you spot a mistake, email us at {brand.supportEmail} as soon as possible — we can update it if your order hasn't shipped yet.</p>

      <h2>Lost or damaged parcels</h2>
      <p>If your parcel arrives damaged, or hasn't arrived within 10 business days of the latest estimated delivery date, contact us at {brand.supportEmail} with your order number and we'll make it right with a replacement or refund.</p>

      <h2>Customs & duties</h2>
      <p>For Australian orders, prices include GST where applicable. New Zealand orders under the NZ$1,000 threshold have GST collected at checkout where required; no further duties are expected.</p>
    </LegalPage>
  );
}
