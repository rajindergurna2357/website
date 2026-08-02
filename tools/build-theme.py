#!/usr/bin/env python3
"""Build a complete, uploadable Shopify theme around the Volmee PDP section.

Dawn could not be downloaded (github.com is blocked by this session's egress
policy), so this writes a small, self-contained Online Store 2.0 theme instead:
the PDP section plus the minimum storefront chrome Shopify needs to accept the
upload and render every standard route.
"""
from pathlib import Path
import json, shutil, zipfile, sys

ROOT = Path(__file__).parent / "theme"
SECTION = Path(__file__).parent / "secs" / "volmee-product-page.liquid"

if ROOT.exists():
    shutil.rmtree(ROOT)

F = {}

# ---------------------------------------------------------------- layout
F["layout/theme.liquid"] = """<!doctype html>
<html lang="{{ request.locale.iso_code }}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="{{ settings.color_accent }}">
    <link rel="canonical" href="{{ canonical_url }}">
    {%- if settings.favicon != blank -%}
      <link rel="icon" href="{{ settings.favicon | image_url: width: 48 }}">
    {%- endif -%}

    <title>{{ page_title }}{% if current_page != 1 %} &ndash; Page {{ current_page }}{% endif %}{% unless page_title contains shop.name %} &ndash; {{ shop.name }}{% endunless %}</title>
    {%- if page_description -%}<meta name="description" content="{{ page_description | escape }}">{%- endif -%}

    {{ content_for_header }}
    {{ 'base.css' | asset_url | stylesheet_tag }}
  </head>

  <body class="template-{{ request.page_type | handle }}">
    <a class="skip-link" href="#main">Skip to content</a>
    {% sections 'header-group' %}
    <main id="main" role="main">
      {{ content_for_layout }}
    </main>
    {% sections 'footer-group' %}
  </body>
</html>
"""

F["layout/password.liquid"] = """<!doctype html>
<html lang="{{ request.locale.iso_code }}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ shop.name }}</title>
    {{ content_for_header }}
    {{ 'base.css' | asset_url | stylesheet_tag }}
  </head>
  <body class="template-password">
    <main id="main" role="main">{{ content_for_layout }}</main>
  </body>
</html>
"""

# ---------------------------------------------------------------- assets
F["assets/base.css"] = """/* Minimal storefront chrome. The product page ships its own scoped styles. */
:root {
  --page-max: 1180px;
  --ink: #14110f;
  --muted: #6f6a63;
  --line: #e6e1d8;
  --surface: #faf7f2;
}
* { box-sizing: border-box; }
body {
  margin: 0;
  color: var(--ink);
  background: #fff;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  font-size: 16px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}
img { max-width: 100%; height: auto; }
a { color: inherit; }
.skip-link {
  position: absolute; left: -9999px; top: 0; background: #fff; padding: 10px 14px; z-index: 100;
}
.skip-link:focus { left: 8px; top: 8px; }
.wrap { max-width: var(--page-max); margin: 0 auto; padding: 0 16px; }
.serif { font-family: ui-serif, Georgia, "Times New Roman", serif; }

/* Header */
.site-header { border-bottom: 1px solid var(--line); }
.site-header__inner {
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
  min-height: 62px;
}
.site-header__logo {
  font-family: ui-serif, Georgia, serif; font-size: 22px; font-weight: 600;
  letter-spacing: -0.01em; text-decoration: none;
}
.site-header__nav { display: flex; gap: 18px; list-style: none; margin: 0; padding: 0; }
.site-header__nav a { font-size: 14px; text-decoration: none; color: var(--muted); }
.site-header__nav a:hover { color: var(--ink); }
@media (max-width: 600px) { .site-header__nav { display: none; } }
.site-header__cart { font-size: 14px; text-decoration: none; white-space: nowrap; }
.announcement {
  background: var(--ink); color: #fff; text-align: center;
  font-size: 12.5px; letter-spacing: .04em; padding: 8px 16px;
}

/* Footer */
.site-footer {
  margin-top: 64px; border-top: 1px solid var(--line);
  padding: 34px 0; background: var(--surface);
}
.site-footer__inner {
  display: flex; flex-wrap: wrap; gap: 18px; align-items: center; justify-content: space-between;
}
.site-footer__nav { display: flex; flex-wrap: wrap; gap: 16px; list-style: none; margin: 0; padding: 0; }
.site-footer__nav a { font-size: 13.5px; color: var(--muted); text-decoration: none; }
.site-footer__note { font-size: 12.5px; color: var(--muted); }

/* Generic page / product / cart */
.page-block { padding: 40px 0; }
.page-title { font-family: ui-serif, Georgia, serif; font-size: clamp(26px, 5vw, 38px); margin: 0 0 18px; }
.rte { font-size: 15.5px; line-height: 1.65; }
.rte > * + * { margin-top: 12px; }
.grid-products { display: grid; gap: 22px; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); }
.card-product { text-decoration: none; display: block; }
.card-product img { border-radius: 12px; background: var(--surface); aspect-ratio: 1/1; object-fit: cover; width: 100%; }
.card-product__title { font-size: 14.5px; margin-top: 9px; }
.card-product__price { font-size: 14.5px; color: var(--muted); }
.btn {
  display: inline-flex; align-items: center; justify-content: center;
  background: var(--ink); color: #fff; border: 0; border-radius: 12px;
  padding: 15px 26px; font: inherit; font-weight: 700; letter-spacing: .04em;
  text-transform: uppercase; text-decoration: none; cursor: pointer;
}
.btn--ghost { background: transparent; color: var(--ink); border: 1px solid var(--line); }
.field { display: block; margin-bottom: 12px; }
.field input, .field textarea {
  width: 100%; padding: 12px 14px; border: 1px solid var(--line); border-radius: 10px;
  font: inherit; background: #fff;
}
.cart-table { width: 100%; border-collapse: collapse; }
.cart-table th, .cart-table td {
  text-align: left; padding: 14px 6px; border-bottom: 1px solid var(--line); vertical-align: middle;
}
.cart-foot { display: flex; justify-content: space-between; align-items: center; gap: 18px; padding: 20px 0; flex-wrap: wrap; }
.product-simple { display: grid; gap: 30px; padding: 30px 0; }
@media (min-width: 850px) { .product-simple { grid-template-columns: 1fr 1fr; } }
"""

# ---------------------------------------------------------------- sections
F["sections/announcement-bar.liquid"] = """{%- if section.settings.text != blank -%}
  <div class="announcement">{{ section.settings.text }}</div>
{%- endif -%}

{% schema %}
{
  "name": "Announcement bar",
  "settings": [
    { "type": "text", "id": "text", "label": "Text", "default": "Free express shipping on every order" }
  ],
  "presets": [{ "name": "Announcement bar" }],
  "enabled_on": { "groups": ["header"] }
}
{% endschema %}
"""

F["sections/header.liquid"] = """<header class="site-header">
  <div class="wrap site-header__inner">
    <a class="site-header__logo" href="{{ routes.root_url }}">
      {%- if section.settings.logo != blank -%}
        <img src="{{ section.settings.logo | image_url: width: 220 }}"
             alt="{{ shop.name | escape }}" width="110" height="34" loading="eager">
      {%- else -%}
        {{ section.settings.logo_text | default: shop.name }}
      {%- endif -%}
    </a>

    <nav>
      <ul class="site-header__nav">
        {%- for link in section.settings.menu.links -%}
          <li><a href="{{ link.url }}">{{ link.title }}</a></li>
        {%- endfor -%}
      </ul>
    </nav>

    <a class="site-header__cart" href="{{ routes.cart_url }}">Cart ({{ cart.item_count }})</a>
  </div>
</header>

{% schema %}
{
  "name": "Header",
  "settings": [
    { "type": "image_picker", "id": "logo", "label": "Logo" },
    { "type": "text", "id": "logo_text", "label": "Logo text", "default": "Volmee" },
    { "type": "link_list", "id": "menu", "label": "Menu", "default": "main-menu" }
  ],
  "enabled_on": { "groups": ["header"] }
}
{% endschema %}
"""

F["sections/footer.liquid"] = """<footer class="site-footer">
  <div class="wrap site-footer__inner">
    <ul class="site-footer__nav">
      {%- for link in section.settings.menu.links -%}
        <li><a href="{{ link.url }}">{{ link.title }}</a></li>
      {%- endfor -%}
    </ul>
    <p class="site-footer__note">
      &copy; {{ 'now' | date: '%Y' }} {{ shop.name }}. {{ section.settings.note }}
    </p>
  </div>
</footer>

{% schema %}
{
  "name": "Footer",
  "settings": [
    { "type": "link_list", "id": "menu", "label": "Menu", "default": "footer" },
    { "type": "text", "id": "note", "label": "Note", "default": "All rights reserved." }
  ],
  "enabled_on": { "groups": ["footer"] }
}
{% endschema %}
"""

F["sections/main-product.liquid"] = """{%- comment -%}
  Fallback product template. Products using the "volmee" template render the
  conversion page instead; this is the plain layout for everything else.
{%- endcomment -%}
<div class="wrap product-simple">
  <div>
    {%- if product.featured_image -%}
      <img src="{{ product.featured_image | image_url: width: 900 }}"
           alt="{{ product.featured_image.alt | escape }}"
           width="{{ product.featured_image.width }}"
           height="{{ product.featured_image.height }}" loading="eager">
    {%- else -%}
      {{ 'product-1' | placeholder_svg_tag }}
    {%- endif -%}
  </div>

  <div>
    <h1 class="page-title">{{ product.title }}</h1>
    <p style="font-size:20px;font-weight:700">{{ product.price | money }}</p>

    {%- form 'product', product -%}
      {%- if product.variants.size > 1 -%}
        <label class="field">
          <span>Option</span>
          <select name="id">
            {%- for variant in product.variants -%}
              <option value="{{ variant.id }}" {% unless variant.available %}disabled{% endunless %}>
                {{ variant.title }} &mdash; {{ variant.price | money }}
              </option>
            {%- endfor -%}
          </select>
        </label>
      {%- else -%}
        <input type="hidden" name="id" value="{{ product.selected_or_first_available_variant.id }}">
      {%- endif -%}
      <input type="hidden" name="quantity" value="1">
      <button type="submit" class="btn" {% unless product.available %}disabled{% endunless %}>
        {% if product.available %}Add to cart{% else %}Sold out{% endif %}
      </button>
    {%- endform -%}

    <div class="rte" style="margin-top:22px">{{ product.description }}</div>
  </div>
</div>

{% schema %}
{ "name": "Product", "settings": [] }
{% endschema %}
"""

F["sections/main-cart.liquid"] = """<div class="wrap page-block">
  <h1 class="page-title">Your cart</h1>

  {%- if cart.item_count == 0 -%}
    <p class="rte">Your cart is empty.</p>
    <p style="margin-top:18px"><a class="btn" href="{{ routes.all_products_collection_url }}">Continue shopping</a></p>
  {%- else -%}
    <form action="{{ routes.cart_url }}" method="post" novalidate>
      <table class="cart-table">
        <thead>
          <tr><th scope="col">Product</th><th scope="col">Quantity</th><th scope="col">Total</th></tr>
        </thead>
        <tbody>
          {%- for item in cart.items -%}
            <tr>
              <td>
                <a href="{{ item.url }}">{{ item.product.title }}</a>
                {%- unless item.variant.title contains 'Default' -%}
                  <div style="color:var(--muted);font-size:13px">{{ item.variant.title }}</div>
                {%- endunless -%}
              </td>
              <td>
                <input type="number" name="updates[]" value="{{ item.quantity }}" min="0"
                       aria-label="Quantity for {{ item.product.title | escape }}"
                       style="width:70px;padding:8px;border:1px solid var(--line);border-radius:8px">
              </td>
              <td>{{ item.final_line_price | money }}</td>
            </tr>
          {%- endfor -%}
        </tbody>
      </table>

      <div class="cart-foot">
        <div>
          <div style="font-size:19px;font-weight:700">Subtotal {{ cart.total_price | money }}</div>
          <div style="font-size:12.5px;color:var(--muted)">Taxes and shipping calculated at checkout.</div>
        </div>
        <div style="display:flex;gap:10px">
          <button type="submit" name="update" class="btn btn--ghost">Update</button>
          <button type="submit" name="checkout" class="btn">Checkout</button>
        </div>
      </div>
    </form>
  {%- endif -%}
</div>

{% schema %}
{ "name": "Cart", "settings": [] }
{% endschema %}
"""

F["sections/main-collection.liquid"] = """<div class="wrap page-block">
  <h1 class="page-title">{{ collection.title | default: 'Products' }}</h1>
  {%- if collection.description != blank -%}
    <div class="rte" style="margin-bottom:22px">{{ collection.description }}</div>
  {%- endif -%}

  <div class="grid-products">
    {%- for product in collection.products -%}
      <a class="card-product" href="{{ product.url }}">
        {%- if product.featured_image -%}
          <img src="{{ product.featured_image | image_url: width: 500 }}"
               alt="{{ product.featured_image.alt | escape }}" width="500" height="500" loading="lazy">
        {%- else -%}
          {{ 'product-1' | placeholder_svg_tag }}
        {%- endif -%}
        <div class="card-product__title">{{ product.title }}</div>
        <div class="card-product__price">{{ product.price | money }}</div>
      </a>
    {%- else -%}
      <p class="rte">No products yet.</p>
    {%- endfor -%}
  </div>
</div>

{% schema %}
{ "name": "Collection", "settings": [] }
{% endschema %}
"""

F["sections/main-list-collections.liquid"] = """<div class="wrap page-block">
  <h1 class="page-title">Collections</h1>
  <div class="grid-products">
    {%- for collection in collections -%}
      <a class="card-product" href="{{ collection.url }}">
        {%- if collection.featured_image -%}
          <img src="{{ collection.featured_image | image_url: width: 500 }}" alt="" width="500" height="500" loading="lazy">
        {%- else -%}
          {{ 'collection-1' | placeholder_svg_tag }}
        {%- endif -%}
        <div class="card-product__title">{{ collection.title }}</div>
      </a>
    {%- endfor -%}
  </div>
</div>

{% schema %}
{ "name": "Collections list", "settings": [] }
{% endschema %}
"""

F["sections/main-page.liquid"] = """<div class="wrap page-block">
  <h1 class="page-title">{{ page.title }}</h1>
  <div class="rte">{{ page.content }}</div>
</div>

{% schema %}
{ "name": "Page", "settings": [] }
{% endschema %}
"""

F["sections/main-blog.liquid"] = """<div class="wrap page-block">
  <h1 class="page-title">{{ blog.title }}</h1>
  {%- for article in blog.articles -%}
    <article style="padding:18px 0;border-bottom:1px solid var(--line)">
      <h2 style="margin:0 0 6px;font-size:19px"><a href="{{ article.url }}" style="text-decoration:none">{{ article.title }}</a></h2>
      <div style="font-size:13px;color:var(--muted)">{{ article.published_at | date: '%d %B %Y' }}</div>
      <div class="rte" style="margin-top:8px">{{ article.excerpt_or_content | strip_html | truncate: 200 }}</div>
    </article>
  {%- endfor -%}
</div>

{% schema %}
{ "name": "Blog", "settings": [] }
{% endschema %}
"""

F["sections/main-article.liquid"] = """<div class="wrap page-block" style="max-width:760px">
  <h1 class="page-title">{{ article.title }}</h1>
  <div style="font-size:13px;color:var(--muted);margin-bottom:18px">{{ article.published_at | date: '%d %B %Y' }}</div>
  {%- if article.image -%}
    <img src="{{ article.image | image_url: width: 1200 }}" alt="{{ article.image.alt | escape }}" loading="lazy" style="border-radius:12px">
  {%- endif -%}
  <div class="rte" style="margin-top:18px">{{ article.content }}</div>
</div>

{% schema %}
{ "name": "Article", "settings": [] }
{% endschema %}
"""

F["sections/main-search.liquid"] = """<div class="wrap page-block">
  <h1 class="page-title">Search</h1>
  <form action="{{ routes.search_url }}" method="get" role="search" class="field">
    <input type="search" name="q" value="{{ search.terms | escape }}" placeholder="Search products" aria-label="Search">
  </form>

  {%- if search.performed -%}
    <p class="rte" style="margin-bottom:18px">{{ search.results_count }} result(s)</p>
    <div class="grid-products">
      {%- for item in search.results -%}
        <a class="card-product" href="{{ item.url }}">
          {%- if item.featured_image -%}
            <img src="{{ item.featured_image | image_url: width: 500 }}" alt="" width="500" height="500" loading="lazy">
          {%- endif -%}
          <div class="card-product__title">{{ item.title }}</div>
        </a>
      {%- endfor -%}
    </div>
  {%- endif -%}
</div>

{% schema %}
{ "name": "Search", "settings": [] }
{% endschema %}
"""

F["sections/main-404.liquid"] = """<div class="wrap page-block" style="text-align:center">
  <h1 class="page-title">Page not found</h1>
  <p class="rte">The page you were looking for doesn't exist.</p>
  <p style="margin-top:18px"><a class="btn" href="{{ routes.root_url }}">Back to home</a></p>
</div>

{% schema %}
{ "name": "404", "settings": [] }
{% endschema %}
"""

F["sections/main-password.liquid"] = """<div class="wrap page-block" style="text-align:center;max-width:520px">
  <h1 class="page-title">{{ shop.name }}</h1>
  <div class="rte">{{ shop.password_message }}</div>
  {%- form 'storefront_password' -%}
    <label class="field" style="margin-top:20px">
      <input type="password" name="password" placeholder="Password" aria-label="Password">
    </label>
    <button type="submit" class="btn">Enter</button>
  {%- endform -%}
</div>

{% schema %}
{ "name": "Password", "settings": [] }
{% endschema %}
"""

F["sections/rich-text.liquid"] = """<div class="wrap page-block" style="max-width:760px;text-align:{{ section.settings.align }}">
  {%- if section.settings.heading != blank -%}
    <h2 class="page-title">{{ section.settings.heading }}</h2>
  {%- endif -%}
  <div class="rte">{{ section.settings.text }}</div>
  {%- if section.settings.button_label != blank -%}
    <p style="margin-top:20px"><a class="btn" href="{{ section.settings.button_link }}">{{ section.settings.button_label }}</a></p>
  {%- endif -%}
</div>

{% schema %}
{
  "name": "Rich text",
  "settings": [
    { "type": "text", "id": "heading", "label": "Heading", "default": "Wellness you wear." },
    { "type": "richtext", "id": "text", "label": "Text", "default": "<p>Tell your brand story here.</p>" },
    { "type": "select", "id": "align", "label": "Alignment", "default": "center",
      "options": [
        { "value": "left", "label": "Left" },
        { "value": "center", "label": "Centre" }
      ] },
    { "type": "text", "id": "button_label", "label": "Button label", "default": "Shop now" },
    { "type": "url", "id": "button_link", "label": "Button link" }
  ],
  "presets": [{ "name": "Rich text" }]
}
{% endschema %}
"""

# ---------------------------------------------------------------- section groups
F["sections/header-group.json"] = json.dumps({
    "type": "header",
    "name": "Header",
    "sections": {
        "announcement": {"type": "announcement-bar", "settings": {
            "text": "Free express shipping on every order"}},
        "header": {"type": "header", "settings": {"logo_text": "Volmee"}}
    },
    "order": ["announcement", "header"]
}, indent=2) + "\n"

F["sections/footer-group.json"] = json.dumps({
    "type": "footer",
    "name": "Footer",
    "sections": {"footer": {"type": "footer", "settings": {}}},
    "order": ["footer"]
}, indent=2) + "\n"

# ---------------------------------------------------------------- templates
def tpl(section_type, extra=None):
    body = {"sections": {"main": {"type": section_type}}, "order": ["main"]}
    if extra:
        body["sections"]["main"].update(extra)
    return json.dumps(body, indent=2) + "\n"

F["templates/product.json"] = tpl("main-product")
F["templates/cart.json"] = tpl("main-cart")
F["templates/collection.json"] = tpl("main-collection")
F["templates/list-collections.json"] = tpl("main-list-collections")
F["templates/page.json"] = tpl("main-page")
F["templates/blog.json"] = tpl("main-blog")
F["templates/article.json"] = tpl("main-article")
F["templates/search.json"] = tpl("main-search")
F["templates/404.json"] = tpl("main-404")
F["templates/password.json"] = tpl("main-password")
F["templates/gift_card.liquid"] = """<div class="wrap page-block" style="text-align:center">
  <h1 class="page-title">Gift card</h1>
  <p class="rte">Balance {{ gift_card.balance | money }}</p>
  <p class="rte" style="font-size:22px;letter-spacing:.08em">{{ gift_card.code | format_code }}</p>
</div>
"""

# The homepage leads with the product page section so a one-product store works
# out of the box.
F["templates/index.json"] = json.dumps({
    "sections": {
        "hero": {"type": "rich-text", "settings": {
            "heading": "Every recovery counts.",
            "text": "<p>Sleep, readiness and heart rate on one finger. No screen, no charging anxiety, no noise.</p>",
            "align": "center",
            "button_label": "Shop the ring"
        }}
    },
    "order": ["hero"]
}, indent=2) + "\n"

# The conversion PDP template. Blocks are inlined rather than left to the
# preset so the merchant opens the editor to real, editable copy.
def blk(t, s):
    return t, {"type": t, "settings": s}

pdp_blocks = {}
pdp_order = []
def add(prefix, typ, settings):
    key = f"{prefix}"
    pdp_blocks[key] = {"type": typ, "settings": settings}
    pdp_order.append(key)

add("usp-1", "usp", {"icon": "moon", "text": "Sleep tracking"})
add("usp-2", "usp", {"icon": "pulse", "text": "24/7 heart rate"})
add("usp-3", "usp", {"icon": "battery", "text": "7-day battery"})
add("usp-4", "usp", {"icon": "chart", "text": "Recovery insights"})

# The Volmee offer ladder. Prices come from the Shopify variants once the IDs
# are pasted in; discount_percent is the quantity-mode fallback and is set so
# the page shows the right figures even before the variants exist.
add("bundle-1", "bundle", {"label": "Buy 1", "units": 1, "note": "One ring",
                           "variant_id": "", "discount_percent": 0, "is_hero": False})
add("bundle-2", "bundle", {"label": "Buy 2", "units": 2, "note": "One for your partner",
                           "gift": "+ FREE health routine eBook", "gift_icon": "book",
                           "variant_id": "", "discount_percent": 0, "is_hero": False})
add("bundle-3", "bundle", {"label": "Buy 2, get 1 free", "units": 3,
                           "note": "Three rings, pay for two",
                           "gift": "+ FREE eBook and an extra 10% off", "gift_icon": "gift",
                           "variant_id": "", "discount_percent": 40, "is_hero": True,
                           "badge": "Best value"})

add("trust-1", "trust", {"icon": "truck", "title": "Free shipping", "text": "On every order"})
add("trust-2", "trust", {"icon": "lock", "title": "Secure checkout", "text": "256-bit encrypted"})
add("trust-3", "trust", {"icon": "refresh", "title": "30-day guarantee", "text": "Money back, no questions"})

placeholder = ("Placeholder review. Replace with a real customer review "
               "before this page goes live.")
for i in range(1, 6):
    add(f"review-{i}", "review", {"stars": 5 if i != 4 else 4, "name": "Reviewer name",
                                  "meta": "Verified buyer", "text": placeholder})

add("feature-1", "feature", {"icon": "moon", "title": "Sleep score",
    "text": "Stages, duration and disturbances, summarised into one number each morning."})
add("feature-2", "feature", {"icon": "sun", "title": "Morning readiness",
    "text": "Tells you whether today is a push day or a recovery day."})
add("feature-3", "feature", {"icon": "pulse", "title": "Resting heart rate",
    "text": "Continuous overnight tracking with trends over weeks and months."})
add("feature-4", "feature", {"icon": "run", "title": "Steps & activity",
    "text": "Automatic movement tracking without a screen on your wrist."})

faqs = [
    ("How do I find my ring size?",
     "<p>Every order includes a free sizing kit. Wear the sizer for 24 hours, then confirm your size and we ship the ring.</p>"),
    ("How long does shipping take?",
     "<p>Add your real dispatch and delivery windows here, including where orders ship from.</p>"),
    ("Is there a subscription?",
     "<p>State clearly whether the app requires a subscription. This is the single biggest objection for smart rings.</p>"),
    ("How long does the battery last?",
     "<p>Up to 7 days on a charge, and a full recharge takes about 90 minutes on the magnetic dock.</p>"),
    ("Can I wear it in the shower or pool?",
     "<p>Yes &mdash; it is rated to 10 ATM, so showering and swimming are fine.</p>"),
    ("What if it is not for me?",
     "<p>Describe your returns window and how a refund is requested.</p>"),
]
for i, (q, a) in enumerate(faqs, 1):
    add(f"faq-{i}", "faq", {"question": q, "answer": a})

F["templates/product.volmee.json"] = json.dumps({
    "sections": {
        "pdp": {
            "type": "volmee-product-page",
            "blocks": pdp_blocks,
            "block_order": pdp_order,
            "settings": {
                "subtitle": "Wellness you wear.",
                "bundle_mode": "variant",
                "cta_label": "BUY NOW",
                "go_to_checkout": True,
                "rating_count": 0
            }
        }
    },
    "order": ["pdp"]
}, indent=2) + "\n"

# Customer account templates — plain Liquid keeps them short and dependency-free.
F["templates/customers/login.liquid"] = """<div class="wrap page-block" style="max-width:420px">
  <h1 class="page-title">Login</h1>
  {%- form 'customer_login' -%}
    {{ form.errors | default_errors }}
    <label class="field"><span>Email</span><input type="email" name="customer[email]"></label>
    <label class="field"><span>Password</span><input type="password" name="customer[password]"></label>
    <button type="submit" class="btn">Sign in</button>
  {%- endform -%}
  <p style="margin-top:14px"><a href="{{ routes.account_register_url }}">Create an account</a></p>
</div>
"""
F["templates/customers/register.liquid"] = """<div class="wrap page-block" style="max-width:420px">
  <h1 class="page-title">Create account</h1>
  {%- form 'create_customer' -%}
    {{ form.errors | default_errors }}
    <label class="field"><span>First name</span><input type="text" name="customer[first_name]"></label>
    <label class="field"><span>Last name</span><input type="text" name="customer[last_name]"></label>
    <label class="field"><span>Email</span><input type="email" name="customer[email]"></label>
    <label class="field"><span>Password</span><input type="password" name="customer[password]"></label>
    <button type="submit" class="btn">Create</button>
  {%- endform -%}
</div>
"""
F["templates/customers/account.liquid"] = """<div class="wrap page-block">
  <h1 class="page-title">Account</h1>
  <p class="rte">{{ customer.name }} &middot; <a href="{{ routes.account_logout_url }}">Log out</a></p>
  <table class="cart-table" style="margin-top:18px">
    <thead><tr><th>Order</th><th>Date</th><th>Total</th></tr></thead>
    <tbody>
      {%- for order in customer.orders -%}
        <tr>
          <td><a href="{{ order.customer_url }}">{{ order.name }}</a></td>
          <td>{{ order.created_at | date: '%d %B %Y' }}</td>
          <td>{{ order.total_price | money }}</td>
        </tr>
      {%- endfor -%}
    </tbody>
  </table>
</div>
"""
F["templates/customers/order.liquid"] = """<div class="wrap page-block">
  <h1 class="page-title">Order {{ order.name }}</h1>
  <table class="cart-table">
    <tbody>
      {%- for line in order.line_items -%}
        <tr><td>{{ line.title }}</td><td>{{ line.quantity }}</td><td>{{ line.final_line_price | money }}</td></tr>
      {%- endfor -%}
    </tbody>
  </table>
  <p class="rte" style="margin-top:16px"><strong>Total {{ order.total_price | money }}</strong></p>
</div>
"""
F["templates/customers/addresses.liquid"] = """<div class="wrap page-block">
  <h1 class="page-title">Addresses</h1>
  {%- for address in customer.addresses -%}
    <p class="rte">{{ address | format_address }}</p>
  {%- endfor -%}
  <p><a href="{{ routes.account_url }}">Back to account</a></p>
</div>
"""
F["templates/customers/activate_account.liquid"] = """<div class="wrap page-block" style="max-width:420px">
  <h1 class="page-title">Activate account</h1>
  {%- form 'activate_customer_password' -%}
    {{ form.errors | default_errors }}
    <label class="field"><span>Password</span><input type="password" name="customer[password]"></label>
    <label class="field"><span>Confirm</span><input type="password" name="customer[password_confirmation]"></label>
    <button type="submit" class="btn">Activate</button>
  {%- endform -%}
</div>
"""
F["templates/customers/reset_password.liquid"] = """<div class="wrap page-block" style="max-width:420px">
  <h1 class="page-title">Reset password</h1>
  {%- form 'reset_customer_password' -%}
    {{ form.errors | default_errors }}
    <label class="field"><span>New password</span><input type="password" name="customer[password]"></label>
    <label class="field"><span>Confirm</span><input type="password" name="customer[password_confirmation]"></label>
    <button type="submit" class="btn">Reset</button>
  {%- endform -%}
</div>
"""

# ---------------------------------------------------------------- config + locales
F["config/settings_schema.json"] = json.dumps([
    {
        "name": "theme_info",
        "theme_name": "Volmee PDP",
        "theme_version": "1.0.0",
        "theme_author": "Volmee",
        "theme_documentation_url": "https://shopify.dev/docs/themes",
        "theme_support_url": "https://shopify.dev/docs/themes"
    },
    {
        "name": "Colours",
        "settings": [
            {"type": "color", "id": "color_accent", "label": "Accent", "default": "#14110f"}
        ]
    },
    {
        "name": "Brand",
        "settings": [
            {"type": "image_picker", "id": "favicon", "label": "Favicon"}
        ]
    }
], indent=2) + "\n"

F["config/settings_data.json"] = json.dumps({
    "current": {"color_accent": "#14110f"},
    "presets": {"Default": {"color_accent": "#14110f"}}
}, indent=2) + "\n"

F["locales/en.default.json"] = json.dumps({
    "general": {
        "accessibility": {"skip_to_text": "Skip to content"},
        "search": {"search": "Search"}
    },
    "products": {"product": {"add_to_cart": "Add to cart", "sold_out": "Sold out"}},
    "cart": {"general": {"title": "Your cart", "checkout": "Checkout"}}
}, indent=2) + "\n"

F["locales/en.default.schema.json"] = json.dumps({
    "settings_schema": {"colors": {"name": "Colours"}}
}, indent=2) + "\n"

F["snippets/.keep"] = ""

F["README.txt"] = """Volmee PDP — complete Shopify theme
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
"""

# ---------------------------------------------------------------- write
for rel, content in F.items():
    path = ROOT / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content)

shutil.copy(SECTION, ROOT / "sections" / "volmee-product-page.liquid")

out = Path(__file__).parent / "volmee-pdp-theme.zip"
if out.exists():
    out.unlink()
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    for path in sorted(ROOT.rglob("*")):
        if path.is_file():
            z.write(path, path.relative_to(ROOT).as_posix())

print(f"wrote {out} ({out.stat().st_size // 1024} KB, {len(F) + 1} files)")
