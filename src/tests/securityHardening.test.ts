import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

class MemoryStorage {
  private values = new Map<string, string>();
  public failOnKey: string | null = null;
  public throwUnexpectedOnKey: string | null = null;

  get length() {
    return this.values.size;
  }
  key(index: number) {
    return Array.from(this.values.keys())[index] ?? null;
  }
  getItem(key: string) {
    return this.values.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    if (this.failOnKey === key) {
      throw new Error('QuotaExceededError');
    }
    if (this.throwUnexpectedOnKey === key) {
      throw new Error('UnexpectedStorageFailure');
    }
    this.values.set(key, String(value));
  }
  removeItem(key: string) {
    this.values.delete(key);
  }
  clear() {
    this.values.clear();
  }
}

const memory = new MemoryStorage();
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: memory });
Object.defineProperty(globalThis, 'window', {
  configurable: true,
  value: {
    localStorage: memory,
    dispatchEvent: () => true,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  },
});

const storage = await import('../services/storage');
const settings = await import('../services/settings');
const csv = await import('../utils/csv');

// 1. Oversized JSON backup must be rejected before JSON.parse
const oversized = ' '.repeat(storage.MAX_IMPORT_JSON_BYTES + 10);
const oversizedRes = storage.importDataJSON(oversized);
assert.equal(oversizedRes.success, false, 'Oversized JSON backup must be rejected');
assert.ok(oversizedRes.errors[0]?.includes('5 MB'), `Expected size error, got: ${oversizedRes.errors.join(', ')}`);

// 2. Deeply nested JSON must be rejected cleanly without stack overflow
let nested = '{"a":1}';
for (let i = 0; i < storage.MAX_IMPORT_DEPTH + 5; i += 1) {
  nested = `{"nested":${nested}}`;
}
const nestedRes = storage.importDataJSON(nested);
assert.equal(nestedRes.success, false, 'Overly nested JSON must be rejected');
assert.ok(nestedRes.errors[0]?.toLowerCase().includes('nest'), `Expected nesting error, got: ${nestedRes.errors.join(', ')}`);

// 3. Record count limits must reject excessive imports
const tooManyNames = JSON.stringify({
  version: 3,
  names: Array.from({ length: 12 }, (_, i) => ({ name: `Name${i}`, generator: 'fantasy', style: 'default', saved: true })),
});
const tooManyRes = storage.importDataJSON(tooManyNames, { maxNames: 10 });
assert.equal(tooManyRes.success, false, 'Excessive record count must be rejected');
assert.ok(tooManyRes.errors[0]?.toLowerCase().includes('too many'), `Expected record-limit error, got: ${tooManyRes.errors.join(', ')}`);

// 4. Field length capping, control-char stripping, invalid ISO dates, and malformed Unicode surrogates
memory.clear();
const longName = 'A'.repeat(storage.MAX_NAME_LENGTH + 100);
const longNote = 'B'.repeat(storage.MAX_NOTE_LENGTH + 200);
const dirtyRes = storage.importDataJSON(JSON.stringify({
  version: 3,
  names: [{
    name: `${longName}\u0000\u0007\uD800`,
    generator: 'fantasy',
    style: 'epic',
    saved: true,
    note: longNote,
    createdAt: 'not-a-valid-date',
  }],
  collections: [{
    id: 'c-unsafe',
    name: 'Col\u0000Safe',
    color: 'url(javascript:alert(1))',
    createdAt: 'invalid',
  }],
  history: [{
    name: 'HistName\u0000',
    generator: 'brand',
    style: 'clean',
    generatedAt: 'bad-date',
  }],
  projects: [{
    id: 'p1',
    name: 'Proj1',
    description: 'D'.repeat(storage.MAX_DESCRIPTION_LENGTH + 50),
    createdAt: 'bad',
    updatedAt: 'bad',
    names: [{ name: 'PName', generator: 'fantasy', style: 'default', saved: true }],
    collections: [{ id: 'pc1', name: 'PCol', color: 'javascript:alert(1)' }],
    history: [],
  }],
}));
assert.equal(dirtyRes.success, true, 'Dirty-but-bounded backup should import safely after sanitization');
const saved = storage.getSavedNames();
assert.equal(saved.length, 1);
assert.ok(saved[0].name.length <= storage.MAX_NAME_LENGTH, 'Imported name must be bounded');
assert.ok(!saved[0].name.includes('\u0000'), 'Control chars must be stripped');
assert.ok(saved[0].note.length <= storage.MAX_NOTE_LENGTH, 'Imported note must be bounded');
assert.ok(Number.isFinite(Date.parse(saved[0].createdAt)), 'Invalid createdAt must fall back to valid ISO date');
assert.equal(storage.getCollections()[0].color, '#8b5cf6', 'Unsafe collection color must be neutralized');
assert.equal(storage.getSavedProjects()[0].collections[0].color, '#8b5cf6', 'Project collection color must be neutralized');
assert.ok(storage.getSavedProjects()[0].description.length <= storage.MAX_DESCRIPTION_LENGTH, 'Project description must be bounded');

// 5. Prototype pollution keys blocked in all nested structures
const pollRes = storage.importDataJSON(
  '{"version":3,"names":[{"name":"Clean","generator":"brand","style":"min","saved":true,"__proto__":{"p1":1},"constructor":{"prototype":{"p2":2}}}],"history":[{"name":"H","generator":"brand","__proto__":{"p3":3}}]}'
);
assert.equal(pollRes.success, true);
assert.equal(({} as Record<string, unknown>).p1, undefined);
assert.equal(({} as Record<string, unknown>).p2, undefined);
assert.equal(({} as Record<string, unknown>).p3, undefined);

// 6. Color sanitization enforced directly on create/update/read collection APIs
memory.clear();
const unsafeCreated = storage.createCollection('SafeCol', 'desc', 'expression(alert(1))');
assert.equal(unsafeCreated?.color, '#8b5cf6');
storage.updateCollection(unsafeCreated!.id, 'SafeCol', 'desc', 'javascript:void(0)');
assert.equal(storage.getCollections()[0].color, '#8b5cf6');
memory.setItem('nameforge_collections', JSON.stringify([{ id: 'raw', name: 'Raw', color: 'data:text/html,<script>' }]));
assert.equal(storage.getCollections()[0].color, '#8b5cf6');

// 7. Corrupted history entries are normalized when read directly from localStorage
memory.setItem('nameforge_generation_history', JSON.stringify([
  null,
  'not-an-object',
  { name: '', generator: 'brand' },
  { name: 'Valid\u0000', generator: 'brand', generatedAt: 'not-a-date' },
]));
const normHist = storage.getGenerationHistory();
assert.equal(normHist.length, 1);
assert.equal(normHist[0].name, 'Valid');
assert.ok(Number.isFinite(Date.parse(normHist[0].generatedAt)));

// 8. Atomic rollback when storage fails mid-import (collections written, names fail)
memory.clear();
storage.toggleSaveName('OriginalName', 'fantasy', 'epic');
storage.createCollection('OriginalCol', 'keep', '#123456');
const beforeNames = memory.getItem('nameforge_saved_names');
const beforeCols = memory.getItem('nameforge_collections');
memory.failOnKey = 'nameforge_saved_names';
const rollbackRes = storage.importDataJSON(JSON.stringify({
  version: 3,
  collections: [{ id: 'new-col', name: 'NewCol', color: '#abcdef' }],
  names: [{ name: 'NewName', generator: 'brand', style: 'modern', saved: true }],
}));
memory.failOnKey = null;
assert.equal(rollbackRes.success, false, 'Mid-import storage failure must fail the import');
assert.equal(memory.getItem('nameforge_saved_names'), beforeNames, 'Saved names must roll back cleanly');
assert.equal(memory.getItem('nameforge_collections'), beforeCols, 'Collections must roll back cleanly');

// 9. Reset local data clears Creative Studio designs (nf_name_designs_v1) while preserving settings
memory.clear();
memory.setItem('nameforge_settings', JSON.stringify({ language: 'fr', theme: 'dark' }));
memory.setItem('nf_name_designs_v1', JSON.stringify([{ id: 'd1', rawName: 'Test', output: 'T' }]));
memory.setItem('nameforge_saved_names', JSON.stringify([{ name: 'KeepNot' }]));
memory.setItem('nameforge_rating_Foo', '5');
settings.resetAllLocalData();
assert.equal(memory.getItem('nf_name_designs_v1'), null, 'Creative Studio saved designs must be removed on reset');
assert.equal(memory.getItem('nameforge_saved_names'), null);
assert.equal(memory.getItem('nameforge_rating_Foo'), null);
assert.ok(memory.getItem('nameforge_settings') !== null, 'User UI preferences must be preserved');

// 10. CSV formula injection edge cases
const csvOut = csv.buildCsvContent(
  ['=CMD("calc")', '+Title', '-Sub', '@At'],
  [['\t=SUM(A1:A2)', '\r\n+1', '   -2', 'Normal "Q"']],
  { includeBom: true }
);
assert.ok(csvOut.startsWith('\uFEFF"\'=CMD(""calc"")","\'+Title","\'-Sub","\'@At"'));
assert.ok(csvOut.includes('"\'\t=SUM(A1:A2)"'));
assert.ok(csvOut.includes('"\'\r\n+1"'));
assert.ok(csvOut.includes('"\'   -2"'));
assert.ok(csvOut.includes('"Normal ""Q"""'));

// 11. Security configuration regression checks (vite.config.ts, sw.js, _headers, index.html)
const root = process.cwd();
const viteConfig = fs.readFileSync(path.join(root, 'vite.config.ts'), 'utf8');
assert.ok(!viteConfig.includes("host: '0.0.0.0'"), 'vite.config.ts must not bind 0.0.0.0 by default');
assert.ok(!viteConfig.includes('allowedHosts: true'), 'vite.config.ts must not disable host validation globally');
assert.ok(viteConfig.includes('sourcemap: false'), 'Production source maps must remain disabled');
assert.ok(viteConfig.includes('strictPort: true'), 'strictPort must remain enabled');

const swSource = fs.readFileSync(path.join(root, 'public/sw.js'), 'utf8');
assert.ok(swSource.includes('isExpectedAssetMime'), 'SW must validate asset MIME types against SPA fallback poisoning');
assert.ok(swSource.includes('no-store'), 'SW must respect Cache-Control: no-store');
assert.ok(swSource.includes('MAX_PAGE_CACHE_ENTRIES'), 'SW must bound cached HTML pages');
assert.ok(swSource.includes('url.origin !== self.location.origin'), 'SW must ignore cross-origin requests');

const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assert.ok(!/\sonload\s*=/.test(indexHtml), 'index.html must not contain inline onload event attributes');

const headersText = fs.readFileSync(path.join(root, 'public/_headers'), 'utf8');
for (const required of [
  'Strict-Transport-Security:',
  'X-Content-Type-Options: nosniff',
  'X-Frame-Options: DENY',
  'Referrer-Policy: strict-origin-when-cross-origin',
  'Permissions-Policy:',
  'Content-Security-Policy:',
  "frame-ancestors 'none'",
  "object-src 'none'",
]) {
  assert.ok(headersText.includes(required), `public/_headers missing required header/directive: ${required}`);
}
// Verify CSP script-src hashes match actual inline scripts in index.html
const scriptRe = /<script(?![^>]*src=)(?![^>]*type="application\/ld\+json")[^>]*>([\s\S]*?)<\/script>/g;
let match: RegExpExecArray | null;
while ((match = scriptRe.exec(indexHtml)) !== null) {
  const hash = `sha256-${crypto.createHash('sha256').update(match[1], 'utf8').digest('base64')}`;
  assert.ok(headersText.includes(hash), `CSP in public/_headers is missing exact hash for inline script: ${hash}`);
}
const cspLine = headersText.split('\n').find((l) => l.trim().startsWith('Content-Security-Policy:')) || '';
const scriptSrc = (cspLine.match(/script-src[^;]*/) || [''])[0];
assert.ok(!scriptSrc.includes("'unsafe-inline'"), 'script-src must not allow unsafe-inline');
assert.ok(!scriptSrc.includes("'unsafe-eval'"), 'script-src must not allow unsafe-eval');

// 12. GitHub Actions supply-chain check: all external uses must be pinned to 40-char commit SHAs
const wfDir = path.join(root, '.github/workflows');
for (const file of fs.readdirSync(wfDir).filter((f) => f.endsWith('.yml'))) {
  const content = fs.readFileSync(path.join(wfDir, file), 'utf8');
  const usesLines = content.split('\n').filter((l) => /^\s*(?:-\s*)?uses:\s*/.test(l));
  for (const line of usesLines) {
    assert.ok(/@[0-9a-f]{40}\b/.test(line), `Unpinned GitHub Action in ${file}: ${line.trim()}`);
  }
}

// 13. Independent review checks: consecutive lone surrogates & truncated emoji pairs
memory.clear();
const emojiBoundary = 'A'.repeat(storage.MAX_NAME_LENGTH - 1) + '🔥';
const surRes = storage.importDataJSON(JSON.stringify({
  version: 3,
  names: [
    { name: 'Bad\uDC00\uDC00End', generator: 'fantasy', style: 'epic', saved: true },
    { name: emojiBoundary, generator: 'fantasy', style: 'epic', saved: true },
  ],
}));
assert.equal(surRes.success, true);
const surNames = storage.getSavedNames();
const loneSurrogateRe = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/;
for (const entry of surNames) {
  assert.equal(loneSurrogateRe.test(entry.name), false, `Saved name must be well-formed Unicode: ${entry.name}`);
}
assert.ok(surNames.some((n) => n.name === 'Bad\uFFFD\uFFFDEnd'), 'Consecutive lone low surrogates must both be replaced');

// 14. Behavioral execution of public/sw.js cache/MIME guards via node:vm
const vm = await import('node:vm');
const swSandbox = {
  self: {
    location: { origin: 'https://nameforge-bhk.pages.dev' },
    addEventListener: () => undefined,
    skipWaiting: () => Promise.resolve(),
    clients: { claim: () => Promise.resolve() },
  },
  caches: { keys: async () => [], delete: async () => true, open: async () => ({ match: async () => undefined, put: async () => undefined, keys: async () => [] }) },
  URL,
  Response,
};
vm.runInNewContext(swSource, swSandbox);
const isExpectedAssetMime = (swSandbox as any).isExpectedAssetMime as (p: string, ct: string) => boolean;
const isCacheableResponse = (swSandbox as any).isCacheableResponse as (r: any) => boolean;
assert.equal(isExpectedAssetMime('/assets/app-12345678.JS', 'application/javascript; charset=utf-8'), true);
assert.equal(isExpectedAssetMime('/assets/app-12345678.js', 'text/html; charset=utf-8'), false);
assert.equal(isExpectedAssetMime('/assets/style-12345678.CSS', 'text/css'), true);
assert.equal(isExpectedAssetMime('/assets/hero-12345678.AVIF', 'image/avif'), true);
assert.equal(isExpectedAssetMime('/assets/font-12345678.woff2', 'text/html'), false);
assert.equal(isCacheableResponse({ ok: true, type: 'basic', headers: new Headers({ 'cache-control': 'public, max-age=31536000' }) }), true);
assert.equal(isCacheableResponse({ ok: true, type: 'basic', headers: new Headers({ 'cache-control': 'no-store' }) }), false);
assert.equal(isCacheableResponse({ ok: true, type: 'basic', headers: new Headers({ 'cache-control': 'private' }) }), false);
assert.equal(isCacheableResponse({ ok: true, type: 'cors', headers: new Headers() }), false);
assert.equal(isCacheableResponse({ ok: false, type: 'basic', headers: new Headers() }), false);

// 15. CI maintenance & integrity checks
assert.ok(fs.existsSync(path.join(root, 'scripts/lighthouse-audit.mjs')), 'scripts/lighthouse-audit.mjs must exist');
const devQualityWf = fs.readFileSync(path.join(wfDir, 'development-quality.yml'), 'utf8');
assert.ok(devQualityWf.includes('npm audit --json'), 'development-quality.yml must run npm audit gate');
const corpusWf = fs.readFileSync(path.join(wfDir, 'official-corpus-preproduction.yml'), 'utf8');
assert.ok(corpusWf.includes('DEFAULT_INSEE_SHA256:') && corpusWf.includes('sha256sum -c -'), 'official-corpus-preproduction.yml must verify checksums via sha256sum -c -');
const runBlocks = corpusWf.match(/run:\s*\|?\n([\s\S]*?)(?=\n\s*(?:-\s|env:|name:|uses:)|$)/g) || [];
assert.ok(runBlocks.every((block) => !/\$\{\{\s*inputs\./.test(block)), 'Workflow must pass inputs via env, not interpolate directly inside run scripts');

console.log('Security hardening regression checks passed (15/15).');
