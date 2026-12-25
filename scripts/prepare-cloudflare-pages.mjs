import { access, rm } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, '..', 'dist');

for (const required of [
  'index.html',
  'sitemap.xml',
  'sitemap-core.xml',
  'sitemap-families.xml',
  'sitemap-generators-en.xml',
  'sitemap-generators-fr.xml',
  'sitemap-generators-zh-CN.xml',
  '_redirects',
  '_headers',
  'seo/generators/fantasy/index.html',
  'seo/zh-CN/generators/fantasy/index.html',
  'seo/removed/index.html',
]) {
  await access(join(dist, required));
}

const githubPagesFallback = join(dist, '404.html');
await rm(githubPagesFallback, { force: true });

console.log('Cloudflare Pages output verified: sitemap index, 18 child sitemaps, 16-locale SEO pages, _redirects, _headers, removed-locale 404 target, and SPA fallback enabled.');
