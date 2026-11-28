import { chromium } from 'playwright';

const baseUrl = process.env.PAGES_BASE_URL || 'https://nameforge-bhk.pages.dev/';
const canonicalUrl = process.env.CANONICAL_SITE_URL || 'https://nameforge-bhk.pages.dev/';
const failures = [];
const checks = [];

const response = await fetch(baseUrl, { redirect: 'follow' });
if (!response.ok) throw new Error('Published site returned HTTP ' + response.status + ' for ' + baseUrl);
const html = await response.text();
if (!/<title>[^<]+<\/title>/i.test(html)) failures.push('Published HTML has no document title');
if (!/nameforge/i.test(html)) failures.push('Published HTML does not contain the expected NameForge identity');
if (!html.includes(`href="${canonicalUrl}"`)) failures.push('Published HTML canonical link does not match ' + canonicalUrl);
if (!html.includes(`content="${canonicalUrl}"`)) failures.push('Published HTML og:url does not match ' + canonicalUrl);
if (/https?:\/\/hhkskkkdjwbf\.github\.io|jjspa4830-hue\.github\.io/i.test(html)) failures.push('Published HTML contains a forbidden legacy or misspelled origin');

const assetPaths = [
  ...[...html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)].map((match) => match[1]),
  ...[...html.matchAll(/<link[^>]+href=["']([^"']+\.css(?:\?[^"']*)?)["']/gi)].map((match) => match[1]),
];
if (assetPaths.length === 0) failures.push('No JavaScript or CSS assets were found in the published HTML');
for (const assetPath of assetPaths) {
  const assetUrl = new URL(assetPath, baseUrl);
  const assetResponse = await fetch(assetUrl);
  checks.push({ type: 'asset', url: assetUrl.href, status: assetResponse.status });
  if (!assetResponse.ok) failures.push('Published asset failed: ' + assetUrl.href + ' (HTTP ' + assetResponse.status + ')');
}

const browser = await chromium.launch({ headless: true });
try {
  const routes = [
    { path: '/creative-studio/username' },
    { path: '/creative-studio/bio-caption' },
    { path: '/creative-studio/symbols-art' },
  ];
  for (const language of ['en', 'fr', 'ar']) {
    for (const theme of ['light', 'dark']) {
      for (const route of routes) {
        const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
        const pageErrors = [];
        page.on('pageerror', (error) => pageErrors.push(error.message));
        await page.addInitScript(({ selectedLanguage, selectedTheme }) => {
          localStorage.setItem('nameforge_settings', JSON.stringify({
            language: selectedLanguage, theme: selectedTheme, defaultGenLanguage: 'auto', textSize: 'normal',
          }));
        }, { selectedLanguage: language, selectedTheme: theme });
      const pageResponse = await page.goto(baseUrl.replace(/\\/$/, '') + route.path, { waitUntil: 'networkidle', timeout: 60000 });
      const heading = (await page.locator('h1').first().innerText().catch(() => '')).trim();
      const studioTools = await page.locator('button[aria-pressed]').allInnerTexts();
        const state = await page.evaluate(() => {
          const visible = (element) => {
            if (!element) return false;
            const rect = element.getBoundingClientRect();
            const style = getComputedStyle(element);
            return rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden' && style.display !== 'none';
          };
          const heading = [...document.querySelectorAll('main h1, main h2')].find(visible);
          const button = [...document.querySelectorAll('main button.nf-btn-primary:not(:disabled):not([aria-disabled="true"]), main a.nf-btn-primary:not([aria-disabled="true"])')].find(visible)
            || [...document.querySelectorAll('main button:not(:disabled):not([aria-disabled="true"]):not([class*="bg-red-"]):not([class*="bg-rose-"]), main [role="button"]:not([aria-disabled="true"]):not([class*="bg-red-"]):not([class*="bg-rose-"])')].find(visible);
          const field = [...document.querySelectorAll('main input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="color"]):not([type="file"]), main select, main textarea')].find(visible);
          return {
            lang: document.documentElement.lang,
            dir: document.documentElement.dir,
            width: document.documentElement.scrollWidth,
            viewport: window.innerWidth,
            textLength: (document.body?.innerText || '').trim().length,
            themeClass: document.documentElement.className,
            palette: {
              headingColor: heading ? getComputedStyle(heading).color : null,
              headingTextFill: heading ? getComputedStyle(heading).webkitTextFillColor : null,
              buttonColor: button ? getComputedStyle(button).color : null,
              buttonBackground: button ? getComputedStyle(button).backgroundColor : null,
              fieldColor: field ? getComputedStyle(field).color : null,
              fieldBackground: field ? getComputedStyle(field).backgroundColor : null,
            },
          };
        });
        const label = language + ' ' + theme + ' ' + route.path;
      if (!pageResponse || pageResponse.status() >= 400) failures.push(label + ': route failed to load');
      if (heading !== ({ en: 'Name Designer Studio', fr: 'Studio de création de noms', ar: 'استوديو تصميم الأسماء' })[language]) failures.push(label + ': incorrect Name Designer Studio heading "' + heading + '"');
      for (const toolLabel of ({ en: ['Typography', 'Nicknames', 'Symbols & art', 'Bio & captions'], fr: ['Typographie', 'Pseudos', 'Symboles & art', 'Bios & légendes'], ar: ['الخطوط', 'الألقاب', 'الرموز والفن', 'النبذات والتعليقات'] })[language]) {
        if (!studioTools.some((value) => value.includes(toolLabel))) failures.push(label + ': unified studio tool missing: ' + toolLabel);
      }
      if (state.lang !== language) failures.push(label + ': html lang is ' + state.lang);
      if (state.dir !== (language === 'ar' ? 'rtl' : 'ltr')) failures.push(label + ': incorrect document direction ' + state.dir);
      if (state.width > state.viewport + 2) failures.push(label + ': horizontal overflow at 390px');
        if (state.textLength < 100) failures.push(label + ': page content appears incomplete');
        if (!state.themeClass.includes(theme)) failures.push(label + ': requested theme class is missing');
        if (theme === 'light') {
          const isDarkInk = (value) => value === 'rgb(15, 23, 42)' || value === 'rgb(0, 0, 0)';
          if (!(isDarkInk(state.palette.headingTextFill) || isDarkInk(state.palette.headingColor))) failures.push(label + ': page heading does not use dark ink in light mode');
          if (state.palette.buttonColor !== 'rgb(255, 255, 255)' || !state.palette.buttonBackground?.includes('37, 99, 235')) failures.push(label + ': primary action button palette is incorrect in light mode');
          if (!isDarkInk(state.palette.fieldColor) || state.palette.fieldBackground !== 'rgb(255, 255, 255)') failures.push(label + ': form field palette is incorrect in light mode');
        }
        if (pageErrors.length) failures.push(label + ': JavaScript errors: ' + pageErrors.join(' | '));
        checks.push({ type: 'route', language, theme, route: route.path, status: pageResponse?.status() ?? null, heading, ...state, pageErrors });
        await page.close();
      }
    }
  }

  const rtlPage = await browser.newPage({ viewport: { width: 320, height: 740 }, reducedMotion: 'reduce' });
  await rtlPage.addInitScript(() => localStorage.setItem('nameforge_settings', JSON.stringify({
    language: 'ar', theme: 'dark', defaultGenLanguage: 'auto', textSize: 'normal',
  })));
  await rtlPage.goto(baseUrl.replace(/\\/$/, '') + '/creative-studio/symbols-art', { waitUntil: 'networkidle', timeout: 60000 });
  const rtlState = await rtlPage.evaluate(() => ({
    dir: document.documentElement.dir,
    width: document.documentElement.scrollWidth,
    viewport: window.innerWidth,
    heading: document.querySelector('h1')?.textContent?.trim() || '',
    toolLabels: [...document.querySelectorAll('button[aria-pressed]')].map((button) => button.innerText.trim()),
  }));
  if (rtlState.dir !== 'rtl') failures.push('Arabic narrow-mobile page is not RTL');
  if (rtlState.width > rtlState.viewport + 2) failures.push('Arabic Text Art page overflows at 320px');
  if (rtlState.heading !== 'استوديو تصميم الأسماء') failures.push('Arabic Name Designer Studio heading is not translated on the published site');
  for (const toolLabel of ['الخطوط', 'الألقاب', 'الرموز والفن', 'النبذات والتعليقات']) {
    if (!rtlState.toolLabels.some((value) => value.includes(toolLabel))) failures.push('Arabic unified studio tool is missing: ' + toolLabel);
  }
  checks.push({ type: 'rtl-mobile', ...rtlState });
  await rtlPage.close();
} finally {
  await browser.close();
}

const report = { baseUrl, checkedAt: new Date().toISOString(), checkCount: checks.length, failures, checks };
console.log(JSON.stringify(report, null, 2));
if (failures.length) process.exitCode = 1;
