"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { brand } from "@/config/brand";
import { getProduct } from "@/config/products";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { CloseIcon, LockIcon, MinusIcon, PlusIcon, TruckIcon } from "./icons";
import { PaymentBadges } from "./PaymentBadges";

export function CartDrawer() {
  const { isOpen, close, lines, subtotal, setQuantity, remove, add, checkout, checkingOut, error } = useCart();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    panelRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, close]);

  // Upsell: first suggested add-on that isn't already in the cart.
  const inCart = new Set(lines.map((l) => l.slug));
  const upsell = lines
    .map((l) => l.product.upsellSlug && getProduct(l.product.upsellSlug))
    .find((p) => p && !inCart.has(p.slug)) || null;

  return (
    <div className={`fixed inset-0 z-50 transition-[visibility] duration-300 ${isOpen ? "visible" : "pointer-events-none invisible"}`}>
      <div
        className={`absolute inset-0 bg-black/40 transition-opacity ${isOpen ? "opacity-100" : "opacity-0"}`}
        onClick={close}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        tabIndex={-1}
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-bg shadow-2xl outline-none transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-heading text-lg font-semibold">Your cart</h2>
          <button type="button" onClick={close} className="grid h-10 w-10 place-items-center rounded-full hover:bg-cream" aria-label="Close cart">
            <CloseIcon />
          </button>
        </div>

        {brand.shipping.standardPrice === 0 && lines.length > 0 && (
          <p className="flex items-center justify-center gap-2 bg-cream px-5 py-2 text-sm font-medium">
            <TruckIcon width={18} height={18} /> You've unlocked FREE shipping
          </p>
        )}

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {lines.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-ink-soft">Your cart is empty.</p>
              <Link href="/#shop" onClick={close} className="btn-primary mt-6">Shop now</Link>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {lines.map((l) => (
                <li key={`${l.slug}-${l.bundleId}`} className="flex gap-4 py-4">
                  <Image src={l.product.images[0].src} alt={l.product.images[0].alt} width={80} height={100} className="h-24 w-20 rounded-lg object-cover" />
                  <div className="flex flex-1 flex-col">
                    <p className="text-sm font-semibold leading-snug">{l.product.shortName}</p>
                    {l.product.bundles.length > 1 && <p className="text-xs text-ink-soft">{l.bundle.title}</p>}
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="flex items-center rounded-full ring-1 ring-line">
                        <button type="button" className="grid h-9 w-9 place-items-center" onClick={() => setQuantity(l.slug, l.bundleId, l.quantity - 1)} aria-label={`Decrease quantity of ${l.product.shortName}`}>
                          <MinusIcon width={16} height={16} />
                        </button>
                        <span className="w-6 text-center text-sm font-semibold" aria-live="polite">{l.quantity}</span>
                        <button type="button" className="grid h-9 w-9 place-items-center" onClick={() => setQuantity(l.slug, l.bundleId, l.quantity + 1)} aria-label={`Increase quantity of ${l.product.shortName}`}>
                          <PlusIcon width={16} height={16} />
                        </button>
                      </div>
                      <p className="text-sm font-semibold">{formatPrice(l.lineTotal)}</p>
                    </div>
                    <button type="button" onClick={() => remove(l.slug, l.bundleId)} className="mt-1 self-start text-xs text-ink-soft underline">
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {upsell && (
            <div className="mt-4 rounded-brand bg-white p-4 ring-1 ring-line">
              <p className="eyebrow">Customers also add</p>
              <div className="mt-3 flex items-center gap-3">
                <Image src={upsell.images[0].src} alt={upsell.images[0].alt} width={64} height={80} className="h-20 w-16 rounded-lg object-cover" />
                <div className="flex-1">
                  <p className="text-sm font-semibold leading-snug">{upsell.name}</p>
                  <p className="text-sm">
                    <span className="font-semibold text-primary-dark">{formatPrice(upsell.price)}</span>
                    {upsell.compareAtPrice && <s className="ml-2 text-xs text-ink-soft">{formatPrice(upsell.compareAtPrice)}</s>}
                  </p>
                </div>
                <button type="button" onClick={() => add(upsell.slug, upsell.bundles[0].id, 1)} className="btn-outline !px-4 !py-2 text-sm">
                  Add
                </button>
              </div>
            </div>
          )}
        </div>

        {lines.length > 0 && (
          <div className="border-t border-line bg-white px-5 py-4">
            <div className="flex justify-between text-base font-semibold">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <p className="mt-1 text-xs text-ink-soft">Shipping & promo codes applied at checkout.</p>
            {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
            <button type="button" onClick={() => checkout()} disabled={checkingOut} className="btn-primary mt-3 w-full text-lg">
              <LockIcon width={18} height={18} />
              {checkingOut ? "Redirecting…" : "Secure Checkout"}
            </button>
            <PaymentBadges className="mt-3" />
          </div>
        )}
      </div>
    </div>
  );
}
