import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';

const baseUrl = process.env.VISUAL_QA_BASE_URL || 'http://127.0.0.1:4173/';
const outputDir = 'artifacts/visual-qa';
await mkdir(outputDir, { recursive: true });

const server = spawn('npm', ['run', 'preview', '--', '--host', '127.0.0.1', '--port', '4173', '--strictPort'], {
  stdio: 'ignore',
  shell: process.platform === 'win32',
});

let browser;
const failures = [];
const results = [];
const localizationFindings = [];
const visualComparisons = [];

async function waitForServer() {
  for (let attempt = 0; attempt < 60; attempt++) {
    try {
      const response = await fetch(baseUrl);
      if (response.ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error('Vite preview did not become available at ' + baseUrl);
}

try {
  await waitForServer();
  browser = await chromium.launch({
    headless: true,
    ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
      : {}),
  });

  const viewports = [
    { name: 'desktop', width: 1440, height: 1000 },
    { name: 'tablet', width: 1024, height: 900 },
    { name: 'mobile', width: 390, height: 844 },
    { name: 'mobile-narrow', width: 320, height: 740 },
  ];
  const themes = ['light', 'dark'];
  const pages = [
    { name: 'home', path: '/' },
    { name: 'catalog', path: '/categories' },
    { name: 'generator-detail', path: '/generator/fantasy' },
    { name: 'catalog-generator', path: '/generator/wor-mesoamerican-proverbs-and-folk-wisdom' },
    { name: 'style-studio', path: '/creative-studio/text-styles' },
    { name: 'my-names', path: '/my-names' },
  ];

  // 1. Responsive & theme matrix across core pages
  for (const viewport of viewports) {
    for (const theme of themes) {
      for (const view of pages) {
        const page = await browser.newPage({
          viewport: { width: viewport.width, height: viewport.height },
          deviceScaleFactor: 1,
          reducedMotion: 'reduce',
        });
        const pageErrors = [];
        page.on('pageerror', (error) => pageErrors.push(error.message));
        await page.addInitScript((selectedTheme) => {
          localStorage.setItem('nameforge_settings', JSON.stringify({
            language: 'en',
            theme: selectedTheme,
            defaultGenLanguage: 'auto',
            textSize: 'normal',
            reduceMotion: true,
          }));
        }, theme);

        const targetUrl = baseUrl.replace(/\/$/, '') + view.path;
        const response = await page.goto(targetUrl, { waitUntil: 'networkidle', timeout: 45000 });
        await page.waitForTimeout(450);

        const label = `${view.name}-${theme}-${viewport.name}`;
        await page.evaluate(async () => {
          const lazy = [...document.querySelectorAll('img[loading="lazy"]')].filter((img) => !img.complete || img.naturalWidth === 0);
          if (!lazy.length) return;
          for (const img of lazy) {
            img.scrollIntoView({ behavior: 'instant', block: 'center' });
            await new Promise((resolve) => {
              if (img.complete && img.naturalWidth > 0) return resolve();
              const timer = setTimeout(resolve, 4000);
              img.addEventListener('load', () => { clearTimeout(timer); resolve(); }, { once: true });
              img.addEventListener('error', () => { clearTimeout(timer); resolve(); }, { once: true });
            });
          }
          window.scrollTo(0, 0);
        });
        const state = await page.evaluate(() => {
          const images = [...document.querySelectorAll('img')];
          const brokenImages = images.filter((img) => !img.complete || img.naturalWidth === 0).map((img) => img.currentSrc || img.src);
          return {
            pathname: window.location.pathname,
            canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '',
            ogUrl: document.querySelector('meta[property="og:url"]')?.getAttribute('content') || '',
            textLength: (document.body?.innerText || '').trim().length,
            documentWidth: document.documentElement.scrollWidth,
            viewportWidth: window.innerWidth,
            themeClass: document.documentElement.className,
            hasBadgeStudio:
              document.body.innerText.includes('Live · Studio') ||
              document.body.innerText.includes('Actif · Studio') ||
              document.body.innerText.includes('Live · 16 langs') ||
              document.body.innerText.includes('Actif · 16 langues'),
            brokenImages,
            selectCount: document.querySelectorAll('main select').length,
            catalogCards: document.querySelectorAll('[data-testid="catalog-category-card"]').length,
            catalogGeneratedItems: document.querySelectorAll('[data-testid="catalog-generated-item"]').length,
            hasHomeFaq: Boolean(document.querySelector('[data-testid="home-faq-section"]')),
            hasHomeCollectionsBtn: Boolean(document.querySelector('[data-testid="home-collections-button"]')),
            hasStudioInput: Boolean(document.querySelector('[data-testid="studio-name-input"]')),
            hasStudioPreview: Boolean(document.querySelector('[data-testid="studio-live-preview"]')),
            hasStudioExpand: Boolean(document.querySelector('[data-testid="studio-expand-button"]')),
          };
        });

        if (!response || response.status() >= 400) failures.push(`${label}: HTTP response failed`);
        if (state.textLength < 50) failures.push(`${label}: page appears blank or incomplete`);
        if (state.documentWidth > state.viewportWidth + 2) {
          failures.push(`${label}: horizontal overflow (${state.documentWidth}px vs ${state.viewportWidth}px)`);
        }
        if (state.brokenImages.length > 0) failures.push(`${label}: broken images: ${state.brokenImages.join(', ')}`);
        if (!state.themeClass.includes(theme)) failures.push(`${label}: missing theme class "${theme}"`);
        if (pageErrors.length > 0) failures.push(`${label}: JS errors: ${pageErrors.join(' | ')}`);

        const expectedCanonical = new URL(view.path, baseUrl).href;
        if (state.canonical !== expectedCanonical) {
          failures.push(`${label}: canonical mismatch (${state.canonical} vs ${expectedCanonical})`);
        }
        if (state.ogUrl !== expectedCanonical) {
          failures.push(`${label}: og:url mismatch (${state.ogUrl} vs ${expectedCanonical})`);
        }

        if (view.name === 'home') {
          if (!state.hasHomeFaq) failures.push(`${label}: FAQ section missing`);
          if (!state.hasHomeCollectionsBtn) failures.push(`${label}: My Collections button missing`);
        }
        if (view.name === 'catalog') {
          if (state.catalogCards !== 24) failures.push(`${label}: expected 24 catalog cards per page, found ${state.catalogCards}`);
          if (state.hasBadgeStudio) failures.push(`${label}: removed status badge still visible on catalog cards`);
        }
        if (view.name === 'generator-detail') {
          if (state.selectCount < 4) failures.push(`${label}: expected at least 4 primary generator selects, found ${state.selectCount}`);
        }
        if (view.name === 'catalog-generator') {
          if (state.selectCount < 4) failures.push(`${label}: expected at least 4 catalog generator selects, found ${state.selectCount}`);
          if (state.catalogGeneratedItems < 1) failures.push(`${label}: catalog generator did not render generated names`);
        }
        if (view.name === 'style-studio') {
          if (!state.hasStudioInput) failures.push(`${label}: studio name input missing`);
          if (!state.hasStudioPreview) failures.push(`${label}: studio live preview missing`);
          if (!state.hasStudioExpand) failures.push(`${label}: studio expand button missing`);
        }

        let screenshotPath = null;
        if (viewport.name === 'desktop' || viewport.name === 'mobile') {
          screenshotPath = `${outputDir}/${label}.png`;
          await page.screenshot({ path: screenshotPath, fullPage: false, animations: 'disabled' });
        }

        results.push({
          view: view.name,
          viewport: viewport.name,
          theme,
          status: response?.status() ?? null,
          documentWidth: state.documentWidth,
          viewportWidth: state.viewportWidth,
          pageErrors,
          screenshot: screenshotPath,
        });
        await page.close();
      }
    }
  }

  // 2. Multilingual & RTL spot check (EN, FR, AR)
  const expectedStudioTitles = {
    en: 'Style Studio',
    fr: 'Atelier de style',
    ar: 'استوديو التصميم',
  };
  for (const language of ['en', 'fr', 'ar']) {
    const expectedDir = language === 'ar' ? 'rtl' : 'ltr';
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    await page.addInitScript((lang) => {
      localStorage.setItem('nameforge_settings', JSON.stringify({
        language: lang,
        theme: 'light',
        defaultGenLanguage: 'auto',
        textSize: 'normal',
        reduceMotion: true,
      }));
    }, language);

    const response = await page.goto(baseUrl.replace(/\/$/, '') + '/creative-studio/text-styles', { waitUntil: 'networkidle', timeout: 45000 });
    await page.waitForTimeout(400);
    const state = await page.evaluate(() => ({
      lang: document.documentElement.lang,
      dir: document.documentElement.dir,
      heading: (document.querySelector('main h1')?.textContent || '').trim(),
      width: document.documentElement.scrollWidth,
      viewport: window.innerWidth,
    }));

    const label = `i18n-style-studio-${language}`;
    if (!response || response.status() >= 400) failures.push(`${label}: HTTP response failed`);
    if (state.lang !== language) failures.push(`${label}: html lang mismatch (${state.lang})`);
    if (state.dir !== expectedDir) failures.push(`${label}: expected dir=${expectedDir}, got ${state.dir}`);
    if (state.heading !== expectedStudioTitles[language]) {
      failures.push(`${label}: expected h1 "${expectedStudioTitles[language]}", got "${state.heading}"`);
    }
    if (state.width > state.viewport + 2) failures.push(`${label}: horizontal overflow (${state.width}px vs ${state.viewport}px)`);
    if (pageErrors.length > 0) failures.push(`${label}: JS errors: ${pageErrors.join(' | ')}`);
    results.push({ view: label, ...state, pageErrors });
    await page.close();
  }

  // 3. Interactive Style Studio Expand modal + Save design
  {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    await page.addInitScript(() => {
      localStorage.setItem('nameforge_settings', JSON.stringify({
        language: 'en',
        theme: 'light',
        defaultGenLanguage: 'auto',
        textSize: 'normal',
        reduceMotion: true,
      }));
    });
    await page.goto(baseUrl.replace(/\/$/, '') + '/creative-studio/text-styles', { waitUntil: 'networkidle', timeout: 45000 });
    await page.getByTestId('studio-name-input').fill('NovaForge');
    await page.getByTestId('studio-expand-button').click();
    const modalVisible = await page.getByTestId('studio-fullscreen-modal').isVisible().catch(() => false);
    if (!modalVisible) failures.push('style-studio-interactive: fullscreen expand modal did not open');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    await page.getByTestId('studio-save-design-button').click();
    await page.waitForTimeout(200);
    const savedCount = await page.getByTestId('studio-saved-card').count();
    if (savedCount < 1) failures.push('style-studio-interactive: save design did not add a saved card');
    if (pageErrors.length > 0) failures.push(`style-studio-interactive: JS errors: ${pageErrors.join(' | ')}`);
    results.push({ view: 'style-studio-interactive', modalVisible, savedCount, pageErrors });
    await page.close();
  }

  // 4. Default animations OFF & toggle ON works
  {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'no-preference' });
    await page.goto(baseUrl, { waitUntil: 'networkidle', timeout: 45000 });
    await page.waitForTimeout(300);
    const initial = await page.evaluate(() => ({
      animations: document.documentElement.dataset.animations,
      hasReduceMotion: document.documentElement.classList.contains('reduce-motion'),
      hasAllowMotion: document.documentElement.classList.contains('allow-motion'),
    }));
    if (initial.animations !== 'off' || !initial.hasReduceMotion || initial.hasAllowMotion) {
      failures.push(`animations-default: expected OFF by default, got ${JSON.stringify(initial)}`);
    }
    const settingsBtn = page.locator('header button[aria-label*="Settings"], header button[title*="Settings"]').first();
    if (await settingsBtn.count()) {
      await settingsBtn.click();
      await page.waitForTimeout(200);
      await page.getByTestId('settings-animations-switch').click();
      await page.waitForTimeout(200);
      const afterToggle = await page.evaluate(() => ({
        animations: document.documentElement.dataset.animations,
        hasReduceMotion: document.documentElement.classList.contains('reduce-motion'),
        hasAllowMotion: document.documentElement.classList.contains('allow-motion'),
      }));
      if (afterToggle.animations !== 'on' || !afterToggle.hasAllowMotion || afterToggle.hasReduceMotion) {
        failures.push(`animations-toggle: expected ON after click, got ${JSON.stringify(afterToggle)}`);
      }
    }
    results.push({ view: 'animations-default-toggle', initial });
    await page.close();
  }

  // 5. Legacy routes and hash redirects normalize cleanly
  const redirectCases = [
    { input: '/generators', expectedPath: '/categories' },
    { input: '/all-name-generators', expectedPath: '/categories' },
    { input: '/#/generator/fantasy', expectedPath: '/generator/fantasy' },
    { input: '/#/creative-studio/username', expectedPath: '/creative-studio/username' },
  ];
  for (const tc of redirectCases) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    const response = await page.goto(baseUrl.replace(/\/$/, '') + tc.input, { waitUntil: 'networkidle', timeout: 45000 });
    await page.waitForTimeout(450);
    const pathname = await page.evaluate(() => window.location.pathname);
    if (!response || response.status() >= 400) failures.push(`redirect ${tc.input}: HTTP error`);
    if (pathname !== tc.expectedPath) failures.push(`redirect ${tc.input}: expected ${tc.expectedPath}, got ${pathname}`);
    if (pageErrors.length > 0) failures.push(`redirect ${tc.input}: JS errors: ${pageErrors.join(' | ')}`);
    results.push({ view: 'redirect', input: tc.input, pathname, pageErrors });
    await page.close();
  }
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
}

const report = {
  baseUrl,
  testedCombinations: results.length,
  failures,
  localizationFindings,
  visualComparisons,
  results,
};
await writeFile(`${outputDir}/report.json`, JSON.stringify(report, null, 2));
console.log(JSON.stringify({ testedCombinations: report.testedCombinations, failureCount: failures.length, failures }, null, 2));
if (failures.length > 0) process.exitCode = 1;
