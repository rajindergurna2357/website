import { brand } from "@/config/brand";

export function formatPrice(cents: number) {
  return new Intl.NumberFormat(brand.locale, {
    style: "currency",
    currency: brand.currency,
    currencyDisplay: "narrowSymbol",
  })
    .format(cents / 100)
    .replace(/^\$/, "A$");
}

export function percentOff(price: number, compareAt: number) {
  return Math.round((1 - price / compareAt) * 100);
}
