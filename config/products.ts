/**
 * PRODUCT CATALOG — edit products here. Prices are in CENTS (AUD).
 * The server re-reads this file when creating the Stripe session, so
 * customers can never change prices from the browser.
 *
 * ⚠️  Reviews flagged `sample: true` are ONLY shown in development
 *     (npm run dev). In production they're hidden automatically. Replace them
 *     with real customer reviews — fake reviews breach Australian Consumer Law
 *     and Meta/Stripe policies.
 * ⚠️  compareAtPrice must be a genuine former price or RRP (ACCC "was/now" rules).
 * ⚠️  Verify every product claim (materials, dishwasher-safe, etc.) with your supplier.
 */

import { brand } from "./brand";

const ship = brand.shipping;

export type Bundle = {
  id: string;
  quantity: number;
  title: string;
  price: number; // total price for the bundle, cents
  badge?: string;
  subtitle?: string;
};

export type Review = {
  name: string;
  location?: string;
  rating: 1 | 2 | 3 | 4 | 5;
  title: string;
  body: string;
  verified?: boolean;
  sample?: boolean;
};

export type Product = {
  slug: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  price: number; // single-unit price, cents
  compareAtPrice?: number; // cents
  images: { src: string; alt: string }[];
  bundles: Bundle[];
  highlights: string[]; // bullet points near the buy box
  benefits: { icon: string; title: string; body: string }[];
  howItWorks: { title: string; body: string }[];
  inTheBox: string[];
  faqs: { q: string; a: string }[];
  reviews: Review[];
  upsellSlug?: string; // suggested in the cart drawer
  bestSeller?: boolean;
  hidden?: boolean; // add-on only, no listing on home page
};

export const products: Product[] = [
  {
    slug: "rotaro-5-in-1-rotary-grater",
    name: "Rotaro 5-in-1 Rotary Grater & Slicer",
    shortName: "Rotaro 5-in-1",
    tagline: "One crank. Five jobs. Zero grated knuckles.",
    description:
      "Load it, crank it, done. Rotaro shreds cheese, juliennes carrots, slices potatoes and grinds nuts in seconds — with your fingers nowhere near a blade. Five stainless-steel drums swap in one click and a suction base holds it firm on the bench.",
    price: 8995,
    compareAtPrice: 12995,
    images: [
      { src: "/products/rotaro-1.webp", alt: "Rotaro rotary grater with its five stainless-steel drums and what each one makes" },
      { src: "/products/rotaro-2.webp", alt: "Rotaro rotary grater in sage green, close up" },
      { src: "/products/rotaro-3.webp", alt: "Coarse shred and julienne drums with grated cheese and carrot" },
      { src: "/products/rotaro-4.webp", alt: "Slicing, fine shred and grinding drums with sliced potato, chocolate and nuts" },
    ],
    bundles: [
      { id: "1x", quantity: 1, title: "1 Rotaro", price: 8995, subtitle: "Perfect for your kitchen" },
      { id: "2x", quantity: 2, title: "2 Rotaros", price: 14995, badge: "Most Popular", subtitle: "One for you, one to gift" },
      { id: "3x", quantity: 3, title: "3 Rotaros", price: 19995, badge: "Best Value", subtitle: "Family & gifting pack" },
    ],
    highlights: [
      "5 interchangeable stainless-steel drums",
      "Hands stay behind the pusher — no cut fingers",
      "Suction base locks onto any smooth bench",
      "Grates a block of cheese in under a minute",
    ],
    benefits: [
      { icon: "🧀", title: "Prep in seconds, not minutes", body: "A few turns of the crank does what 5 minutes on a box grater does — cheese, carrots, zucchini, potato, nuts, chocolate." },
      { icon: "✋", title: "Safe for the whole family", body: "Food goes in the top, the pusher does the work. Your knuckles never touch a blade, so kids can help in the kitchen." },
      { icon: "🔄", title: "Five tools, one drawer spot", body: "Coarse shred, fine shred, julienne, slicing and grinding drums replace a box grater, mandoline and nut grinder." },
      { icon: "💧", title: "Rinse-and-done cleanup", body: "The drums pop out in one click. Rinse under the tap and you're done — no scrubbing cheese out of a box grater." },
    ],
    howItWorks: [
      { title: "Pick your drum", body: "Click in the drum for the job — shred, julienne, slice, fine shred or grind." },
      { title: "Load & press", body: "Drop food into the chute and press down gently with the pusher." },
      { title: "Crank & serve", body: "Turn the handle and perfectly even results fall straight into your bowl." },
    ],
    inTheBox: [
      "1 × Rotaro base with suction foot",
      "1 × Food pusher",
      "5 × Stainless-steel drums (coarse, fine, julienne, slicing, grinding)",
      "1 × Quick-start guide",
    ],
    faqs: [
      { q: "Is it easy to clean?", a: "Yes. The drums twist out in one click — rinse under warm running water or use a small brush. Wipe the base with a damp cloth." },
      { q: "Will it stay still while I crank?", a: "The suction base grips smooth, non-porous benches (stone, laminate, glass). Wipe the bench and the foot first and press down firmly." },
      { q: "What foods can I use it with?", a: "Hard and semi-hard cheese, carrots, zucchini, potatoes, cucumber, beetroot, cabbage, nuts and chocolate. Very soft foods (like fresh mozzarella) are best chilled first." },
      { q: "How long does shipping take?", a: `Orders are processed in ${ship.processingDays} and standard delivery takes ${ship.standardDays}. You'll get a tracking number by email.` },
      { q: "What if I don't love it?", a: `You're covered by our ${brand.guarantee.label}. Contact us within ${brand.guarantee.days} days of delivery and we'll make it right.` },
    ],
    reviews: [
      { name: "Sample Reviewer", location: "NSW", rating: 5, title: "Replace with a real review", body: "This is a placeholder review so you can see the layout. It is hidden automatically in production — paste your real customer reviews in config/products.ts.", verified: false, sample: true },
      { name: "Sample Reviewer", location: "VIC", rating: 5, title: "Replace with a real review", body: "Placeholder text. Collect reviews by emailing buyers 10 days after delivery, or import them from your review app.", verified: false, sample: true },
      { name: "Sample Reviewer", location: "QLD", rating: 4, title: "Replace with a real review", body: "Placeholder text. A few honest 4-star reviews convert better than a wall of 5-stars.", verified: false, sample: true },
    ],
    upsellSlug: "rotaro-spare-drum-set",
    bestSeller: true,
  },
  {
    // TODO: PLACEHOLDER UPSELL — confirm your supplier sells spare drums and the price/image.
    slug: "rotaro-spare-drum-set",
    name: "Rotaro Spare Drum Set (5 drums)",
    shortName: "Spare Drum Set",
    tagline: "A fresh set of 5 stainless-steel drums.",
    description: "Keep a spare set ready — or prep two foods at once without washing in between.",
    price: 2495,
    compareAtPrice: 3495,
    images: [{ src: "/products/rotaro-3.webp", alt: "Rotaro stainless-steel drums" }],
    bundles: [{ id: "1x", quantity: 1, title: "1 Set", price: 2495 }],
    highlights: [],
    benefits: [],
    howItWorks: [],
    inTheBox: ["5 × Stainless-steel drums"],
    faqs: [],
    reviews: [],
    hidden: true,
  },
];

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}

export function getBundle(product: Product, bundleId: string) {
  return product.bundles.find((b) => b.id === bundleId);
}

/** Real reviews always; sample reviews only in development. */
export function visibleReviews(product: Product) {
  const showSamples = process.env.NODE_ENV !== "production";
  return product.reviews.filter((r) => !r.sample || showSamples);
}

/** Site-wide FAQ for the home page. */
export const homeFaqs = [
  { q: "Where do you ship?", a: "We ship across Australia and New Zealand. Standard shipping is free." },
  { q: "How long does delivery take?", a: `Orders are processed in ${ship.processingDays}, then standard delivery takes ${ship.standardDays}. Express is available at checkout.` },
  { q: "Is checkout secure?", a: "Yes. Payments are processed by Stripe — we never see or store your card details. Apple Pay and Google Pay are supported." },
  { q: "Can I return it?", a: `Yes — every order is covered by our ${brand.guarantee.label}. See our Refund & Returns policy for details.` },
  { q: "Do you have discount codes?", a: "Join our list or follow us on socials — you can enter any promo code on the secure checkout page." },
];
