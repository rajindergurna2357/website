"use client";

import { useEffect, useRef, useState } from "react";
import { brand } from "@/config/brand";
import type { Product } from "@/config/products";
import { useCart } from "@/lib/cart";
import { formatPrice, percentOff } from "@/lib/format";
import { ga, newEventId, pixel } from "@/lib/tracking";
import { CheckIcon, LockIcon } from "./icons";
import { PaymentBadges } from "./PaymentBadges";
import { Stars } from "./Stars";

type Props = { product: Product; rating: number; reviewCount: number };

export function ProductPurchase({ product, rating, reviewCount }: Props) {
  const { add, checkout, checkingOut, error } = useCart();
  const defaultBundle = product.bundles.find((b) => b.badge === "Most Popular") || product.bundles[0];
  const [bundleId, setBundleId] = useState(defaultBundle.id);
  const bundle = product.bundles.find((b) => b.id === bundleId)!;
  const ctaRef = useRef<HTMLButtonElement>(null);
  const [showSticky, setShowSticky] = useState(false);

  // Bundles are compared against the regular single price; 1x against compare-at.
  const fullPrice = bundle.quantity === 1 ? product.compareAtPrice || product.price : product.price * bundle.quantity;

  useEffect(() => {
    pixel("ViewContent", { content_ids: [product.slug], content_name: product.name, content_type: "product", value: product.price / 100, currency: brand.currency }, newEventId("vc"));
    ga("view_item", { currency: brand.currency, value: product.price / 100, items: [{ item_id: product.slug, item_name: product.name, price: product.price / 100 }] });
  }, [product]);

  useEffect(() => {
    const el = ctaRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowSticky(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const buyNow = () => {
    const next = add(product.slug, bundleId, 1, { openDrawer: false });
    checkout(next);
  };

  return (
    <div>
      {reviewCount > 0 && (
        <a href="#reviews" className="flex items-center gap-2 text-sm">
          <Stars rating={rating} /> <span className="text-ink-soft">{rating.toFixed(1)} ({reviewCount} reviews)</span>
        </a>
      )}
      <h1 className="mt-2 font-heading text-3xl font-bold leading-tight md:text-4xl">{product.name}</h1>
      <p className="mt-2 text-lg text-ink-soft">{product.tagline}</p>

      <div className="mt-4 flex items-baseline gap-3">
        <span className="font-heading text-3xl font-bold text-primary-dark">{formatPrice(bundle.price)}</span>
        {fullPrice > bundle.price && <s className="text-lg text-ink-soft">{formatPrice(fullPrice)}</s>}
        {fullPrice > bundle.price && (
          <span className="rounded-full bg-cream px-3 py-1 text-xs font-bold">Save {formatPrice(fullPrice - bundle.price)}</span>
        )}
      </div>

      <ul className="mt-5 space-y-2">
        {product.highlights.map((h) => (
          <li key={h} className="flex items-start gap-2">
            <CheckIcon className="mt-0.5 shrink-0 text-primary-dark" width={20} height={20} />
            <span>{h}</span>
          </li>
        ))}
      </ul>

      {/* BUNDLES */}
      {product.bundles.length > 1 && (
        <fieldset className="mt-6">
          <legend className="mb-3 font-heading font-semibold">Bundle & save</legend>
          <div className="space-y-3">
            {product.bundles.map((b) => {
              const selected = b.id === bundleId;
              const regular = product.price * b.quantity;
              const off = b.quantity > 1 ? percentOff(b.price, regular) : 0;
              return (
                <label
                  key={b.id}
                  className={`relative flex cursor-pointer items-center gap-3 rounded-brand bg-white p-4 ring-2 transition ${
                    selected ? "ring-primary-dark" : "ring-line hover:ring-sage"
                  }`}
                >
                  <input type="radio" name="bundle" value={b.id} checked={selected} onChange={() => setBundleId(b.id)} className="h-5 w-5 accent-[var(--color-primary-dark)]" />
                  <span className="flex-1">
                    <span className="block font-semibold">
                      {b.title}
                      {off > 0 && <span className="ml-2 rounded-full bg-primary-dark px-2 py-0.5 text-xs font-bold text-white">{off}% OFF</span>}
                    </span>
                    {b.subtitle && <span className="block text-sm text-ink-soft">{b.subtitle}</span>}
                  </span>
                  <span className="text-right">
                    <span className="block font-semibold">{formatPrice(b.price)}</span>
                    {b.quantity > 1 && <span className="block text-xs text-ink-soft">{formatPrice(Math.round(b.price / b.quantity))} each</span>}
                  </span>
                  {b.badge && (
                    <span className="absolute -top-2.5 right-4 rounded-full bg-cream px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ring-1 ring-sage">
                      {b.badge}
                    </span>
                  )}
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      <div className="mt-6 space-y-3">
        <button ref={ctaRef} type="button" onClick={() => add(product.slug, bundleId, 1)} className="btn-primary w-full py-4 text-lg">
          Add to Cart — {formatPrice(bundle.price)}
        </button>
        <button type="button" onClick={buyNow} disabled={checkingOut} className="btn-outline w-full">
          <LockIcon width={18} height={18} /> {checkingOut ? "Redirecting…" : "Buy Now"}
        </button>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      </div>
      <p className="mt-3 text-center text-sm text-ink-soft">
        {brand.shipping.standardPrice === 0 ? "Free shipping" : "Fast shipping"} · {brand.guarantee.label}
      </p>
      <PaymentBadges className="mt-3" />

      {/* STICKY MOBILE BUY BAR */}
      <div
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 p-3 backdrop-blur transition-transform md:hidden ${
          showSticky ? "translate-y-0" : "translate-y-full"
        }`}
        aria-hidden={!showSticky}
      >
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{bundle.title}</p>
            <p className="text-sm font-bold text-primary-dark">{formatPrice(bundle.price)}</p>
          </div>
          <button type="button" onClick={buyNow} disabled={checkingOut} tabIndex={showSticky ? 0 : -1} className="btn-primary flex-1 text-base">
            {checkingOut ? "Redirecting…" : "Buy Now"}
          </button>
        </div>
      </div>
    </div>
  );
}
