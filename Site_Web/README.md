# Dar Tanjia — Website Design

A single-document, bilingual (English / Arabic) website for a Marrakchi **tanjia marrakchia** restaurant, inspired by the dark editorial reference (`7e84da74d1b51a2ba752538698755a00.webp`).

Built with **HTML, CSS, and vanilla JavaScript only** — no npm packages, bundlers, frameworks, or build step.

## Preview

Everything lives in one HTML file, `index.html`, with shared assets in `assets/`.

Open `index.html` directly in any browser, or serve the folder with any static server:

```powershell
python -m http.server 8000
# then visit http://localhost:8000/index.html
```

Deploy by uploading the folder to any static host (Netlify, Vercel, Cloudflare Pages, cPanel, S3, etc.).

## Sections (in `index.html`)

Navigation switches between six views in the same document using URL hashes (`#home`, `#about`, `#menu`, `#gallery`, `#reservation`, `#contact`) — no reloads, and browser Back/Forward works.

| Hash | Section |
| --- | --- |
| `#home` | Home — hero, highlights, story, menu tabs, dining features, gallery, reviews, newsletter |
| `#about` | Heritage story, the four-step clay-urn ritual, chef quote |
| `#menu` | Full menu with 5 filterable categories and prices in MAD |
| `#gallery` | Filterable masonry gallery with keyboard-accessible lightbox |
| `#reservation` | Interactive booking form with date/time/guests/tanjia pre-order + confirmation reference |
| `#contact` | Contact details, interactive Google Maps embed + directions link, inquiry form |

## Design & performance notes

- **Palette:** charred near-black `#100e0d`, warm ivory `#f6f1e9`, saffron ember `#f2681c`, muted gold `#d8a96e` — echoing the reference's dark luxury and burnt-orange accent.
- **Typography:** self-hosted WOFF2 subsets of Cormorant Garamond, DM Sans, Amiri, and Tajawal. All styles, scripts, fonts, and photographs are self-hosted; the only external request is the lazy-loaded Google Maps embed on the Contact view (with a directions link as fallback).
- **Animations:** GPU-friendly `transform`/`opacity` only — staggered scroll reveals via `IntersectionObserver`, hero entrance + gentle parallax, animated counters, tab crossfades, marquee, image zooms. All animations are disabled automatically for `prefers-reduced-motion: reduce` and parallax is limited to fine pointers.
- **Bilingual & RTL:** the `EN / AR` toggle switches all copy, `<html lang dir>`, localized numerals, and layout direction (CSS logical properties). Choice is remembered in `localStorage`.
- **Accessibility:** skip link, semantic landmarks, ARIA tablists, keyboard-navigable lightbox, inline form validation with error messages, focus-visible outlines.
- **Payload:** ~1 MB of optimized WebP photography (lazy-loaded outside the hero), ~40 KB CSS, ~53 KB JS.

## Placeholders to replace before launch

- **Restaurant identity:** "Dar Tanjia", Chef Youssef El Fassi, reviews, and newsletter copy are sample content.
- **Contact details:** `14 Derb El Hammam, Mouassine, Medina, Marrakech`, `+212 5 24 00 00 00`, `hello@dartanjia.example`, and opening hours.
- **Photography:** eight WebP images in `assets/images/` are royalty-free Unsplash placeholders; replace with your own tanjia photography for a bespoke feel.
- **Forms:** reservation, contact, and newsletter forms validate and display a confirmation/reference entirely client-side. Wire them to your backend, email service (e.g. Formspree / Resend), or booking provider when ready.
- **Social links:** footer icons currently point to `#`.

All visible text lives in `assets/js/i18n.js` with matching English and Arabic keys; elements reference them via `data-i18n` attributes.

## Budget fit ($10,000)

This static architecture keeps build and hosting costs near zero while delivering a polished, responsive, bilingual site:

- Design & front-end development (6 views in one document, bilingual EN/AR, animations, forms, lightbox): primary scope
- Custom photography shoot (recommended upgrade over stock placeholders)
- Domain + static hosting / CDN: ~$100–200 / year
- Optional later additions: booking-engine integration, CMS for menu edits, WhatsApp concierge, analytics

There are no recurring software licenses or platform fees.
