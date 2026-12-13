# Bakx Renovaties website

Built on the Colossal Studios starter (Astro, static site, Netlify Forms). Brand: logo concept A, colour option 01 (Bosgroen & zand), font Manrope (self-hosted).

## Pages
Home, Tuinaanleg (+ Terrassen en bestrating, Overkappingen en schuttingen, Gazon en kunstgras), Maatwerk in hout (/timmerwerk/), Overige diensten, Projecten, Werkwijze, Over ons, Kennismaking/offerte (4-step form), Privacy, Algemene voorwaarden, Bedankt, 404.

Design v2 (luxury): Fraunces serif headings + Manrope body, sharp buttons, full-screen hero ready for a large photo.

## Before go-live (TODO)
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
