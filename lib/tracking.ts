"use client";
/* Browser-side Meta Pixel + GA4 helpers. Safe to call when IDs aren't set (no-ops). */

export const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "";
export const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID || "";

type AnyFn = (...args: unknown[]) => void;
type W = Window & { fbq?: AnyFn & Record<string, unknown>; _fbq?: unknown; dataLayer?: unknown[]; gtag?: AnyFn };

function ensureFbq() {
  const w = window as W;
  if (w.fbq) return w.fbq;
  // Same queue stub as Meta's official snippet; fbevents.js drains it when loaded.
  const n = function (...args: unknown[]) {
    const self = n as unknown as { callMethod?: AnyFn; queue: unknown[] };
    if (self.callMethod) self.callMethod(...args);
    else self.queue.push(args);
  } as AnyFn & Record<string, unknown>;
  if (!w._fbq) w._fbq = n;
  n.push = n;
  n.loaded = true;
  n.version = "2.0";
  n.queue = [];
  w.fbq = n;
  return n;
}

function ensureGtag() {
  const w = window as W;
  w.dataLayer = w.dataLayer || [];
  if (!w.gtag) {
    w.gtag = function () {
      // gtag requires the real `arguments` object
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer!.push(arguments);
    };
  }
  return w.gtag;
}

let pixelInitialised = false;
let gaInitialised = false;

export function initTracking() {
  if (typeof window === "undefined") return;
  if (PIXEL_ID && !pixelInitialised) {
    ensureFbq()("init", PIXEL_ID);
    pixelInitialised = true;
  }
  if (GA4_ID && !gaInitialised) {
    const gtag = ensureGtag();
    gtag("js", new Date());
    gtag("config", GA4_ID, { send_page_view: false });
    gaInitialised = true;
  }
}

export function newEventId(prefix = "ev") {
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2) + Date.now().toString(36);
  return `${prefix}_${rand}`;
}

export function pixel(event: string, params?: Record<string, unknown>, eventId?: string) {
  if (!PIXEL_ID || typeof window === "undefined") return;
  initTracking();
  ensureFbq()("track", event, params || {}, eventId ? { eventID: eventId } : undefined);
}

export function ga(event: string, params?: Record<string, unknown>) {
  if (!GA4_ID || typeof window === "undefined") return;
  initTracking();
  ensureGtag()("event", event, params || {});
}

export function trackPageView(path: string) {
  pixel("PageView");
  ga("page_view", { page_path: path, page_location: window.location.href, page_title: document.title });
}
