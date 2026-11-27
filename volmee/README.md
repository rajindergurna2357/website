# Volmee Roofing website

Static, multi-page site (no framework). Pages: Home, Company, Services, Blog (+3 articles), Reviews, Contact, Get a Free Quote, Privacy.

## Editing
- Page content lives in `src/pages/*.html`. Header, footer, icons, schema and business details live in `build.py`.
- Run `python3 build.py` to regenerate the finished `.html` files in this folder.
- Styles: `assets/css/styles.css` · Behaviour: `assets/js/main.js`

## Before going live: replace placeholders
- **Business details** in `BUSINESS` (build.py): phone, 24/7 line, email, address, ABN, VBA registration, roofing licence.
- **Stats and reviews**: years, roofs completed, 4.9 rating, 212 reviews, testimonials, team names, awards. These are *sample copy*. Publishing invented reviews or ratings breaches Australian Consumer Law, so swap in your real numbers and real Google reviews.
- **Photos**: every `.ph` block is a styled placeholder. Add a real photo with `style="--img:url(assets/img/your-photo.jpg)"`.
- **Forms**: `main.js` has two `TODO`s where submissions should be sent (Formspree, Netlify Forms, or your CRM webhook).
- **Map**: update the Google Maps query in `src/pages/contact.html`.
