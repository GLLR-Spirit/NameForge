# SEO and static pages

`npm run build` runs `scripts/generate-seo-pages.ts`, which writes into `dist/`:

- `seo/seo.css` (shared stylesheet);
- `seo/removed/index.html` (`noindex, follow` 404 page for retired locales);
- 80 bilingual family hubs: English at `/seo/categories/<family>/` and French at `/seo/fr/categories/<family>/` (40 families × 2 languages);
- 3,744 dedicated studio landing pages: English at `/seo/generators/<id>/` and 15 other official locales at `/seo/<lang>/generators/<id>/` (`zh-CN` canonical for Simplified Chinese; 234 studios × 16 languages);
- `sitemap.xml` (root `<sitemapindex>`) referencing **18 focused child sitemaps** covering **3,827 unique URLs**:
  - `sitemap-core.xml`: `/`, `/categories`, `/creative-studio/text-styles` (3 URLs)
  - `sitemap-families.xml`: 80 FR/EN family hubs with reciprocal `xhtml:link hreflang` (`fr`, `en`, `x-default`)
  - `sitemap-generators-<lang>.xml` (×16): 234 generator pages per language with reciprocal `xhtml:link hreflang` (16 official languages + `x-default`)

Every `<sitemap>` and `<url>` entry carries a valid W3C `<lastmod>` (`YYYY-MM-DD`). Obsolete `<priority>` and `<changefreq>` tags are omitted per Google Search Central guidance. Private local-only routes (`/my-names`) and retired locales are excluded from all sitemaps.

Each static page declares a localized `<title>` and `<meta name="description">`, `<html lang dir>` (`rtl` for `ar`), canonical URL, reciprocal `hreflang` alternates, Open Graph/Twitter cards, and JSON-LD structured data (`WebPage`/`SoftwareApplication` or `CollectionPage`).

`public/robots.txt` allows crawling, disallows `/seo/removed/`, and points to `https://nameforge-bhk.pages.dev/sitemap.xml`. `public/_redirects` returns `301` redirects from legacy `/generators` and `/all-name-generators` routes to `/categories`, and from `/seo/zh/*` to `/seo/zh-CN/*`, plus explicit `404` responses for retired locales.

After building, run `node scripts/siteMetadata.test.mjs` and `node scripts/generatedSeoPages.test.mjs` to validate the full sitemap index, all child sitemaps, `hreflang` reciprocity, redirect rules, and Cloudflare Pages' 20,000-file limit.
