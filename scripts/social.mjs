/**
 * Preview images for WhatsApp, Facebook and other apps: the photo and title at the top of each page, 1200 x 630.
 * Run after a build when a title or photo changes, then build again:  npm run build && node scripts/social.mjs && npm run build
 * Needs Playwright (npm i -g playwright). The homepage keeps public/images/og-default.jpg.
 */
import { globSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const root = new URL('../', import.meta.url).pathname, out = `${root}public/images/social/`;
const data = (file, type) => `data:${type};base64,${readFileSync(file).toString('base64')}`;
const font = data(`${root}public/fonts/fraunces-latin-300-normal.woff2`, 'font/woff2'), logo = data(`${root}public/brand/logo-dark.svg`, 'image/svg+xml');
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const file of globSync('**/index.html', { cwd: `${root}dist` })) {
  const html = readFileSync(`${root}dist/${file}`, 'utf8');
  const photo = html.match(/<div class="hero-photo[^]*?<img src="([^"]+)"/)?.[1];
  if (!photo || html.includes('content="noindex')) continue;
  const title = html.match(/<h1[^>]*>([^]*?)<\/h1>/)[1].replace(/<[^>]+>/g, '');
  const stock = html.includes('class="photo-label"');
  await page.setContent(`<style>@font-face{font-family:F;font-weight:300;src:url(${font})}
    body{margin:0;height:630px;color:#fff;font:300 68px/1.08 F;background:linear-gradient(0deg,rgba(9,18,14,.88),rgba(9,18,14,.5) 38%,rgba(9,18,14,.05) 70%,rgba(9,18,14,.5)),url(${data(`${root}public${photo}`, 'image/webp')}) center/cover}
    h1{font:inherit;position:absolute;left:64px;right:150px;bottom:56px;margin:0;letter-spacing:-.02em;text-wrap:balance}img{position:absolute;left:64px;top:44px;height:76px}
    p{position:absolute;right:28px;bottom:20px;margin:0;font:15px sans-serif;letter-spacing:.06em;opacity:.85}</style>
    <img src="${logo}"><h1>${title}</h1>${stock ? '<p>VOORBEELDFOTO</p>' : ''}`);
  await page.evaluate(() => document.fonts.ready);
  const name = file.replace(/\/index\.html$/, '').replaceAll('/', '-');
  await page.screenshot({ path: `${out}${name}.jpg`, type: 'jpeg', quality: 82 });
  console.log(name);
}
await browser.close();
