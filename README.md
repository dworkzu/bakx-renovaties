# Bakx Renovaties website

Built on the Colossal Studios starter (Astro, static site, Netlify Forms). Brand: logo concept A, colour option 01 (Bosgroen & zand), font Manrope (self-hosted).

## Pages
Home, Tuinaanleg (+ Terrassen en bestrating, Overkappingen en schuttingen, Gazon en kunstgras), Maatwerk in hout (/timmerwerk/), Renovatie, Projecten, Werkwijze, Over ons, Kennismaking/offerte (4-step form), Privacy, Algemene voorwaarden, Bedankt, 404.

Design: Fraunces serif headings + Manrope body, sharp buttons, full-screen photo hero.

## Homepage
Photo-led: one full-screen photo, Binnen/Buiten, way of working, request form. Styles in `src/styles/home.css`, images in `public/images/home/` (a real Bakx project, retouched; made by `scripts/home-photos.py`, see CREDITS.md there).
The earlier 3D scroll story with configurator was removed from the site. It is complete in commit `64dbf5d`; see it with `git checkout 64dbf5d`.

Logo tagline: `python3 scripts/logo-tagline.py "BINNEN · BUITEN · RENOVATIE"`

## Before go-live (TODO)
- [ ] **Homepage photos**: written permission from Bakx and the homeowner; ask what Bakx did in this project. Better originals would help (current ones are 1200x1600 phone photos)
- [ ] A real interior photo for the Binnen panel
- [ ] Form: server-side validation and Turnstile (now browser validation, honeypot and Netlify's spam filter)
- [ ] Real project photos: replace every `<Photo>` placeholder (`src/components/Photo.astro`). Real photos only, with owner permission
- [ ] Real projects on `/projecten/` (location, scope, duration)
- [ ] KvK, BTW, official name and address in `src/site.config.ts`
- [ ] Socials (Facebook/Instagram) and opening hours in `src/site.config.ts`
- [ ] Final privacy statement and terms (incl. guarantee conditions and bedenktijd) from client
- [ ] **Ask Dino about keurmerken/certificaten** (only show with proof)
- [ ] Delivery time policy (not on site yet)
- [ ] 301 redirects from old WordPress URLs in `netlify.toml`
- [ ] Netlify: Forms notification to info@bakxrenovaties.nl; Pro plan for production
- [ ] Domain switch without breaking info@ email (check MX records first)
- [ ] OG image 1200x630 with real photo (`public/images/og-default.jpg`)
- [ ] Google Search Console + sitemap, Google Business Profile link

## Develop
```bash
npm install
npm run dev
npm run build && npm run lhci
```
