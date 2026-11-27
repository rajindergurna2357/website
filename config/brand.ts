/**
 * BRAND CONFIG — edit this file to rebrand the store.
 * Colours here are also mirrored as CSS variables in app/globals.css
 * (the CSS file is what the site actually renders with — change both).
 */
export const brand = {
  name: "Rotaro",
  legalName: "Rotaro", // TODO: your registered business / trading name
  abn: "", // TODO: e.g. "12 345 678 901" — shown on policy pages when set
  tagline: "One crank. Five jobs.",
  description:
    "Rotaro is the 5-in-1 rotary grater, slicer and shredder that preps cheese, veggies, nuts and chocolate in seconds — no knuckles, no mandoline cuts.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  supportEmail: "support@rotaro.com.au", // TODO: your real support inbox
  phone: "", // optional
  address: "", // TODO: business or PO box address (needed for Stripe + Australian Consumer Law)
  supportHours: "Mon–Fri, 9am–5pm AEST",
  currency: "AUD" as const,
  locale: "en-AU",

  shipping: {
    countries: ["AU", "NZ"] as const, // Stripe allowed_countries
    processingDays: "1–2 business days",
    standardDays: "7–12 business days", // TODO: match your supplier's real delivery time
    expressDays: "4–7 business days",
    standardPrice: 0, // cents — free standard shipping
    expressPrice: 995, // cents — A$9.95 express
    shipsFrom: "our fulfilment partner's warehouse", // TODO: be honest about origin
  },

  guarantee: {
    days: 30,
    label: "30-Day Money-Back Guarantee",
  },

  colors: {
    primary: "#408A71",
    primaryDark: "#2F6B57",
    cream: "#FFFBB1",
    sage: "#AEB877",
    background: "#FFFEF6",
    ink: "#1F2A24",
  },

  social: {
    instagram: "",
    tiktok: "",
    facebook: "",
  },
};

export type Brand = typeof brand;
