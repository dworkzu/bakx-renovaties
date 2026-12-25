# Bakx Renovaties website

Built on the Colossal Studios starter (Astro, static site with one Netlify Function). Brand: logo concept A, colour option 01 (Bosgroen & zand), font Manrope (self-hosted).

## Pages
Home, Tuinaanleg (+ Terrassen en bestrating, Overkappingen en schuttingen, Gazon en kunstgras), Maatwerk in hout (/timmerwerk/), Renovatie, Projecten, Werkwijze, Over ons, Kennismaking/offerte (4-step form), Privacy, Algemene voorwaarden, Bedankt, 404.

Design: Fraunces serif headings + Manrope body, sharp buttons, full-screen hero.

## Homepage
Design of the demo PDF of 13 December 2026, chosen by Dino on 25 December, with the request form on the right of the opening screen. The opening photo is stock, not Bakx's work: keep the "Voorbeeldfoto" label (see `public/images/home/CREDITS.md`).
The earlier 3D scroll story is complete in commit `64dbf5d`.

## Projects and photos
Projects are in `src/data/projects.ts`, also before and after pairs. Make the photo files with `python3 scripts/photos.py project SLUG FOLDER` (removes GPS and other metadata). Real photos only.

## Request form
4 steps: work, questions about that work, budget and planning (optional text and photos), contact details. `src/lib/aanvraag.ts` holds the rules, used in the browser and on the server. `netlify/functions/aanvraag.mts` checks everything again (origin, fields, photo type and size, honeypot, Turnstile, 5 requests per minute per visitor) and emails the request with Resend. Nothing is stored on the site.
It only works after the variables from `.env.example` are set in Netlify. Without them the form says that sending is not possible. Test: `npm test`.

## Styles
Tailwind 4 (tokens in `src/styles/tailwind.css`) next to the earlier `global.css` and `home.css`.

Logo tagline: `python3 scripts/logo-tagline.py "BINNEN · BUITEN · RENOVATIE"`

## Before go-live (TODO)
- [ ] Project photos: written permission from Bakx and the homeowner; town and what Bakx did
- [ ] Per project: town, what Bakx did, written permission from the homeowner; before photos if they exist
- [ ] Portrait of Matthijs and the team
- [ ] Form: Cloudflare Turnstile keys, Resend account with verified domain (SPF, DKIM), variables in Netlify, then one real test request
- [ ] Processing agreements with Netlify, Resend and Cloudflare; retention period
- [ ] KvK, BTW, official name and address in `src/site.config.ts`
- [ ] Socials (Facebook/Instagram) and opening hours in `src/site.config.ts`
- [ ] Final privacy statement and terms (incl. guarantee conditions and bedenktijd) from client
- [ ] **Ask Dino about keurmerken/certificaten** (only show with proof)
- [ ] Delivery time policy (not on site yet)
- [ ] 301 redirects from old WordPress URLs in `netlify.toml`
- [ ] Netlify Pro plan for production
- [ ] Domain switch without breaking info@ email (check MX records first)
- [ ] Google Search Console + sitemap, Google Business Profile link

## Develop
```bash
npm install
npm run dev
npm run build && npm run lhci
```
