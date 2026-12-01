// Public/offline UI is generated from the same editable catalog, not a second copy source.
import fs from 'node:fs/promises';
import sharp from 'sharp';
import './generate-copy.mjs';
const catalog = JSON.parse(await fs.readFile('src/content/locales/fa.json', 'utf8'));
const copy = {
  brand_name: catalog.catalog.brand.name,
  notification_title: catalog.catalog.public.notificationTitle,
  notification_description: catalog.catalog.public.notificationDescription,
  offline_pageTitle: catalog.catalog.public.offlinePageTitle,
  offline_heading: catalog.catalog.public.offlineHeading,
  offline_description: catalog.catalog.public.offlineDescription,
  offline_retry: catalog.catalog.public.offlineRetry,
};
const tokens = JSON.parse(await fs.readFile('design/tokens.json', 'utf8'));
// Build-time only: Next already supplies Sharp. All sizes share one editable vector.
const mark = await fs.readFile('public/brand/makan-mark.svg');
await Promise.all(
  [32, 192, 512].map((size) =>
    sharp(mark).resize(size, size).png().toFile(`public/icons/makan-${size}.png`),
  ),
);
await sharp(mark).resize(180, 180).png().toFile('public/icons/makan-apple-180.png');
await sharp(mark)
  .resize(320, 320)
  .extend({ top: 96, bottom: 96, left: 96, right: 96, background: tokens.light.primary })
  .png()
  .toFile('public/icons/makan-maskable-512.png');
await sharp(mark).resize(512, 512).webp({ quality: 95 }).toFile('public/brand/makan-logo-v2.webp');
const escape = (s) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
await fs.writeFile(
  'public/ui-copy.js',
  '/* Generated from src/content/locales/fa.json. */\nself.MAKAN_PUBLIC_COPY=Object.freeze(' +
    JSON.stringify({
      notificationTitle: copy.notification_title,
      notificationBody: copy.notification_description,
    }) +
    ');\n',
);
await fs.writeFile(
  'public/offline.html',
  `<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(copy.offline_pageTitle)}</title><style>@font-face{font-family:Vazirmatn;src:url(/fonts/makan-reference/Vazirmatn.woff2) format('woff2');font-weight:100 900;font-style:normal;font-display:swap}body{margin:0;min-height:100vh;display:grid;place-items:center;background:${tokens.light.bg};color:${tokens.light.text};font:16px/2 Vazirmatn,sans-serif}main{max-width:440px;text-align:center;padding:32px 24px}img{width:80px;height:80px;border-radius:22px}h1{font-size:24px}p{color:${tokens.light.muted}}a{display:block;background:${tokens.light['primary-button']};color:${tokens.light['on-primary']};padding:12px;border-radius:12px;text-decoration:none;margin-top:24px}@media(prefers-color-scheme:dark){body{background:${tokens.dark.bg};color:${tokens.dark.text}}p{color:${tokens.dark.muted}}a{background:${tokens.dark['primary-button']};color:${tokens.dark['on-primary']}}}</style><main><img src="/icons/makan-192.png" alt="${escape(copy.brand_name)}"><h1>${escape(copy.offline_heading)}</h1><p>${escape(copy.offline_description)}</p><a href="/personal">${escape(copy.offline_retry)}</a></main></html>\n`,
);
console.log('Generated offline and service-worker copy from the central catalog.');
