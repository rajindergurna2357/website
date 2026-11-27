"use client";

import { useEffect } from "react";
import { useCart } from "@/lib/cart";
import { ga, pixel } from "@/lib/tracking";

type Props = {
  eventId: string; // Stripe session id — same id the webhook sends to the Conversions API
  value: number;
  currency: string;
  contentIds: string[];
  numItems: number;
  items: { item_id: string; item_name: string; price: number; quantity: number }[];
};

export function PurchaseTracker({ eventId, value, currency, contentIds, numItems, items }: Props) {
  const { clear } = useCart();

  useEffect(() => {
    clear();
    const key = `purchase_tracked_${eventId}`;
    try {
      if (sessionStorage.getItem(key)) return; // don't double-fire on refresh
      sessionStorage.setItem(key, "1");
    } catch {}
    pixel("Purchase", { value, currency, content_ids: contentIds, content_type: "product", num_items: numItems }, eventId);
    ga("purchase", { transaction_id: eventId, value, currency, items });
  }, [eventId, value, currency, contentIds, numItems, items, clear]);

  return null;
}
