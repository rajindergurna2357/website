"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { brand } from "@/config/brand";
import { MAX_QTY, priceCart, unitsInLine, type CartItem } from "./cart-pricing";
import { ga, newEventId, pixel } from "./tracking";

const STORAGE_KEY = "rotaro-cart-v1";

type CartContextValue = {
  items: CartItem[];
  lines: ReturnType<typeof priceCart>;
  count: number;
  subtotal: number;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  add: (slug: string, bundleId: string, quantity?: number, opts?: { openDrawer?: boolean }) => CartItem[];
  setQuantity: (slug: string, bundleId: string, quantity: number) => void;
  remove: (slug: string, bundleId: string) => void;
  clear: () => void;
  checkout: (override?: CartItem[]) => Promise<void>;
  checkingOut: boolean;
  error: string | null;
};

const CartContext = createContext<CartContextValue | null>(null);

const same = (a: CartItem, slug: string, bundleId: string) => a.slug === slug && a.bundleId === bundleId;

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {}
  }, [items, hydrated]);

  const lines = useMemo(() => priceCart(items), [items]);
  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const count = lines.reduce((s, l) => s + l.quantity, 0);

  const add = useCallback<CartContextValue["add"]>((slug, bundleId, quantity = 1, opts) => {
    // Computed synchronously and returned so "Buy Now" can check out immediately.
    const existing = items.find((i) => same(i, slug, bundleId));
    const next = existing
      ? items.map((i) => (same(i, slug, bundleId) ? { ...i, quantity: Math.min(i.quantity + quantity, MAX_QTY) } : i))
      : [...items, { slug, bundleId, quantity }];
    setItems(next);

    const [line] = priceCart([{ slug, bundleId, quantity }]);
    if (line) {
      const value = line.lineTotal / 100;
      pixel("AddToCart", { content_ids: [slug], content_name: line.product.name, content_type: "product", value, currency: brand.currency }, newEventId("atc"));
      ga("add_to_cart", {
        currency: brand.currency,
        value,
        items: [{ item_id: slug, item_name: line.product.name, item_variant: bundleId, price: line.bundle.price / 100, quantity }],
      });
    }
    if (opts?.openDrawer !== false) setIsOpen(true);
    return next;
  }, [items]);

  const setQuantity = useCallback((slug: string, bundleId: string, quantity: number) => {
    setItems((prev) =>
      quantity < 1
        ? prev.filter((i) => !same(i, slug, bundleId))
        : prev.map((i) => (same(i, slug, bundleId) ? { ...i, quantity: Math.min(quantity, MAX_QTY) } : i)),
    );
  }, []);

  const remove = useCallback((slug: string, bundleId: string) => {
    setItems((prev) => prev.filter((i) => !same(i, slug, bundleId)));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const checkout = useCallback(async (override?: CartItem[]) => {
    const toBuy = override || items;
    const priced = priceCart(toBuy);
    if (!priced.length) return;
    setError(null);
    setCheckingOut(true);
    const value = priced.reduce((s, l) => s + l.lineTotal, 0) / 100;
    pixel(
      "InitiateCheckout",
      { content_ids: priced.map((l) => l.slug), content_type: "product", num_items: priced.reduce((n, l) => n + unitsInLine(l), 0), value, currency: brand.currency },
      newEventId("ic"),
    );
    ga("begin_checkout", {
      currency: brand.currency,
      value,
      items: priced.map((l) => ({ item_id: l.slug, item_name: l.product.name, item_variant: l.bundleId, price: l.bundle.price / 100, quantity: l.quantity })),
    });
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: toBuy, returnPath: window.location.pathname }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error || "Checkout failed");
      window.location.assign(data.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Checkout failed");
      setCheckingOut(false);
    }
  }, [items]);

  // If the customer comes back from Stripe with the back button, re-enable the button.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => e.persisted && setCheckingOut(false);
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  const value: CartContextValue = {
    items, lines, count, subtotal, isOpen,
    open: () => setIsOpen(true),
    close: () => setIsOpen(false),
    add, setQuantity, remove, clear, checkout, checkingOut, error,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
