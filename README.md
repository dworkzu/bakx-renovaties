# Bakx Renovaties website

Built on the Colossal Studios starter (Astro, static site with one Netlify Function). Brand: logo concept A, colour option 01 (Bosgroen & zand), font Manrope (self-hosted).

## Pages
- Renovatie: overview, Badkamer en toilet, Stucwerk en wanden, Schilderwerk, Binnentimmerwerk, Deuren en kozijnen, Onderhoud en reparaties
- Tuin: overview, Tuinaanleg, Terras en bestrating, Overkapping en veranda, Schutting en erfafscheiding, Gazon en kunstgras
- Projecten: overview and one page per project with more than one photo
- Over ons (with the werkwijze), Offerte aanvragen (4-step form), Privacy, Algemene voorwaarden, Bedankt, 404

All service pages come from `src/data/diensten.ts`: texts, title, description, questions, menu, footer and breadcrumbs. Add a service there and the page, links and sitemap follow. Redirects from the old WordPress addresses are in `netlify.toml`.

Every page opens with a photo: `src/data/koppen.ts` (stock photos carry a "Voorbeeldfoto" label, see `public/images/koppen/CREDITS.md`).

Structured data (`src/components/SEO.astro`): company, service, breadcrumbs and questions. Only facts that are also on the page. No separate pages per town with the same text: Google sees those as doorway pages.

Design: Fraunces serif headings + Manrope body, sharp buttons, full-screen hero.

## Homepage
Design of the demo PDF of 13 December 2026, chosen by Dino on 25 December, with the request form on the right of the opening screen. The opening photo is stock, not Bakx's work: keep the "Voorbeeldfoto" label (see `public/images/home/CREDITS.md`).
The earlier 3D scroll story is complete in commit `64dbf5d`.

## Projects and photos
Projects are in `src/data/projects.ts`, also before and after pairs. Make the photo files with `python3 scripts/photos.py project SLUG FOLDER` (removes GPS and other metadata). Real photos only.

## Preview images and photo data
`node scripts/social.mjs` makes one image per page for WhatsApp, Facebook and Instagram (see the script). Alt texts of stock photos start with "Voorbeeldfoto", and stock never goes in the structured data as Bakx's work.

## Request form
4 steps: work, questions about that work, budget and planning (optional text and photos), contact details. `src/lib/aanvraag.ts` holds the rules, used in the browser and on the server. `netlify/functions/aanvraag.mts` checks everything again (origin, fields, photo type and size, honeypot, Turnstile, 5 requests per minute per visitor) and emails the request with Resend. Nothing is stored on the site.
It only works after the variables from `.env.example` are set in Netlify. Without them the form says that sending is not possible. Test: `npm test`.

## Styles
Tailwind 4 (tokens in `src/styles/tailwind.css`) next to the earlier `global.css` and `home.css`.

Logo tagline: `python3 scripts/logo-tagline.py "BINNEN · BUITEN · RENOVATIE"`

## Before go-live (TODO)
- [ ] Per project: town, what Bakx did, written permission from the homeowner; before photos if they exist
- [ ] Portrait of Matthijs and the team
- [ ] Form: Cloudflare Turnstile keys, Resend account with verified domain (SPF, DKIM), variables in Netlify, then one real test request
- [ ] Processing agreements with Netlify, Resend and Cloudflare; retention period
- [ ] KvK, BTW, official name and address in `src/site.config.ts`
- [ ] Facebook page address (now a share link) and opening hours in `src/site.config.ts`
- [ ] Real photos of indoor work: badkamer, stucwerk, schilderwerk, binnentimmerwerk, deuren en kozijnen, onderhoud, renovatie (now stock)
- [ ] Confirm per service what Bakx does itself (see the includes in `src/data/diensten.ts`), also plumbing and electrical work in bathrooms
- [ ] Remove `noindex` from privacy and voorwaarden (page and `astro.config.mjs`) when the final texts are in
- [ ] Final privacy statement and terms (incl. guarantee conditions and bedenktijd) from client
- [ ] **Ask Dino about keurmerken/certificaten** (only show with proof)
- [ ] Delivery time policy (not on site yet)
- [ ] Test the redirects from the old WordPress addresses on Netlify
- [ ] Netlify Pro plan for production
- [ ] Domain switch without breaking info@ email (check MX records first)
- [ ] Google Search Console + sitemap, Google Business Profile link

## Develop
```bash
npm install
npm run dev
npm run build && npm run lhci
```
