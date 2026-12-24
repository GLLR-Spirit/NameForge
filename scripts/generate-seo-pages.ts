import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALL_GENERATORS_LIST, GENERATORS_METADATA } from '../src/data/generators';
import { CATALOG_FAMILIES } from '../src/data/catalog/families/familiesData';
import { CATALOG_MANIFEST } from '../src/data/catalog/catalogManifest';
import { EXISTING_GENERATORS_MAP } from '../src/data/catalog/existingGeneratorsMap';
import { CatalogFamily } from '../src/data/catalog/catalogTypes';
import { GeneratorId } from '../src/types';
import { TRANSLATIONS } from '../src/i18n';
import { getLocalizedGeneratorTitle } from '../src/i18n/generatorTitles';
import { getOpenGraphLocale, getSeoDescription, getSeoImageAlt } from '../src/i18n/seoMetadata';
import { OFFICIAL_LANGUAGE_CODES } from '../src/i18n/localeRegistry';
import type { LanguageCode } from '../src/types';

const ROOT = dirname(fileURLToPath(import.meta.url));
const DIST = join(ROOT, '..', 'dist');
const SITE_URL = 'https://nameforge-bhk.pages.dev';
const APP_URL = `${SITE_URL}/`;
const LASTMOD = new Date().toISOString().slice(0, 10);

/** The 16 official priority interface languages. English keeps the historical /seo/generators/<id>/ URLs; Chinese uses canonical /seo/zh-CN/. */
const LANGUAGES: readonly LanguageCode[] = OFFICIAL_LANGUAGE_CODES;
type Lang = LanguageCode;
const RTL_LANGUAGES = new Set<string>(['ar']);

const SEO_CSS = `:root {
  color-scheme: light dark;
  --bg: #f5efe5;
  --surface: #fbf8f3;
  --surface-muted: #e9ddc9;
  --ink: #241711;
  --muted: #523e31;
  --subtle: #665041;
  --border: #d5c5ad;
  --primary: #241711;
  --primary-ink: #f5efe5;
  --accent: #7f4921;
  --font-display: "Fraunces", Georgia, Cambria, "Times New Roman", serif;
  --font-sans: "Plus Jakarta Sans", system-ui, -apple-system, "Segoe UI", sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #19110d;
    --surface: #241711;
    --surface-muted: #1e140f;
    --ink: #f5efe5;
    --muted: #cbb99d;
    --subtle: #a69278;
    --border: rgba(233, 221, 201, 0.16);
    --primary: #c99364;
    --primary-ink: #1b100b;
    --accent: #e0b284;
  }
}
* { box-sizing: border-box; }
body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px; font-family: var(--font-sans); background: var(--bg); color: var(--ink); line-height: 1.65; }
main { width: min(100%, 840px); padding: clamp(24px, 5vw, 48px); border: 1px solid var(--border); background: var(--surface); }
.brand { font-family: var(--font-mono); color: var(--accent); font-weight: 700; letter-spacing: .14em; text-transform: uppercase; font-size: .72rem; }
.category { font-family: var(--font-mono); color: var(--subtle); font-size: .78rem; margin-top: 6px; text-transform: uppercase; letter-spacing: .08em; }
h1 { font-family: var(--font-display); font-size: clamp(1.9rem, 4.5vw, 3.1rem); line-height: 1.1; margin: 14px 0 16px; letter-spacing: -0.02em; }
h2 { font-family: var(--font-mono); font-size: .74rem; text-transform: uppercase; letter-spacing: .12em; color: var(--subtle); margin: 28px 0 12px; padding-bottom: 8px; border-bottom: 1px solid var(--border); }
p { color: var(--muted); line-height: 1.7; margin: 0 0 12px; }
.scope { border-inline-start: 2px solid var(--accent); padding-inline-start: 14px; font-size: .92rem; color: var(--muted); margin: 16px 0 20px; }
.stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 1px; background: var(--border); border: 1px solid var(--border); margin: 20px 0; }
.stat { background: var(--surface-muted); padding: 12px 14px; }
.stat strong { display: block; font-family: var(--font-display); font-size: 1.4rem; color: var(--ink); }
.stat span { font-family: var(--font-mono); font-size: .7rem; text-transform: uppercase; letter-spacing: .08em; color: var(--subtle); }
ul.grid { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 8px; }
ul.grid li { border: 1px solid var(--border); background: var(--surface-muted); padding: 10px 12px; font-size: .88rem; }
ul.grid li a { color: var(--ink); text-decoration: none; font-weight: 600; display: block; }
ul.grid li a:hover { color: var(--accent); }
ul.grid li small { display: block; color: var(--muted); font-size: .78rem; margin-top: 3px; font-weight: 400; }
.actions { margin-top: 24px; display: flex; flex-wrap: wrap; align-items: center; gap: 14px; }
a.button { display: inline-block; padding: 12px 18px; background: var(--primary); color: var(--primary-ink); text-decoration: none; font-weight: 700; font-size: .9rem; }
a.button:hover { opacity: .92; }
a.secondary { display: inline-block; color: var(--primary); text-decoration: underline; font-weight: 600; font-size: .88rem; }
footer { margin-top: 32px; padding-top: 18px; border-top: 1px solid var(--border); font-family: var(--font-mono); color: var(--subtle); font-size: .74rem; }
a:focus-visible { outline: 2px solid var(--primary); outline-offset: 3px; }
`;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(value: string): string {
  return escapeHtml(value);
}

function pageUrlFor(lang: Lang, id: string): string {
  const encoded = encodeURIComponent(id);
  return lang === 'en'
    ? `${SITE_URL}/seo/generators/${encoded}/`
    : `${SITE_URL}/seo/${lang}/generators/${encoded}/`;
}

function outputPathFor(lang: Lang, id: string): string {
  const encoded = encodeURIComponent(id);
  return lang === 'en'
    ? join(DIST, 'seo', 'generators', encoded, 'index.html')
    : join(DIST, 'seo', lang, 'generators', encoded, 'index.html');
}

function getLabel(lang: Lang, path: string, fallback: string): string {
  const parts = path.split('.');
  let node: any = (TRANSLATIONS as any)[lang] || (TRANSLATIONS as any).en;
  for (const part of parts) node = node?.[part];
  return typeof node === 'string' && node.trim() ? node : fallback;
}

function alternateLinks(id: string): string {
  const links = LANGUAGES.map(
    (lang) => `  <link rel="alternate" hreflang="${lang}" href="${escapeHtml(pageUrlFor(lang, id))}">`
  );
  links.push(`  <link rel="alternate" hreflang="x-default" href="${escapeHtml(pageUrlFor('en', id))}">`);
  return links.join('\n');
}

function renderSitemapAlternates(pairs: ReadonlyArray<{ hreflang: string; href: string }>): string {
  return pairs
    .map(
      (pair) =>
        `    <xhtml:link rel="alternate" hreflang="${escapeXml(pair.hreflang)}" href="${escapeXml(pair.href)}" />`
    )
    .join('\n');
}

function wrapUrlset(entries: string[], withXhtml = false): string {
  const xhtmlNs = withXhtml ? ' xmlns:xhtml="http://www.w3.org/1999/xhtml"' : '';
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${xhtmlNs}>
${entries.join('\n')}
</urlset>
`;
}

function wrapSitemapIndex(files: string[]): string {
  const entries = files.map(
    (file) => `  <sitemap>
    <loc>${escapeXml(`${APP_URL}${file}`)}</loc>
    <lastmod>${LASTMOD}</lastmod>
  </sitemap>`
  );
  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</sitemapindex>
`;
}

function renderPage(generator: (typeof ALL_GENERATORS_LIST)[number], lang: Lang): string {
  const id = encodeURIComponent(generator.id);
  const title = getLocalizedGeneratorTitle(generator.id, lang, generator.title);
  const pageTitle = `${title} | NameForge`;
  const description = getSeoDescription('generator-detail', lang, title);
  const pageUrl = pageUrlFor(lang, generator.id);
  const appUrl = `${APP_URL}generator/${id}`;
  const categoryLabels: Record<string, string> = {
    fantasy: getLabel(lang, 'footer.exploreTitle', 'Fantasy & lore'),
    business: getLabel(lang, 'footer.businessTitle', 'Business & projects'),
    creative: getLabel(lang, 'footer.creativeTitle', 'Creative & media'),
    innovation: getLabel(lang, 'footer.toolsTitle', 'Tools & workspace'),
  };
  const category = categoryLabels[generator.category] || categoryLabels.creative;
  const openLabel = getLabel(lang, 'categories.openGenerator', 'Open generator');
  const browseLabel = getLabel(lang, 'nav.categories', 'Catalog');
  const tagline = getLabel(lang, 'tagline', 'Professional identity & name forge for all worlds');
  const dir = RTL_LANGUAGES.has(lang) ? 'rtl' : 'ltr';
  const cssHref = lang === 'en' ? '../../seo.css' : '../../../seo.css';

  const structuredData = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: pageTitle,
    description,
    url: pageUrl,
    inLanguage: lang,
    isPartOf: { '@type': 'WebSite', name: 'NameForge', url: APP_URL },
    mainEntity: {
      '@type': 'SoftwareApplication',
      name: title,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any',
      isAccessibleForFree: true,
      url: appUrl,
    },
  }).replace(/</g, '\\u003c');

  const imageAlt = getSeoImageAlt(lang);
  return `<!doctype html>
<html lang="${lang}" dir="${dir}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(pageTitle)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="robots" content="index, follow">
  <meta name="theme-color" content="#f7f5f0">
  <link rel="canonical" href="${escapeHtml(pageUrl)}">
${alternateLinks(generator.id)}
  <link rel="stylesheet" href="${cssHref}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="NameForge">
  <meta property="og:url" content="${escapeHtml(pageUrl)}">
  <meta property="og:title" content="${escapeHtml(pageTitle)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:locale" content="${escapeHtml(getOpenGraphLocale(lang))}">
  <meta property="og:image" content="${APP_URL}images/og-image.jpg">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${escapeHtml(`${title} — ${imageAlt}`)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(pageTitle)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${APP_URL}images/og-image.jpg">
  <meta name="twitter:image:alt" content="${escapeHtml(`${title} — ${imageAlt}`)}">
  <script type="application/ld+json">${structuredData}</script>
</head>
<body>
  <main>
    <div class="brand">NameForge</div>
    <div class="category">${escapeHtml(category)}</div>
    <h1>${escapeHtml(title)}</h1>
    <p>${escapeHtml(description)}</p>
    <p>${escapeHtml(tagline)}</p>
    <div class="actions">
      <a class="button" href="${escapeHtml(appUrl)}">${escapeHtml(openLabel)}</a>
      <a class="secondary" href="${escapeHtml(`${APP_URL}categories`)}">${escapeHtml(browseLabel)}</a>
    </div>
    <footer>NameForge · ${escapeHtml(getLabel(lang, 'footer.rights', 'All rights reserved.'))}</footer>
  </main>
</body>
</html>
`;
}

function familyHubUrlFor(lang: 'fr' | 'en', familyId: string): string {
  const encoded = encodeURIComponent(familyId);
  return lang === 'en'
    ? `${SITE_URL}/seo/categories/${encoded}/`
    : `${SITE_URL}/seo/fr/categories/${encoded}/`;
}

function familyHubPathFor(lang: 'fr' | 'en', familyId: string): string {
  const encoded = encodeURIComponent(familyId);
  return lang === 'en'
    ? join(DIST, 'seo', 'categories', encoded, 'index.html')
    : join(DIST, 'seo', 'fr', 'categories', encoded, 'index.html');
}

function renderFamilyHubPage(family: CatalogFamily, lang: 'fr' | 'en'): string {
  const isFr = lang === 'fr';
  const manifestEntry = CATALOG_MANIFEST.families.find((entry) => entry.familyId === family.id);
  const total = manifestEntry?.total ?? family.targetCount;
  const existing = manifestEntry?.existing ?? 0;
  const toImprove = manifestEntry?.toImprove ?? 0;
  const studioCount = existing + toImprove;

  const liveGeneratorIds = (Object.entries(EXISTING_GENERATORS_MAP) as Array<[GeneratorId, { family: string }]>)
    .filter(([, meta]) => meta.family === family.id)
    .map(([id]) => id)
    .filter((id) => Boolean(GENERATORS_METADATA[id]));

  const name = isFr ? family.name : family.name_en;
  const description = isFr ? family.description : family.description_en;
  const scopeRule = isFr ? family.scopeRule : family.scopeRule_en;
  const pageTitle = isFr ? `${name} — Catégories | NameForge` : `${name} — Categories | NameForge`;
  const pageUrl = familyHubUrlFor(lang, family.id);
  const appUrl = `${APP_URL}categories/${encodeURIComponent(family.id)}`;
  const cssHref = lang === 'en' ? '../../seo.css' : '../../../seo.css';

  const structuredData = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: pageTitle,
    description,
    url: pageUrl,
    inLanguage: lang,
    isPartOf: { '@type': 'WebSite', name: 'NameForge', url: APP_URL },
    about: { '@type': 'Thing', name },
  }).replace(/</g, '\\u003c');

  const subfamiliesHtml = family.subfamilies
    .map((sf) => {
      const sfName = isFr ? sf.name : sf.name_en;
      const sfDesc = isFr ? sf.description : sf.description_en;
      const sfCount = manifestEntry?.subfamilyCounts[sf.id] ?? 0;
      return `      <li><strong>${escapeHtml(sfName)}</strong> (${sfCount})<small>${escapeHtml(sfDesc)}</small></li>`;
    })
    .join('\n');

  const liveGensHtml =
    liveGeneratorIds.length > 0
      ? liveGeneratorIds
          .map((id) => {
            const gen = GENERATORS_METADATA[id];
            const genTitle = getLocalizedGeneratorTitle(id, lang, gen.title);
            return `      <li><a href="${escapeHtml(`${APP_URL}generator/${encodeURIComponent(id)}`)}">${escapeHtml(gen.icon)} ${escapeHtml(genTitle)}</a></li>`;
          })
          .join('\n')
      : `      <li>${escapeHtml(
          isFr
            ? 'Générateur natif instantané actif dans les 16 langues officielles — explorez aussi les 234 studios complets dédiés.'
            : 'Live native instant generator across all 16 official languages — also explore all 234 dedicated full studios.'
        )}</li>`;

  const imageAlt = getSeoImageAlt(lang);
  return `<!doctype html>
<html lang="${lang}" dir="ltr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(pageTitle)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="robots" content="index, follow">
  <meta name="theme-color" content="#f7f5f0">
  <link rel="canonical" href="${escapeHtml(pageUrl)}">
  <link rel="alternate" hreflang="fr" href="${escapeHtml(familyHubUrlFor('fr', family.id))}">
  <link rel="alternate" hreflang="en" href="${escapeHtml(familyHubUrlFor('en', family.id))}">
  <link rel="alternate" hreflang="x-default" href="${escapeHtml(familyHubUrlFor('en', family.id))}">
  <link rel="stylesheet" href="${cssHref}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="NameForge">
  <meta property="og:url" content="${escapeHtml(pageUrl)}">
  <meta property="og:title" content="${escapeHtml(pageTitle)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:locale" content="${escapeHtml(getOpenGraphLocale(lang))}">
  <meta property="og:image" content="${APP_URL}images/og-image.jpg">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${escapeHtml(`${name} — ${imageAlt}`)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(pageTitle)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${APP_URL}images/og-image.jpg">
  <meta name="twitter:image:alt" content="${escapeHtml(`${name} — ${imageAlt}`)}">
  <script type="application/ld+json">${structuredData}</script>
</head>
<body>
  <main>
    <div class="brand">NameForge · ${isFr ? `Taxonomie des ${CATALOG_MANIFEST.totalCategories.toLocaleString('fr-FR')} catégories` : `${CATALOG_MANIFEST.totalCategories.toLocaleString('en-US')}-Category Taxonomy`}</div>
    <div class="category">${isFr ? `Famille #${String(family.order).padStart(2, '0')} sur ${CATALOG_FAMILIES.length}` : `Family #${String(family.order).padStart(2, '0')} of ${CATALOG_FAMILIES.length}`}</div>
    <h1>${escapeHtml(family.icon)} ${escapeHtml(name)}</h1>
    <p>${escapeHtml(description)}</p>
    <div class="scope"><strong>${isFr ? 'Périmètre :' : 'Scope:'}</strong> ${escapeHtml(scopeRule)}</div>
    <div class="stats">
      <div class="stat"><strong>${total}</strong><span>${isFr ? 'Générateurs' : 'Generators'}</span></div>
      <div class="stat"><strong>${family.subfamilies.length}</strong><span>${isFr ? 'Sous-familles' : 'Subfamilies'}</span></div>
      <div class="stat"><strong>${studioCount}</strong><span>${isFr ? 'Studios dédiés' : 'Full studios'}</span></div>
      <div class="stat"><strong>${LANGUAGES.length}</strong><span>${isFr ? 'Langues' : 'Languages'}</span></div>
    </div>
    <h2>${isFr ? `Sous-familles (${family.subfamilies.length})` : `Subfamilies (${family.subfamilies.length})`}</h2>
    <ul class="grid">
${subfamiliesHtml}
    </ul>
    <h2>${isFr ? `Studios complets liés (${liveGeneratorIds.length})` : `Linked full studios (${liveGeneratorIds.length})`}</h2>
    <ul class="grid">
${liveGensHtml}
    </ul>
    <div class="actions">
      <a class="button" href="${escapeHtml(appUrl)}">${isFr ? 'Explorer la famille' : 'Explore family'}</a>
      <a class="secondary" href="${escapeHtml(`${APP_URL}categories`)}">${isFr ? `Catalogue complet (${CATALOG_MANIFEST.totalCategories.toLocaleString('fr-FR')})` : `Full catalog (${CATALOG_MANIFEST.totalCategories.toLocaleString('en-US')})`}</a>
    </div>
    <footer>NameForge · ${isFr ? '3 500 générateurs organisés en 40 familles et 16 langues officielles.' : '3,500 generators organized across 40 families and 16 official languages.'}</footer>
  </main>
</body>
</html>
`;
}

function renderRemovedLocalePage(): string {
  return `<!doctype html>
<html lang="en" dir="ltr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Language no longer available | NameForge</title>
  <meta name="robots" content="noindex, follow">
  <meta name="theme-color" content="#f5efe5">
  <link rel="stylesheet" href="../seo.css">
</head>
<body>
  <main>
    <div class="brand">NameForge</div>
    <div class="category">404 · Locale retired</div>
    <h1>This language edition has been retired</h1>
    <p>NameForge now focuses exclusively on 16 priority languages to deliver higher translation, linguistic, and naming quality.</p>
    <p>Active languages: English, Français, Español, Deutsch, Português, 日本語, 简体中文 (zh-CN), 한국어, العربية, Русский, Italiano, हिन्दी, Türkçe, Polski, Nederlands, and Bahasa Indonesia.</p>
    <div class="actions">
      <a class="button" href="${escapeHtml(APP_URL)}">Open NameForge (English)</a>
      <a class="secondary" href="${escapeHtml(`${APP_URL}categories`)}">Browse 3,500 categories</a>
    </div>
    <footer>NameForge · 16 priority languages</footer>
  </main>
</body>
</html>
`;
}

async function main(): Promise<void> {
  if (ALL_GENERATORS_LIST.length === 0) {
    throw new Error('No generator metadata found; refusing to publish an empty SEO sitemap.');
  }

  await mkdir(join(DIST, 'seo'), { recursive: true });
  await writeFile(join(DIST, 'seo', 'seo.css'), SEO_CSS, 'utf8');
  await mkdir(join(DIST, 'seo', 'removed'), { recursive: true });
  await writeFile(join(DIST, 'seo', 'removed', 'index.html'), renderRemovedLocalePage(), 'utf8');

  const childSitemaps: string[] = [];
  let totalUrls = 0;
  let pages = 0;

  // 1. Core canonical application routes
  const coreUrls = [
    APP_URL,
    `${APP_URL}categories`,
    `${APP_URL}creative-studio/text-styles`,
  ];
  const coreEntries = coreUrls.map(
    (loc) => `  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${LASTMOD}</lastmod>
  </url>`
  );
  await writeFile(join(DIST, 'sitemap-core.xml'), wrapUrlset(coreEntries), 'utf8');
  childSitemaps.push('sitemap-core.xml');
  totalUrls += coreUrls.length;

  // 2. Bilingual FR/EN family hub pages (40 × 2 = 80) with reciprocal hreflang
  const familyEntries: string[] = [];
  let familyHubs = 0;
  for (const family of CATALOG_FAMILIES) {
    const alternates = [
      { hreflang: 'fr', href: familyHubUrlFor('fr', family.id) },
      { hreflang: 'en', href: familyHubUrlFor('en', family.id) },
      { hreflang: 'x-default', href: familyHubUrlFor('en', family.id) },
    ];
    for (const lang of ['en', 'fr'] as const) {
      const hubPath = familyHubPathFor(lang, family.id);
      await mkdir(dirname(hubPath), { recursive: true });
      await writeFile(hubPath, renderFamilyHubPage(family, lang), 'utf8');
      familyEntries.push(`  <url>
    <loc>${escapeXml(familyHubUrlFor(lang, family.id))}</loc>
    <lastmod>${LASTMOD}</lastmod>
${renderSitemapAlternates(alternates)}
  </url>`);
      familyHubs++;
      pages++;
    }
  }
  await writeFile(join(DIST, 'sitemap-families.xml'), wrapUrlset(familyEntries, true), 'utf8');
  childSitemaps.push('sitemap-families.xml');
  totalUrls += familyHubs;

  // 3. Dedicated generator landing pages split into 16 clean per-language sitemaps
  for (const lang of LANGUAGES) {
    const langEntries: string[] = [];
    for (const generator of ALL_GENERATORS_LIST) {
      const outputPath = outputPathFor(lang, generator.id);
      await mkdir(dirname(outputPath), { recursive: true });
      await writeFile(outputPath, renderPage(generator, lang), 'utf8');

      const alternates = [
        ...LANGUAGES.map((code) => ({ hreflang: code, href: pageUrlFor(code, generator.id) })),
        { hreflang: 'x-default', href: pageUrlFor('en', generator.id) },
      ];
      langEntries.push(`  <url>
    <loc>${escapeXml(pageUrlFor(lang, generator.id))}</loc>
    <lastmod>${LASTMOD}</lastmod>
${renderSitemapAlternates(alternates)}
  </url>`);
      pages++;
    }
    const filename = `sitemap-generators-${lang}.xml`;
    await writeFile(join(DIST, filename), wrapUrlset(langEntries, true), 'utf8');
    childSitemaps.push(filename);
    totalUrls += langEntries.length;
  }

  // 4. Root sitemap index pointing Google Search Console to all organized child sitemaps
  await writeFile(join(DIST, 'sitemap.xml'), wrapSitemapIndex(childSitemaps), 'utf8');

  console.log(
    `Generated ${pages} static landing pages (${ALL_GENERATORS_LIST.length} generators × ${LANGUAGES.length} languages + ${familyHubs} FR/EN family hubs) + removed-locale 404 page, and sitemap.xml index with ${childSitemaps.length} child sitemaps covering ${totalUrls} unique URLs.`
  );
}

main().catch((error: unknown) => {
  console.error('Failed to generate static SEO pages:', error);
  process.exitCode = 1;
});
