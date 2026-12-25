import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright';
import lighthouse from 'lighthouse';

const DEFAULT_URL = 'http://127.0.0.1:4173/';
const targetUrl = process.env.LIGHTHOUSE_BASE_URL || DEFAULT_URL;
const outputDir = join('artifacts', 'lighthouse');
await mkdir(outputDir, { recursive: true });

let previewServer = null;

async function isReachable(url) {
  try {
    const res = await fetch(url);
    return res.ok;
  } catch {
    return false;
  }
}

async function ensureServer() {
  if (await isReachable(targetUrl)) return;
  if (process.env.LIGHTHOUSE_BASE_URL) {
    throw new Error(`Configured LIGHTHOUSE_BASE_URL is not reachable: ${targetUrl}`);
  }
  previewServer = spawn('npm', ['run', 'preview', '--', '--host', '127.0.0.1', '--port', '4173', '--strictPort'], {
    stdio: 'ignore',
    shell: process.platform === 'win32',
  });
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (await isReachable(targetUrl)) return;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Vite preview did not become available at ${targetUrl}`);
}

async function runAudit(port, formFactor) {
  const isDesktop = formFactor === 'desktop';
  const result = await lighthouse(targetUrl, {
    port,
    logLevel: 'error',
    output: ['html', 'json'],
    onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
    formFactor,
    screenEmulation: isDesktop
      ? { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false }
      : { mobile: true, width: 412, height: 823, deviceScaleFactor: 1.75, disabled: false },
    throttlingMethod: 'simulate',
    throttling: isDesktop
      ? { rttMs: 40, throughputKbps: 10240, cpuSlowdownMultiplier: 1 }
      : { rttMs: 150, throughputKbps: 1638.4, cpuSlowdownMultiplier: 4 },
  });

  const [htmlReport, jsonReport] = result.report;
  await writeFile(join(outputDir, `lighthouse-${formFactor}.html`), htmlReport, 'utf8');
  await writeFile(join(outputDir, `lighthouse-${formFactor}.json`), jsonReport, 'utf8');

  const cats = result.lhr.categories;
  const scores = {
    formFactor,
    performance: Math.round((cats.performance?.score ?? 0) * 100),
    accessibility: Math.round((cats.accessibility?.score ?? 0) * 100),
    bestPractices: Math.round((cats['best-practices']?.score ?? 0) * 100),
    seo: Math.round((cats.seo?.score ?? 0) * 100),
  };
  return scores;
}

const debugPort = 9222;
let browser = null;

try {
  await ensureServer();
  browser = await chromium.launch({
    headless: true,
    ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
      : {}),
    args: [`--remote-debugging-port=${debugPort}`, '--no-sandbox'],
  });

  const desktop = await runAudit(debugPort, 'desktop');
  const mobile = await runAudit(debugPort, 'mobile');
  const summary = { url: targetUrl, generatedAt: new Date().toISOString(), desktop, mobile };
  await writeFile(join(outputDir, 'summary.json'), JSON.stringify(summary, null, 2), 'utf8');
  console.log(JSON.stringify(summary, null, 2));
} finally {
  await browser?.close();
  if (previewServer && !previewServer.killed) {
    previewServer.kill('SIGTERM');
  }
}
