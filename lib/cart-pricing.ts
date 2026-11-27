import { getBundle, getProduct, type Bundle, type Product } from "@/config/products";

export type CartItem = { slug: string; bundleId: string; quantity: number };
export type PricedLine = CartItem & { product: Product; bundle: Bundle; lineTotal: number };

export const MAX_QTY = 10;

/** Resolve cart items against the catalog. Unknown items are dropped. */
export function priceCart(items: CartItem[]): PricedLine[] {
  const lines: PricedLine[] = [];
  for (const item of items) {
    const product = getProduct(item.slug);
    const bundle = product && getBundle(product, item.bundleId);
    const quantity = Math.floor(Number(item.quantity));
    if (!product || !bundle || !Number.isFinite(quantity) || quantity < 1) continue;
    const q = Math.min(quantity, MAX_QTY);
    lines.push({ ...item, quantity: q, product, bundle, lineTotal: bundle.price * q });
  }
  return lines;
}

export function lineName(product: Product, bundle: Bundle) {
  return bundle.quantity > 1 ? `${product.name} — ${bundle.title}` : product.name;
}

export function unitsInLine(line: PricedLine) {
  return line.bundle.quantity * line.quantity;
}
