import "server-only";
import crypto from "crypto";

const GRAPH_VERSION = process.env.META_GRAPH_VERSION || "v24.0";

function hash(value?: string | null) {
  if (!value) return undefined;
  const v = value.trim().toLowerCase();
  if (!v) return undefined;
  return crypto.createHash("sha256").update(v).digest("hex");
}

/** Meta wants phone numbers digits-only incl. country code (e.g. 61412345678). */
function normalisePhone(phone?: string | null) {
  if (!phone) return undefined;
  const digits = phone.replace(/\D/g, "");
  if (!digits) return undefined;
  return digits.startsWith("0") ? `61${digits.slice(1)}` : digits;
}

export type CapiPurchase = {
  eventId: string; // MUST equal the browser Pixel eventID for deduplication
  eventTime?: number; // unix seconds
  eventSourceUrl?: string;
  value: number; // dollars
  currency: string;
  contentIds: string[];
  numItems: number;
  orderId: string;
  email?: string | null;
  phone?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  city?: string | null;
  state?: string | null;
  postcode?: string | null;
  country?: string | null;
  clientIp?: string | null;
  userAgent?: string | null;
  fbp?: string | null;
  fbc?: string | null;
};

export async function sendCapiPurchase(p: CapiPurchase) {
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const token = process.env.META_CAPI_ACCESS_TOKEN;
  if (!pixelId || !token) {
    console.info("[capi] skipped — NEXT_PUBLIC_META_PIXEL_ID or META_CAPI_ACCESS_TOKEN not set");
    return;
  }

  const user_data: Record<string, unknown> = {
    em: hash(p.email),
    ph: hash(normalisePhone(p.phone)),
    fn: hash(p.firstName),
    ln: hash(p.lastName),
    ct: hash(p.city?.replace(/\s+/g, "")),
    st: hash(p.state),
    zp: hash(p.postcode?.replace(/\s+/g, "")),
    country: hash(p.country),
    external_id: hash(p.email),
    client_ip_address: p.clientIp || undefined,
    client_user_agent: p.userAgent || undefined,
    fbp: p.fbp || undefined,
    fbc: p.fbc || undefined,
  };
  Object.keys(user_data).forEach((k) => user_data[k] === undefined && delete user_data[k]);

  const body: Record<string, unknown> = {
    data: [
      {
        event_name: "Purchase",
        event_time: p.eventTime || Math.floor(Date.now() / 1000),
        event_id: p.eventId,
        action_source: "website",
        event_source_url: p.eventSourceUrl,
        user_data,
        custom_data: {
          currency: p.currency,
          value: p.value,
          content_ids: p.contentIds,
          content_type: "product",
          num_items: p.numItems,
          order_id: p.orderId,
        },
      },
    ],
  };
  if (process.env.META_TEST_EVENT_CODE) body.test_event_code = process.env.META_TEST_EVENT_CODE;

  const res = await fetch(
    `https://graph.facebook.com/${GRAPH_VERSION}/${pixelId}/events?access_token=${encodeURIComponent(token)}`,
    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) },
  );
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`[capi] ${res.status} ${JSON.stringify(json)}`);
  console.info("[capi] Purchase sent", p.eventId, json);
}
