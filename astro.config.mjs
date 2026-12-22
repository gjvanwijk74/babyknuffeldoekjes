import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync } from 'node:fs';

// Pagina's die nooit in de sitemap horen, plus tips die nog concept zijn.
const alleTips = readdirSync('./src/content/tips');
const conceptTips = alleTips
  .filter((f) => /^concept:\s*true/m.test(readFileSync(`./src/content/tips/${f}`, 'utf8')))
  .map((f) => `/tips/${f.replace(/\.md$/, '')}/`);
const buitenSitemap = ['/bedankt/', ...(conceptTips.length === alleTips.length ? ['/tips/'] : []), ...conceptTips];

export default defineConfig({
  site: 'https://babyknuffeldoekjes.nl',
  trailingSlash: 'always',
  integrations: [sitemap({ filter: (url) => !buitenSitemap.includes(new URL(url).pathname) })],
});
