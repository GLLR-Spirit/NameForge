import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url);
const distPath = decodeURIComponent(dist.pathname);
const sitemapPath = join(distPath, 'sitemap.xml');
const sitemap = readFileSync(sitemapPath, 'utf8');
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);

assert.ok(sitemap.includes('<urlset'), 'generated sitemap should contain a urlset root');
assert.ok(sitemap.includes('</urlset>'), 'generated sitemap should close its urlset root');
assert.ok(urls.includes('https://nameforge-bhk.pages.dev/'), 'generated sitemap should include the homepage');
assert.equal(urls.length, 234 * 16 + 40 * 2 + 1, 'generated sitemap should include every generator in all 16 official languages, 80 FR/EN family hubs, plus homepage');
assert.equal(new Set(urls).size, urls.length, 'generated sitemap URLs should be unique');
assert.ok(urls.every((url) => !url.includes('#')), 'sitemap URLs must not contain fragments');

function countHtmlFiles(directory) {
  return readdirSync(directory).reduce((count, name) => {
    const path = join(directory, name);
    return count + (statSync(path).isDirectory()
      ? countHtmlFiles(path)
      : (name === 'index.html' ? 1 : 0));
  }, 0);
}

function countAllFiles(directory) {
  return readdirSync(directory).reduce((count, name) => {
    const path = join(directory, name);
    return count + (statSync(path).isDirectory() ? countAllFiles(path) : 1);
  }, 0);
}

const pagesRoot = join(distPath, 'seo');
const pageCount = countHtmlFiles(pagesRoot);
assert.equal(pageCount, 234 * 16 + 40 * 2 + 1, 'build should generate localized static HTML landing pages for all 234 × 16 combinations, 80 FR/EN family hubs, plus the removed-locale 404 page');
assert.equal(pageCount - 1, urls.length - 1, 'every indexable landing page (excluding removed-locale 404) should have one sitemap entry');
const totalDistFiles = countAllFiles(distPath);
assert.ok(totalDistFiles < 20000, `total static files in dist (${totalDistFiles}) must stay under Cloudflare Pages 20,000-file limit`);

const CANONICAL_ORIGIN = 'https://nameforge-bhk.pages.dev/';
const FORBIDDEN_ORIGIN = /https?:\/\/hhkskkkdjwbf\.github\.io|jjspa4830-hue\.github\.io|rayanellg\.github\.io\/nameforge/i;

assert.ok(!FORBIDDEN_ORIGIN.test(sitemap), 'generated sitemap must not contain any legacy or misspelled production origin');
assert.ok(urls.every((url) => url.startsWith(CANONICAL_ORIGIN)), 'every generated sitemap URL must use the official production origin');
assert.ok(urls.some((url) => url.includes('/seo/zh-CN/generators/fantasy/')), 'sitemap must publish canonical zh-CN URLs');
assert.ok(!urls.some((url) => url.includes('/seo/zh/generators/')), 'sitemap must not publish legacy /seo/zh/ URLs');
for (const removed of ['sv', 'vi', 'th', 'el', 'he', 'cs', 'ro', 'da', 'fi', 'uk', 'bn', 'nb', 'fa', 'ur', 'ps', 'sw', 'zu']) {
  assert.ok(!urls.some((url) => url.includes(`/seo/${removed}/`)), `removed locale ${removed} must not appear in sitemap`);
}

const redirects = readFileSync(join(distPath, '_redirects'), 'utf8');
assert.ok(redirects.includes('/seo/zh/* /seo/zh-CN/:splat 301'), '_redirects must 301-redirect legacy /seo/zh/* to /seo/zh-CN/*');
assert.ok(redirects.includes('/seo/sv/* /seo/removed/index.html 404'), '_redirects must return 404 for removed locales');

const removedPage = readFileSync(join(pagesRoot, 'removed', 'index.html'), 'utf8');
assert.ok(removedPage.includes('noindex'), 'removed-locale 404 page must declare noindex');

const distIndexHtml = readFileSync(join(distPath, 'index.html'), 'utf8');
assert.ok(distIndexHtml.includes(`<link rel="canonical" href="${CANONICAL_ORIGIN}" />`), 'built index.html must retain the canonical origin');
assert.ok(!FORBIDDEN_ORIGIN.test(distIndexHtml), 'built index.html must not contain any legacy or misspelled origin');

const distRobotsTxt = readFileSync(join(distPath, 'robots.txt'), 'utf8');
assert.ok(distRobotsTxt.includes(`Sitemap: ${CANONICAL_ORIGIN}sitemap.xml`), 'built robots.txt must point to the canonical sitemap');
assert.ok(!FORBIDDEN_ORIGIN.test(distRobotsTxt), 'built robots.txt must not contain any legacy or misspelled origin');

for (const id of ['fantasy', 'brand', 'sci-fi']) {
  const pagePath = join(pagesRoot, 'generators', id, 'index.html');
  const html = readFileSync(pagePath, 'utf8');
  const publishedLinks = [...html.matchAll(/\bhref=["']([^"']*)["']/gi)].map((match) => match[1]);
  assert.ok(publishedLinks.every((href) => !href.includes('#')), `${id} SEO page must not publish links containing URL fragments`);
  assert.ok(!FORBIDDEN_ORIGIN.test(html), `${id} page must not contain any legacy or misspelled production origin`);
  assert.equal((html.match(/hreflang="/g) || []).length, 17, `${id} page should declare 16 official languages plus x-default`);
  assert.ok(html.includes(`hreflang="zh-CN"`), `${id} page should declare hreflang="zh-CN"`);
  assert.match(html, /<title>.+NameForge<\/title>/, `${id} page should have a page-specific title`);
  assert.match(html, /<meta name="description" content="[^"]+"/, `${id} page should have a meta description`);
  assert.match(html, new RegExp(`<link rel="canonical" href="https://nameforge-bhk\\.pages\\.dev/seo/generators/${id}/">`), `${id} page should have a canonical URL`);
  assert.match(html, new RegExp(`<meta property="og:url" content="https://nameforge-bhk\\.pages\\.dev/seo/generators/${id}/">`), `${id} page should have an og:url matching the canonical origin`);
  assert.ok(html.includes(`/generator/${id}`), `${id} page should link to the matching interactive generator`);
  const structuredDataMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(structuredDataMatch, `${id} page should include structured data`);
  assert.doesNotThrow(() => JSON.parse(structuredDataMatch[1]), `${id} structured data should be valid JSON`);
  const jsonLd = JSON.parse(structuredDataMatch[1]);
  assert.ok(String(jsonLd.url).startsWith(CANONICAL_ORIGIN), `${id} JSON-LD url must start with canonical origin`);
}

for (const [lang, dir] of [
  ['fr', 'ltr'], ['es', 'ltr'], ['de', 'ltr'], ['pt', 'ltr'],
  ['ja', 'ltr'], ['zh-CN', 'ltr'], ['ko', 'ltr'], ['ar', 'rtl'],
  ['ru', 'ltr'], ['it', 'ltr'], ['hi', 'ltr'], ['tr', 'ltr'],
  ['pl', 'ltr'], ['nl', 'ltr'], ['id', 'ltr'],
]) {
  const html = readFileSync(join(pagesRoot, lang, 'generators', 'fantasy', 'index.html'), 'utf8');
  assert.ok(!FORBIDDEN_ORIGIN.test(html), `${lang} page must not contain any legacy or misspelled origin`);
  assert.ok(html.includes(`<html lang="${lang}" dir="${dir}">`), `${lang} page should declare its language and direction`);
  assert.ok(html.includes(`https://nameforge-bhk.pages.dev/seo/${lang}/generators/fantasy/`), `${lang} page should use its own canonical URL`);
}

for (const [lang, familyId, expectedUrl] of [
  ['en', 'dragons', 'https://nameforge-bhk.pages.dev/seo/categories/dragons/'],
  ['fr', 'mythology', 'https://nameforge-bhk.pages.dev/seo/fr/categories/mythology/'],
  ['en', 'business-brands', 'https://nameforge-bhk.pages.dev/seo/categories/business-brands/'],
  ['en', 'world-cultures', 'https://nameforge-bhk.pages.dev/seo/categories/world-cultures/'],
  ['fr', 'sports-competitions', 'https://nameforge-bhk.pages.dev/seo/fr/categories/sports-competitions/'],
]) {
  const hubPath = lang === 'en'
    ? join(pagesRoot, 'categories', familyId, 'index.html')
    : join(pagesRoot, 'fr', 'categories', familyId, 'index.html');
  const html = readFileSync(hubPath, 'utf8');
  assert.ok(html.includes(`<html lang="${lang}" dir="ltr">`), `${lang}/${familyId} hub should declare language`);
  assert.ok(html.includes(`<link rel="canonical" href="${expectedUrl}">`), `${lang}/${familyId} hub should declare canonical URL`);
  assert.equal((html.match(/hreflang="/g) || []).length, 3, `${lang}/${familyId} hub should declare fr, en, and x-default`);
  assert.ok(html.includes('"@type":"CollectionPage"'), `${lang}/${familyId} hub should emit CollectionPage JSON-LD`);
  const hubLinks = [...html.matchAll(/\bhref=["']([^"']*)["']/gi)].map((match) => match[1]);
  assert.ok(hubLinks.every((href) => !href.includes('#')), `${lang}/${familyId} hub must not contain fragment links`);
}

console.log(`Generated SEO checks passed: ${pageCount - 1} indexable landing pages + 1 removed-locale 404 page, ${urls.length} sitemap URLs, ${totalDistFiles} total dist files (< 20,000).`);
