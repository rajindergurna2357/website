# Rotaro Store

A fast, mobile-first store with a single-product landing page and Stripe Checkout. It's built with **Next.js 14 (App Router) + TypeScript + Tailwind CSS** and deploys to Vercel.

| What | Where |
|---|---|
| Products, prices, bundles, FAQs, reviews | `config/products.ts` |
| Brand name, contact, shipping, guarantee | `config/brand.ts` |
| Colours, corner radius | `app/globals.css` (`:root` variables) |
| Fonts (Poppins + Inter) | `app/layout.tsx` (top two lines) |
| Product images | `public/products/` |
| Database schema | `supabase/schema.sql` |

> The older Shopify section in `sections/` is untouched and separate from this app.

---

## 1. Run it locally (5 min)

Requirements: Node 18.18+ (Node 20 LTS recommended).

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. The store works without any keys. You only need Stripe keys to check out. Supabase, Resend, the Pixel and GA4 are skipped and logged until you add them.

---

## 2. Stripe (test mode first!)

1. Create an account at https://dashboard.stripe.com and make sure **Test mode** is ON (toggle at the top right).
2. **Developers → API keys**: copy them into `.env.local`.
   - `STRIPE_SECRET_KEY=sk_test_...`
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...`
3. **Settings → Business → Account details**: set your country to **Australia** so you get AUD payouts.
4. **Settings → Payments → Payment methods**: enable **Cards, Apple Pay, Google Pay, Link** and **Afterpay/Clearpay**. Afterpay is big in AU and usually lifts conversion rate. Checkout shows whatever you enable here automatically. Apple Pay needs no domain setup for hosted Checkout.
5. **Promo codes**: Products → Coupons → create a coupon (e.g. 10% off) → add a **Promotion code** (e.g. `WELCOME10`). Customers enter it on the Checkout page.
6. **Settings → Branding**: upload your logo and set the brand colour to `#408A71` so the Checkout page matches the store.
7. **Settings → Public details**: add your support email, phone, and the URLs of your policy pages (`/refund-policy`, `/terms-of-service`, `/privacy-policy`).

### Webhook (local)

Install the Stripe CLI (https://docs.stripe.com/stripe-cli), then run:

```bash
stripe login
```

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Copy the `whsec_...` it prints into `STRIPE_WEBHOOK_SECRET` in `.env.local`, then restart `npm run dev`.

### Test order

1. Add a bundle to cart → **Secure Checkout**.
2. Pay with card `4242 4242 4242 4242`, any future expiry, any CVC and any AU address.
   - 3-D Secure test card: `4000 0025 0000 3155`
   - Declined card: `4000 0000 0000 0002`
3. You land on `/thank-you`. In your terminal you should see `[webhook] order cs_test_... created`.
4. Check that:
   - the order row is in Supabase (step 3)
   - the confirmation email arrived (step 4)
   - Purchase shows in Meta Events Manager → Test events (step 5)
5. **Refund test:** refund the payment in the Stripe Dashboard. The order's `status` becomes `refunded`.

---

## 3. Supabase (order database)

1. Create a free project at https://supabase.com. Choose the **Sydney** region.
2. **SQL Editor → New query**: paste `supabase/schema.sql` → **Run**.
3. **Project Settings → API**: copy them into `.env.local`.
   - `SUPABASE_URL` = Project URL
   - `SUPABASE_SERVICE_ROLE_KEY` = `service_role` key. This key is secret and server-only: never put it in a `NEXT_PUBLIC_` variable.
4. View orders in **Table Editor → orders**. Use `fulfillment_status` and `tracking_number` to track fulfilment with your supplier.

Orders are idempotent. If Stripe retries the webhook, the order is not duplicated and the customer is not emailed twice.

---

## 4. Resend (confirmation emails)

1. Sign up at https://resend.com → **API Keys** → create one → `RESEND_API_KEY`.
2. **Domains → Add domain** (e.g. `rotaro.com.au`) and add the DNS records it shows you.
3. Set `EMAIL_FROM="Rotaro <orders@rotaro.com.au>"`.
   - Before your domain is verified you can test with `EMAIL_FROM="Rotaro <onboarding@resend.dev>"`. That only delivers to your own Resend account email.
4. Optional: set `ORDER_NOTIFICATION_EMAIL` to get a BCC copy of every order.

---

## 5. Meta Pixel + Conversions API

Events fired:

| Event | When | Where |
|---|---|---|
| PageView | every page / route change | browser |
| ViewContent | product page load | browser |
| AddToCart | add to cart / upsell add | browser |
| InitiateCheckout | Checkout / Buy Now clicked | browser |
| **Purchase** | `/thank-you` page | browser, `eventID = Stripe session id` |
| **Purchase** | `checkout.session.completed` webhook | **server (CAPI)**, `event_id = Stripe session id` |

Both Purchase events share the same ID, so Meta **deduplicates** them into one conversion. If the browser event is blocked (iOS, ad-blockers), CAPI still records the sale. The CAPI event also sends hashed email/phone/name/address plus `fbp`/`fbc` cookies, IP and user agent for high Event Match Quality.

Setup:

1. **Events Manager** → Connect data → Web → create a Pixel. Put its ID in `NEXT_PUBLIC_META_PIXEL_ID`.
2. Pixel → **Settings → Conversions API → Generate access token**. Put it in `META_CAPI_ACCESS_TOKEN`.
3. **Test it**: Events Manager → **Test events** → copy the test code (e.g. `TEST12345`) into `META_TEST_EVENT_CODE`. Do a test order and you should see Purchase from both **Browser** and **Server**, marked *Deduplicated*.
4. **Remove `META_TEST_EVENT_CODE` before going live.**
5. In Business Settings → Brand safety → **Domains**: verify your domain.

---

## 6. Google Analytics 4

GA4 → Admin → Data streams → Web → copy the Measurement ID (`G-XXXXXXX`) into `NEXT_PUBLIC_GA4_ID`.

Events sent: `page_view`, `view_item`, `add_to_cart`, `begin_checkout`, `purchase` (with `transaction_id`).

---

## 7. Deploy to Vercel

1. Push this repo to GitHub.
2. Go to https://vercel.com/new and import the repo. The framework is auto-detected as Next.js.
3. **Settings → Environment Variables**: add every variable from `.env.example`. Set `NEXT_PUBLIC_SITE_URL` to your real domain, e.g. `https://rotaro.com.au`.
4. Deploy, then **Settings → Domains**: add your domain.
5. **Live webhook**: Stripe Dashboard → Developers → **Webhooks → Add endpoint**.
   - URL: `https://YOURDOMAIN/api/webhooks/stripe`
   - Events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `charge.refunded`
   - Copy the endpoint's **Signing secret** into Vercel's `STRIPE_WEBHOOK_SECRET` and redeploy.
6. Do one more test-mode order on the live URL. Then switch to live keys (`sk_live_`/`pk_live_`), create a **live-mode** webhook endpoint (it has a different secret) and redeploy.

---

## Go-live checklist

- [ ] Real support email, business address and ABN in `config/brand.ts`
- [ ] Shipping times in `config/brand.ts` match your supplier. If you change them, also update the numbers in `delivery_estimate` in `app/api/checkout/route.ts`.
- [ ] Product photos replaced (see "Images" below)
- [ ] Sample reviews replaced with real ones. Samples are hidden automatically in production.
- [ ] `compareAtPrice` is a genuine former price or RRP (ACCC rules on "was/now" pricing)
- [ ] Every product claim checked with your supplier (materials, suction base, cleaning)
- [ ] The upsell product (`rotaro-spare-drum-set`) is something your supplier really sells. Otherwise remove `upsellSlug`.
- [ ] Policy pages reviewed. They're solid templates, not legal advice. Update `POLICY_UPDATED` in `components/LegalPage.tsx`.
- [ ] Stripe live keys and live webhook set, test code removed from Meta
- [ ] One real order placed with your own card and refunded

## Images

The product photo is used for the gallery (`public/products/rotaro-1..4.webp`). **It shows a different brand name ("Volmee") on the device and a blank label under it.** Replace it with clean photos or your own branded renders before running ads. Recommended images are 4:5 portrait, about 1200×1500, WebP. Update the `images` array in `config/products.ts`.

## Rebranding for a new store

1. `config/brand.ts`: name, contact, shipping, colours (used in emails).
2. `app/globals.css`: the colour variables in `:root`.
3. `app/layout.tsx`: swap `Poppins` / `Inter` for any Google Fonts.
4. `config/products.ts`: products, bundles, copy.
5. `app/icon.svg`: favicon. `app/page.tsx`: hero headline.

## Scripts

- `npm run dev`: local dev server
- `npm run build && npm start`: production build
- `npm run lint` / `npm run typecheck`

## How it fits together

```
Browser cart (localStorage)
  └─ POST /api/checkout  → re-prices every item from config/products.ts (client prices are never trusted)
       └─ Stripe Checkout (AUD, shipping address, promo codes, Apple/Google Pay, Afterpay)
            ├─ success → /thank-you?session_id=…  → Pixel Purchase (eventID = session id) + GA4 purchase
            └─ webhook  → /api/webhooks/stripe (signature verified)
                  ├─ save order → Supabase (idempotent)
                  ├─ confirmation email → Resend
                  └─ Purchase → Meta Conversions API (event_id = session id, deduplicated)
```
