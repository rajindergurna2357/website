#!/usr/bin/env python3
"""
Volmee Roofing static site builder.

Each file in src/pages/ holds the <main> content of one page plus a small
front-matter block. This script wraps every page in the shared <head>,
header, footer and mobile call bar, swaps {{tokens}} for business details
and icons, and writes finished .html files next to this script.

    python3 build.py              # build the site into ./
    python3 build.py --preview D  # also write an artifact preview into D

Edit BUSINESS below once and every page updates.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src" / "pages"

# --------------------------------------------------------------------------
# Business details: replace the placeholders before going live.
# --------------------------------------------------------------------------
BUSINESS = {
    "name": "Volmee Roofing",
    "short": "Volmee",
    "phone": "1300 865 633",            # 1300 VOLMEE  (placeholder)
    "phone_tel": "+611300865633",
    "emergency": "0412 865 633",         # 24/7 storm line (placeholder)
    "emergency_tel": "+61412865633",
    "email": "hello@volmee.com.au",
    "street": "Unit 4, 18 Industry Court",
    "suburb": "Moorabbin",
    "state": "VIC",
    "postcode": "3189",
    "abn": "12 345 678 901",
    "vba": "DB-U 54321",                 # VBA domestic builder registration
    "plumb": "112233",                   # VBA roofing (stormwater) licence
    "years": "8",
    "founded": "2018",
    "roofs": "1,450+",
    "rating": "4.9",
    "reviews": "212",
    "url": "https://www.volmee.com.au",
}
B = BUSINESS
ADDRESS = f'{B["street"]}, {B["suburb"]} {B["state"]} {B["postcode"]}'

FONTS = ("https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,500..900"
         "&family=IBM+Plex+Mono:wght@500&family=Manrope:wght@400..800&display=swap")

# --------------------------------------------------------------------------
# Icons (24px stroke icons)
# --------------------------------------------------------------------------
ICONS = {
    "phone": '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
    "mail": '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    "pin": '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
    "clock": '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    "shield": '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    "check": '<path d="M20 6 9 17l-5-5"/>',
    "star": '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
    "roof": '<path d="M2 12 12 4l10 8"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/>',
    "repair": '<path d="M14.7 6.3a4 4 0 0 0 5 5L21 13l-8 8-2-2 1.6-1.6a4 4 0 0 0-5-5L3 9l3-3 1.6 1.6"/><path d="m11 4 2-2 3 3-2 2"/>',
    "storm": '<path d="M19 16.9A5 5 0 0 0 18 7h-1.3A8 8 0 1 0 4 15.3"/><path d="m13 11-4 6h6l-4 6"/>',
    "inspect": '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/><path d="M8 11.5 11 9l3 2.5"/>',
    "gutter": '<path d="M3 6h18"/><path d="M4 6v3a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V6"/><path d="M17 12v9"/><path d="M8 16h.01M8 19h.01M11 17.5h.01"/>',
    "commercial": '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M9 21v-4h6v4M8 7h2M14 7h2M8 11h2M14 11h2"/>',
    "arrow-r": '<path d="M5 12h14M13 6l6 6-6 6"/>',
    "arrow-l": '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    "upload": '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/>',
    "award": '<circle cx="12" cy="8" r="6"/><path d="M15.5 13 17 22l-5-3-5 3 1.5-9"/>',
    "users": '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    "dollar": '<path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
    "file": '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    "calendar": '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    "hammer": '<path d="m15 12-8.4 8.4a2.1 2.1 0 0 1-3-3L12 9"/><path d="M17.6 15 22 10.6 13.4 2 9 6.4z"/>',
    "leaf": '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10z"/><path d="M2 21c0-3 1.9-5.4 5.1-6"/>',
    "alert": '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    "play": '<path d="M6 4v16l14-8z" fill="currentColor"/>',
    "sun": '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    "camera": '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
    "clipboard": '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
    "heart": '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
    "drop": '<path d="M12 2.7 6.3 8.3a8 8 0 1 0 11.4 0z"/>',
    "home-small": '<path d="M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    "facebook": '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
    "instagram": '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
    "youtube": '<path d="M22.5 6.4a2.8 2.8 0 0 0-2-2C18.8 4 12 4 12 4s-6.8 0-8.5.5a2.8 2.8 0 0 0-2 2A29 29 0 0 0 1 12a29 29 0 0 0 .5 5.6 2.8 2.8 0 0 0 2 2c1.7.4 8.5.4 8.5.4s6.8 0 8.5-.5a2.8 2.8 0 0 0 2-2A29 29 0 0 0 23 12a29 29 0 0 0-.5-5.6z"/><path d="m9.8 15.5 5.7-3.5-5.7-3.5z"/>',
    "linkedin": '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/>',
}


def icon(name, cls=""):
    c = f' class="{cls}"' if cls else ""
    return (f'<svg{c} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" '
            f'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICONS[name]}</svg>')


LOGO_MARK = ('<svg viewBox="0 0 34 26" aria-hidden="true"><path d="M2 14 17 2l15 12" fill="none" '
             'stroke="#F26B1D" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/>'
             '<path d="M8 13.5 17 21l9-7.5" fill="none" stroke="#fff" stroke-width="3.4" '
             'stroke-linejoin="round" stroke-linecap="round"/></svg>')


def logo(href="index.html"):
    return (f'<a class="logo" href="{href}" aria-label="{B["name"]} home">{LOGO_MARK}'
            f'<span class="logo-word">VOLMEE<small>ROOFING · MELB</small></span></a>')


NAV = [
    ("home", "index.html", "Home"),
    ("company", "company.html", "Company"),
    ("services", "services.html", "Services"),
    ("blog", "blog.html", "Blog"),
    ("reviews", "reviews.html", "Reviews"),
    ("contact", "contact.html", "Contact"),
]


def header():
    links = "\n        ".join(f'<a href="{h}" data-nav="{k}">{t}</a>' for k, h, t in NAV)
    return f'''<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap">
    {logo()}
    <nav class="nav" id="site-nav" aria-label="Main">
        {links}
        <a class="btn btn--sm nav-quote" href="quote.html" data-nav="quote">Get a Free Quote</a>
        <a class="nav-phone" href="tel:{B["phone_tel"]}">{icon("phone")} Call {B["phone"]}</a>
    </nav>
    <a class="header-phone" href="tel:{B["phone_tel"]}">{icon("phone")}<span><small>Free inspections</small>{B["phone"]}</span></a>
    <div class="header-actions">
      <a class="btn btn--sm" href="quote.html">Free Quote</a>
      <button class="burger" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Open menu"><span></span></button>
    </div>
  </div>
</header>'''


SERVICES = [
    ("replacement", "Roof Replacement"),
    ("repair", "Roof Repairs & Leaks"),
    ("storm", "Storm & Hail Damage"),
    ("inspection", "Roof Inspections"),
    ("gutters", "Gutters & Downpipes"),
    ("commercial", "Commercial Roofing"),
]

AREAS = ("Bayside · Glen Eira · Kingston · Monash · Stonnington · Boroondara · Whitehorse · "
         "Port Phillip · Frankston · Casey · Knox · Moreland · Darebin · Hobsons Bay · Mornington Peninsula")


def badge(text, ic="shield"):
    return f'<span class="badge">{icon(ic)}{text}</span>'


CRED_BADGES = "".join([
    badge(f"VBA Reg. {B['vba']}"),
    badge("Master Builders VIC", "award"),
    badge("COLORBOND® Accredited", "check"),
    badge("$20M Public Liability", "shield"),
])


def footer():
    quick = "".join(f'<li><a href="{h}">{t}</a></li>' for _, h, t in NAV) + '<li><a href="quote.html">Get a Free Quote</a></li>'
    serv = "".join(f'<li><a href="services.html#{k}">{t}</a></li>' for k, t in SERVICES)
    return f'''<footer class="footer">
  <div class="wrap">
    <div class="footer-top">
      <div class="footer-brand">
        {logo()}
        <p class="footer-blurb">Melbourne-owned roofing contractor since {B["founded"]}. Re-roofs, repairs and storm work done by our own crews, backed by a written workmanship warranty.</p>
        <a class="btn btn--sm" href="quote.html">Get a Free Quote</a>
        <div class="socials">
          <a href="https://www.facebook.com/" aria-label="Volmee on Facebook">{icon("facebook")}</a>
          <a href="https://www.instagram.com/" aria-label="Volmee on Instagram">{icon("instagram")}</a>
          <a href="https://www.youtube.com/" aria-label="Volmee on YouTube">{icon("youtube")}</a>
          <a href="https://www.linkedin.com/" aria-label="Volmee on LinkedIn">{icon("linkedin")}</a>
        </div>
      </div>
      <div><h3>Quick links</h3><ul>{quick}</ul></div>
      <div><h3>Services</h3><ul>{serv}</ul></div>
      <div><h3>Hours</h3><ul><li>Mon–Fri 7:00am–5:30pm</li><li>Sat 8:00am–1:00pm</li><li>Storm line 24/7</li></ul></div>
      <div>
        <h3>Contact</h3>
        <ul class="footer-contact">
          <li><small>Phone</small><a href="tel:{B["phone_tel"]}">{B["phone"]}</a></li>
          <li><small>24/7 storm line</small><a href="tel:{B["emergency_tel"]}">{B["emergency"]}</a></li>
          <li><small>Email</small><a href="mailto:{B["email"]}">{B["email"]}</a></li>
          <li><small>Office</small><span>{ADDRESS}</span></li>
        </ul>
      </div>
    </div>
    <div class="footer-areas"><h3>Service areas</h3><p>Servicing greater Melbourne: {AREAS}.</p></div>
    <div class="footer-badges">{CRED_BADGES}</div>
    <div class="footer-bottom">
      <span>© <span data-year>2026</span> {B["name"]} Pty Ltd · ABN {B["abn"]} · VBA Reg. {B["vba"]} · Roofing Lic. {B["plumb"]}</span>
      <nav aria-label="Legal"><a href="privacy.html">Privacy policy</a><a href="privacy.html#terms">Terms</a><a href="contact.html">Contact</a></nav>
    </div>
  </div>
</footer>
<div class="mobile-bar" role="region" aria-label="Quick contact">
  <a class="btn btn--ghost" href="tel:{B["phone_tel"]}">{icon("phone")} Call</a>
  <a class="btn" href="quote.html">Get a Free Quote</a>
</div>'''


def schema():
    data = {
        "@context": "https://schema.org",
        "@type": "RoofingContractor",
        "name": B["name"],
        "url": B["url"],
        "telephone": B["phone_tel"],
        "email": B["email"],
        "foundingDate": B["founded"],
        "priceRange": "$$",
        "address": {
            "@type": "PostalAddress", "streetAddress": B["street"], "addressLocality": B["suburb"],
            "addressRegion": B["state"], "postalCode": B["postcode"], "addressCountry": "AU",
        },
        "geo": {"@type": "GeoCoordinates", "latitude": -37.9465, "longitude": 145.0517},
        "areaServed": {"@type": "City", "name": "Melbourne"},
        "openingHoursSpecification": [
            {"@type": "OpeningHoursSpecification", "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], "opens": "07:00", "closes": "17:30"},
            {"@type": "OpeningHoursSpecification", "dayOfWeek": "Saturday", "opens": "08:00", "closes": "13:00"},
        ],
        # Only publish a rating that matches your real Google reviews.
        "aggregateRating": {"@type": "AggregateRating", "ratingValue": B["rating"], "reviewCount": B["reviews"]},
        "sameAs": ["https://www.facebook.com/", "https://www.instagram.com/"],
    }
    return '<script type="application/ld+json">' + json.dumps(data, separators=(",", ":")) + "</script>"


def head(meta, standalone=True):
    title = meta["title"]
    desc = meta["description"]
    canon = B["url"] + "/" + (meta["file"] if meta["file"] != "index.html" else "")
    parts = []
    if standalone:
        parts.append('<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">')
    parts.append(f"<title>{title}</title>")
    parts.append('<meta name="claude:viewport-fit-sides" content="cover">')
    parts.append(f'<meta name="description" content="{desc}">')
    parts.append(f'<link rel="canonical" href="{canon}">')
    parts.append('<meta name="theme-color" content="#0F1E33">')
    parts.append(f'<meta property="og:type" content="website">\n<meta property="og:title" content="{title}">'
                 f'\n<meta property="og:description" content="{desc}">\n<meta property="og:url" content="{canon}">'
                 f'\n<meta property="og:locale" content="en_AU">')
    parts.append('<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 34 26%27%3E%3Crect width=%2734%27 height=%2726%27 rx=%275%27 fill=%27%230F1E33%27/%3E%3Cpath d=%27M5 14 17 5l12 9%27 fill=%27none%27 stroke=%27%23F26B1D%27 stroke-width=%273.4%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27/%3E%3C/svg%3E">')
    parts.append('<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>')
    parts.append(f'<link rel="stylesheet" href="{FONTS}">')
    parts.append('<link rel="stylesheet" href="assets/css/styles.css">')
    parts.append(schema())
    return "\n".join(parts)


def parse(path):
    text = path.read_text(encoding="utf-8")
    m = re.match(r"---\n(.*?)\n---\n", text, re.S)
    meta = {}
    for line in m.group(1).splitlines():
        k, v = line.split(":", 1)
        meta[k.strip()] = v.strip()
    meta["file"] = path.name
    return meta, text[m.end():]


# --------------------------------------------------------------------------
# Illustrations (stand-ins until real project photography is added)
# --------------------------------------------------------------------------
ROOF_DEFS = '''<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
  <pattern id="p-tile" width="36" height="24" patternUnits="userSpaceOnUse"><rect width="36" height="24" fill="#a2522f"/><path d="M0 24q9-10 18 0q9-10 18 0" fill="#8a4426"/><path d="M0 23q9-9 18 0" stroke="#c46a41" stroke-width="1.5" fill="none"/></pattern>
  <pattern id="p-tile-old" width="36" height="24" patternUnits="userSpaceOnUse"><rect width="36" height="24" fill="#7b5a48"/><path d="M0 24q9-10 18 0q9-10 18 0" fill="#5f4537"/><path d="M0 23q9-9 18 0" stroke="#917060" stroke-width="1.5" fill="none"/></pattern>
  <pattern id="p-conc-old" width="40" height="26" patternUnits="userSpaceOnUse"><rect width="40" height="26" fill="#7d7b74"/><rect y="20" width="40" height="6" fill="#64625c"/><path d="M20 0v20" stroke="#5c5a54" stroke-width="2"/></pattern>
  <pattern id="p-conc-new" width="40" height="26" patternUnits="userSpaceOnUse"><rect width="40" height="26" fill="#2f353d"/><rect y="20" width="40" height="6" fill="#1f242a"/><path d="M20 0v20" stroke="#1c2026" stroke-width="2"/><path d="M0 1h40" stroke="#47505b" stroke-width="1"/></pattern>
  <pattern id="p-seam" width="30" height="10" patternUnits="userSpaceOnUse"><rect width="30" height="10" fill="#3c434c"/><rect width="3" height="10" fill="#565f6b"/><rect x="3" width="1.5" height="10" fill="#2a3037"/></pattern>
  <pattern id="p-seam-surf" width="30" height="10" patternUnits="userSpaceOnUse"><rect width="30" height="10" fill="#d9d8cf"/><rect width="3" height="10" fill="#f2f1ea"/><rect x="3" width="1.5" height="10" fill="#b9b8ae"/></pattern>
  <pattern id="p-hero-seam" width="26" height="10" patternUnits="userSpaceOnUse"><rect width="26" height="10" fill="#2b3340"/><rect width="2.5" height="10" fill="#4a5566"/></pattern>
  <linearGradient id="g-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fb3d9"/><stop offset="1" stop-color="#e9eef4"/></linearGradient>
  <linearGradient id="g-sheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
</defs></svg>'''


def roof_scene(fill_id, aged):
    """A roof plane seen from the street, used for before/after sliders."""
    extras = ""
    gutter = "#e8eaed"
    if aged:
        gutter = "#8d6a4f"
        extras = ('<g fill="#6f7d3b" opacity=".75"><ellipse cx="250" cy="300" rx="60" ry="18"/><ellipse cx="520" cy="240" rx="44" ry="14"/>'
                  '<ellipse cx="410" cy="360" rx="70" ry="16"/><ellipse cx="610" cy="330" rx="30" ry="10"/></g>'
                  '<g fill="#2a1d16"><path d="M330 250l26 4-6 14-24-3z"/><path d="M560 300l22 2-4 12-20-2z"/><path d="M200 350l18 3-3 10-17-2z"/></g>'
                  '<path d="M160 405l500 0" stroke="#5b3f2e" stroke-width="3" stroke-dasharray="40 18"/>')
    else:
        extras = '<polygon points="230,150 570,150 690,400 110,400" fill="url(#g-sheen)"/>'
    return (f'<svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'
            f'<rect width="800" height="500" fill="url(#g-sky)"/>'
            f'<rect y="400" width="800" height="100" fill="{"#cfc6b8" if aged else "#eceae4"}"/>'
            f'<polygon points="230,150 570,150 690,400 110,400" fill="url(#{fill_id})"/>'
            f'<path d="M230 150h340" stroke="{"#5b3f2e" if aged else "#1f252c"}" stroke-width="10" stroke-linecap="round"/>'
            f'{extras}'
            f'<rect x="100" y="400" width="600" height="14" rx="3" fill="{gutter}"/>'
            f'<rect x="660" y="412" width="12" height="90" fill="{gutter}"/>'
            f'<rect x="130" y="414" width="540" height="86" fill="{"#d8cdbd" if aged else "#f4f2ec"}"/>'
            f'<rect x="200" y="440" width="120" height="60" fill="{"#7f8a93" if aged else "#2d3a48"}"/>'
            f'<rect x="480" y="440" width="120" height="60" fill="{"#7f8a93" if aged else "#2d3a48"}"/>'
            f'</svg>')


def before_after(before, after, label):
    return (f'<div class="ba"><div class="ba-layer ba-after">{roof_scene(after, False)}<span class="ba-tag">After</span></div>'
            f'<div class="ba-layer ba-before">{roof_scene(before, True)}<span class="ba-tag">Before</span></div>'
            f'<input type="range" min="0" max="100" value="50" aria-label="Drag to compare before and after: {label}">'
            f'<span class="ba-handle"></span></div>')


HERO_ART = '''<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="h-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1728"/><stop offset=".5" stop-color="#1c3557"/><stop offset=".8" stop-color="#9c5a3c"/><stop offset="1" stop-color="#ef8a46"/></linearGradient>
    <radialGradient id="h-sun" cx="1460" cy="760" r="520" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffb46b" stop-opacity=".9"/><stop offset=".35" stop-color="#f26b1d" stop-opacity=".35"/><stop offset="1" stop-color="#f26b1d" stop-opacity="0"/></radialGradient>
    <linearGradient id="h-face" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4658"/><stop offset="1" stop-color="#1e2733"/></linearGradient>
    <linearGradient id="h-wall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7d8794"/><stop offset="1" stop-color="#c9b9a6"/></linearGradient>
    <linearGradient id="h-glint" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffb46b" stop-opacity="0"/><stop offset=".7" stop-color="#ffb46b" stop-opacity=".0"/><stop offset="1" stop-color="#ffb46b" stop-opacity=".55"/></linearGradient>
    <pattern id="h-seam" width="24" height="10" patternUnits="userSpaceOnUse"><rect width="24" height="10" fill="url(#h-face)"/><rect width="2.4" height="10" fill="#5b6a80"/></pattern>
  </defs>
  <rect width="1600" height="900" fill="url(#h-sky)"/>
  <rect width="1600" height="900" fill="url(#h-sun)"/>
  <g fill="#122238">
    <path d="M0 700l80-60 80 60h60l70-50 70 50v100H0z"/>
    <path d="M360 720l90-70 90 70h40l60-45 60 45h50l70-55 70 55v80H360z"/>
    <path d="M330 640c-10-60 40-110 70-120 30 10 70 60 60 120z" fill="#0f1d31"/>
  </g>
  <rect y="780" width="1600" height="120" fill="#0d1a2c"/>
  <!-- main hip roof -->
  <rect x="880" y="570" width="400" height="210" fill="url(#h-wall)"/>
  <polygon points="840,575 1320,575 1196,395 964,395" fill="url(#h-seam)"/>
  <polygon points="840,575 1320,575 1196,395 964,395" fill="url(#h-glint)"/>
  <path d="M964 395h232" stroke="#141b24" stroke-width="9" stroke-linecap="round"/>
  <rect x="832" y="572" width="496" height="12" rx="2" fill="#141b24"/>
  <rect x="930" y="630" width="90" height="80" fill="#f6b26b"/><rect x="1060" y="630" width="90" height="80" fill="#f3a75a"/>
  <path d="M975 630v80M930 670h90M1105 630v80M1060 670h90" stroke="#3a2a1d" stroke-width="4"/>
  <!-- gable wing -->
  <rect x="1240" y="600" width="300" height="180" fill="#d8c3aa"/>
  <polygon points="1240,600 1390,452 1540,600" fill="#b59f88"/>
  <path d="M1390 452v148M1340 501v99M1440 501v99M1290 550v50M1490 550v50" stroke="#a08b75" stroke-width="2"/>
  <polygon points="1225,612 1390,438 1555,612 1540,616 1390,462 1240,616" fill="#141b24"/>
  <polygon points="1390,438 1225,612 1180,592 1338,420" fill="url(#h-seam)"/>
  <rect x="1330" y="650" width="120" height="100" fill="#ffc07a"/><path d="M1390 650v100M1330 700h120" stroke="#3a2a1d" stroke-width="4"/>
  <rect x="1222" y="608" width="12" height="172" fill="#141b24"/>
  <!-- ladder -->
  <g stroke="#e3e7ec" stroke-width="5" stroke-linecap="round"><path d="M1192 780l58-196M1222 780l58-196"/><path d="M1200 752l30 0M1209 722l30 0M1218 692l30 0M1227 662l30 0M1236 632l30 0M1245 602l30 0"/></g>
  <rect x="0" y="776" width="1600" height="6" fill="#ef8a46" opacity=".25"/>
</svg>'''


def fill(body):
    body = body.replace("{{hero_art}}", HERO_ART)
    body = body.replace("{{roof_defs}}", ROOF_DEFS)
    body = re.sub(r"\{\{ba:([a-z\-]+):([a-z\-]+):([^}]+)\}\}", lambda m: before_after(m.group(1), m.group(2), m.group(3)), body)
    body = re.sub(r"\{\{icon:([a-z\-]+)\}\}", lambda m: icon(m.group(1)), body)
    body = body.replace("{{badges}}", CRED_BADGES)
    body = body.replace("{{address}}", ADDRESS)
    for k, v in B.items():
        body = body.replace("{{" + k + "}}", v)
    left = re.findall(r"\{\{[^}]+\}\}", body)
    if left:
        raise SystemExit(f"Unknown tokens: {set(left)}")
    return body


def page_html(meta, body, standalone=True):
    content = (f'{header()}\n<main id="main">\n{fill(body)}\n</main>\n{footer()}\n'
               f'<script src="assets/js/main.js" defer></script>')
    if standalone:
        return (f'<!doctype html>\n<html lang="en-AU">\n<head>\n{head(meta)}\n</head>\n'
                f'<body data-page="{meta["page"]}">\n{content}\n</body>\n</html>\n')
    # Artifact preview: the host adds the document skeleton; tag the page via script.
    return (f'{head(meta, standalone=False)}\n'
            f'<script>document.documentElement.lang="en-AU";document.body.setAttribute("data-page","{meta["page"]}");</script>\n'
            f'{content}\n')


def main():
    preview = None
    if "--preview" in sys.argv:
        preview = Path(sys.argv[sys.argv.index("--preview") + 1])
        preview.mkdir(parents=True, exist_ok=True)
    pages = sorted(SRC.glob("*.html"))
    for p in pages:
        meta, body = parse(p)
        (ROOT / p.name).write_text(page_html(meta, body), encoding="utf-8")
        if preview and p.name == "index.html":
            (preview / "index.html").write_text(page_html(meta, body, standalone=False), encoding="utf-8")
    print(f"Built {len(pages)} pages")


if __name__ == "__main__":
    main()
