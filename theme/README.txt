Volmee PDP — complete Shopify theme
===================================

Upload: Online Store > Themes > Add theme > Upload zip file. Preview it before
publishing; publishing replaces the live storefront.

Note on the base theme
----------------------
This is a small purpose-built theme, not Dawn. Dawn could not be downloaded in
the build environment (github.com is blocked by the egress policy there), so the
storefront chrome — header, footer, cart, collection, blog, account pages — is a
minimal implementation written for this theme. It is complete and valid, but it
is deliberately plain: the conversion work lives in the product page.

If you would rather run this on Dawn, copy two files into your Dawn theme instead
of uploading this zip:
  sections/volmee-product-page.liquid
  templates/product.volmee.json

Setup after upload
------------------
1. Products > your ring > Theme template > select "volmee" > Save.
2. Create the three variants on the product, then paste each variant ID into the
   matching bundle block in the customizer. Get an ID from
   Products > the variant > the variant= number in the browser URL.

     Buy 1                 price 139.95   compare-at (leave blank)
     Buy 2                 price 279.90   compare-at (leave blank)
     Buy 2, get 1 free     price 251.91   compare-at 419.85

   251.91 is three rings at 139.95 (419.85), minus one free ring (279.90),
   minus a further 10% — a 40% saving, which is what the card shows.

   IMPORTANT: a bundle block with no variant ID falls back to quantity mode. In
   that mode the card price is this section's arithmetic and the discount is only
   real if a matching Shopify automatic volume discount exists. Either paste all
   three variant IDs, or create automatic discounts that match the percentages in
   the blocks. Do not go live with neither.
3. Replace the five placeholder reviews with real ones, and set the review count.
   Leave the count at 0 to hide the rating strip until you have real reviews.
4. Check the payment icons match the methods your checkout actually offers.
5. Place one real test order per bundle option and confirm the amount charged
   matches the price shown on the page.

Files that matter
-----------------
sections/volmee-product-page.liquid   the whole product page, self-contained
templates/product.volmee.json         wires it up with editable starter copy
assets/base.css                       storefront chrome only, not the PDP
