# Bakx Renovaties website

Built on the Colossal Studios starter (Astro, static site, Netlify Forms). Brand: logo concept A, colour option 01 (Bosgroen & zand), font Manrope (self-hosted).

## Pages
Home, Tuinaanleg (+ Terrassen en bestrating, Overkappingen en schuttingen, Gazon en kunstgras), Maatwerk in hout (/timmerwerk/), Renovatie, Projecten, Werkwijze, Over ons, Kennismaking/offerte (4-step form), Privacy, Algemene voorwaarden, Bedankt, 404.

Design v2 (luxury): Fraunces serif headings + Manrope body, sharp buttons, full-screen hero ready for a large photo.

## Scroll story and configurator (homepage)
Scrolling turns an old house and garden into a new one, walks through the rooms, and ends in the configurator. All 3D is made in code, no external models or images.
- `src/configurator/options.ts`: chapters, categories, options, styles and when each part changes (edit texts here)
- `src/configurator/scene.ts`: house and garden, one version per option; `kit.ts` materials; `landscape.ts` sky, meadow, trees
- `src/configurator/viewer.ts`: camera per chapter (`rail`), light, before/after; `ui.ts`: scrolling and controls
- three.js loads on the visitor's first interaction; until then a poster shows (`public/images/configurator/`). Changed the old house, the sky or the first camera position? Render the posters again (landscape 1920x1080, portrait 900x1600)
- Choices go to the request form through sessionStorage, only after the visitor touched a control; nothing is sent until the form is submitted

Logo tagline: `python3 scripts/logo-tagline.py "BINNEN · BUITEN · RENOVATIE"`

## Before go-live (TODO)
- [ ] **Matthijs confirms which configurator parts Bakx does (itself or with partners)**: roof, solar panels, facade, windows, extension, kitchen, pool. Remove the rest from `options.ts`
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
