import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url);
const distPath = decodeURIComponent(dist.pathname);
const CANONICAL_ORIGIN = 'https://nameforge-bhk.pages.dev/';
const FORBIDDEN_ORIGIN = /https?:\/\/hhkskkkdjwbf\.github\.io|jjspa4830-hue\.github\.io|rayanellg\.github\.io\/nameforge/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const OFFICIAL_LANGS = ['en', 'fr', 'es', 'de', 'pt', 'ja', 'zh-CN', 'ko', 'ar', 'ru', 'it', 'hi', 'tr', 'pl', 'nl', 'id'];

const sitemapIndexPath = join(distPath, 'sitemap.xml');
const sitemapIndex = readFileSync(sitemapIndexPath, 'utf8');
assert.ok(sitemapIndex.includes('<sitemapindex'), 'root sitemap.xml should be a sitemapindex');
assert.ok(sitemapIndex.includes('</sitemapindex>'), 'root sitemap.xml should close its sitemapindex root');
assert.ok(!FORBIDDEN_ORIGIN.test(sitemapIndex), 'sitemap index must not contain legacy or misspelled origins');

const childSitemapUrls = [...sitemapIndex.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
const indexLastmods = [...sitemapIndex.matchAll(/<lastmod>(.*?)<\/lastmod>/g)].map((match) => match[1]);
assert.equal(childSitemapUrls.length, 2 + OFFICIAL_LANGS.length, 'sitemap index should reference core, families, and 16 language generator sitemaps');
assert.equal(indexLastmods.length, childSitemapUrls.length, 'every sitemap index entry must declare lastmod');
assert.ok(indexLastmods.every((d) => DATE_RE.test(d)), 'sitemap index lastmod entries must use YYYY-MM-DD');
assert.ok(childSitemapUrls.every((url) => url.startsWith(CANONICAL_ORIGIN)), 'every child sitemap URL must use canonical origin');

const urls = [];
for (const childUrl of childSitemapUrls) {
  const filename = childUrl.slice(CANONICAL_ORIGIN.length);
  const xml = readFileSync(join(distPath, filename), 'utf8');
  assert.ok(xml.includes('<urlset'), `${filename} should contain a urlset root`);
  assert.ok(xml.includes('</urlset>'), `${filename} should close its urlset root`);
  assert.ok(!xml.includes('<priority>') && !xml.includes('<changefreq>'), `${filename} should omit obsolete priority/changefreq tags`);
  assert.ok(!FORBIDDEN_ORIGIN.test(xml), `${filename} must not contain legacy or misspelled origins`);

  const childLocs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  const childLastmods = [...xml.matchAll(/<lastmod>(.*?)<\/lastmod>/g)].map((m) => m[1]);
  assert.equal(childLastmods.length, childLocs.length, `${filename} must provide lastmod for every URL`);
  assert.ok(childLastmods.every((d) => DATE_RE.test(d)), `${filename} lastmod values must use YYYY-MM-DD`);
  assert.equal(new Set(childLocs).size, childLocs.length, `${filename} URLs must be unique`);

  if (filename === 'sitemap-core.xml') {
    assert.deepEqual(childLocs, [
      `${CANONICAL_ORIGIN}`,
      `${CANONICAL_ORIGIN}categories`,
      `${CANONICAL_ORIGIN}creative-studio/text-styles`,
    ], 'sitemap-core.xml should cover /, /categories, and /creative-studio/text-styles');
  } else if (filename === 'sitemap-families.xml') {
    assert.ok(xml.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'), 'sitemap-families.xml must declare xhtml namespace');
    assert.equal(childLocs.length, 40 * 2, 'sitemap-families.xml should include 80 FR/EN family hubs');
    const alternatesCount = (xml.match(/<xhtml:link rel="alternate"/g) || []).length;
    assert.equal(alternatesCount, childLocs.length * 3, 'every family hub entry should include fr, en, and x-default alternates');
  } else {
    assert.ok(xml.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'), `${filename} must declare xhtml namespace`);
    assert.equal(childLocs.length, 234, `${filename} should include all 234 dedicated studio pages`);
    const alternatesCount = (xml.match(/<xhtml:link rel="alternate"/g) || []).length;
    assert.equal(alternatesCount, childLocs.length * 17, `${filename} should include 16 official languages + x-default alternates per URL`);
  }

  urls.push(...childLocs);
}

assert.equal(urls.length, 3 + 40 * 2 + 234 * 16, 'all sitemaps combined should cover 3 core pages, 80 FR/EN family hubs, and 234 × 16 generator pages');
assert.equal(new Set(urls).size, urls.length, 'all sitemap URLs across the index must be globally unique');
assert.ok(urls.every((url) => !url.includes('#')), 'sitemap URLs must not contain fragments');
assert.ok(urls.every((url) => url.startsWith(CANONICAL_ORIGIN)), 'every sitemap URL must use the official production origin');
assert.ok(!urls.some((url) => url.includes('/generators?') || url.endsWith('/generators')), 'sitemap must not publish retired /generators route');
assert.ok(!urls.some((url) => url.includes('/my-names')), 'private local workspace /my-names must not appear in sitemap');
assert.ok(!urls.some((url) => url.includes('/seo/removed/')), 'removed-locale 404 page must not appear in sitemap');
assert.ok(urls.some((url) => url.includes('/seo/zh-CN/generators/fantasy/')), 'sitemap must publish canonical zh-CN URLs');
assert.ok(!urls.some((url) => url.includes('/seo/zh/generators/')), 'sitemap must not publish legacy /seo/zh/ URLs');
for (const removed of ['sv', 'vi', 'th', 'el', 'he', 'cs', 'ro', 'da', 'fi', 'uk', 'bn', 'nb', 'fa', 'ur', 'ps', 'sw', 'zu']) {
  assert.ok(!urls.some((url) => url.includes(`/seo/${removed}/`)), `removed locale ${removed} must not appear in sitemap`);
}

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
assert.equal(pageCount - 1, urls.length - 3, 'every indexable static landing page should have one sitemap entry');
const totalDistFiles = countAllFiles(distPath);
assert.ok(totalDistFiles < 20000, `total static files in dist (${totalDistFiles}) must stay under Cloudflare Pages 20,000-file limit`);

const redirects = readFileSync(join(distPath, '_redirects'), 'utf8');
assert.ok(redirects.includes('/generators /categories 301'), '_redirects must 301-redirect legacy /generators to /categories');
assert.ok(redirects.includes('/all-name-generators /categories 301'), '_redirects must 301-redirect legacy /all-name-generators to /categories');
assert.ok(redirects.includes('/seo/zh/* /seo/zh-CN/:splat 301'), '_redirects must 301-redirect legacy /seo/zh/* to /seo/zh-CN/*');
assert.ok(redirects.includes('/seo/sv/* /seo/removed/index.html 404'), '_redirects must return 404 for removed locales');

const removedPage = readFileSync(join(pagesRoot, 'removed', 'index.html'), 'utf8');
assert.ok(removedPage.includes('noindex'), 'removed-locale 404 page must declare noindex');

const distIndexHtml = readFileSync(join(distPath, 'index.html'), 'utf8');
assert.ok(distIndexHtml.includes(`<link rel="canonical" href="${CANONICAL_ORIGIN}" />`), 'built index.html must retain the canonical origin');
assert.ok(!FORBIDDEN_ORIGIN.test(distIndexHtml), 'built index.html must not contain any legacy or misspelled origin');

const distRobotsTxt = readFileSync(join(distPath, 'robots.txt'), 'utf8');
assert.ok(distRobotsTxt.includes(`Sitemap: ${CANONICAL_ORIGIN}sitemap.xml`), 'built robots.txt must point to the canonical sitemap');
assert.ok(distRobotsTxt.includes('Disallow: /seo/removed/'), 'built robots.txt must disallow retired-locale 404 path');
assert.ok(!FORBIDDEN_ORIGIN.test(distRobotsTxt), 'built robots.txt must not contain any legacy or misspelled origin');

for (const id of ['fantasy', 'brand', 'sci-fi']) {
  const pagePath = join(pagesRoot, 'generators', id, 'index.html');
  const html = readFileSync(pagePath, 'utf8');
  const publishedLinks = [...html.matchAll(/\bhref=["']([^"']*)["']/gi)].map((match) => match[1]);
  assert.ok(publishedLinks.every((href) => !href.includes('#')), `${id} SEO page must not publish links containing URL fragments`);
  assert.ok(publishedLinks.every((href) => !href.endsWith('/generators')), `${id} SEO page must link to /categories instead of retired /generators`);
  assert.ok(!FORBIDDEN_ORIGIN.test(html), `${id} page must not contain any legacy or misspelled production origin`);
  assert.equal((html.match(/hreflang="/g) || []).length, 17, `${id} page should declare 16 official languages plus x-default`);
  assert.ok(html.includes(`hreflang="zh-CN"`), `${id} page should declare hreflang="zh-CN"`);
  assert.match(html, /<title>.+NameForge<\/title>/, `${id} page should have a page-specific title`);
  assert.match(html, /<meta name="description" content="[^"]+"/, `${id} page should have a meta description`);
  assert.match(html, new RegExp(`<link rel="canonical" href="https://nameforge-bhk\\.pages\\.dev/seo/generators/${id}/">`), `${id} page should have a canonical URL`);
  assert.match(html, new RegExp(`<meta property="og:url" content="https://nameforge-bhk\\.pages\\.dev/seo/generators/${id}/">`), `${id} page should have an og:url matching the canonical origin`);
  assert.ok(html.includes(`/generator/${id}`), `${id} page should link to the matching interactive generator`);
  assert.ok(html.includes('property="og:image:alt"'), `${id} page should declare og:image:alt`);
  assert.ok(html.includes('name="twitter:image:alt"'), `${id} page should declare twitter:image:alt`);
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

console.log(`Generated SEO checks passed: ${childSitemapUrls.length} child sitemaps, ${pageCount - 1} indexable landing pages + 1 removed-locale 404 page, ${urls.length} unique URLs, ${totalDistFiles} total dist files (< 20,000).`);
