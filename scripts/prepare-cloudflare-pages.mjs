import { access, rm } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, '..', 'dist');

for (const required of ['index.html', 'sitemap.xml', 'seo/generators/fantasy/index.html']) {
  await access(join(dist, required));
}

const githubPagesFallback = join(dist, '404.html');
await rm(githubPagesFallback, { force: true });

console.log('Cloudflare Pages output verified: SPA fallback enabled; GitHub Pages 404 handler excluded.');
