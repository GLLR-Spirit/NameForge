# NameForge — Independent Security Patch Review & Audit Report

**Date:** 2026-12-25  
**Scope:** Independent code-level review of all security patches applied to NameForge, resolution of the 3 remaining issues, behavioral test verification, Lighthouse audit restoration, and regression checks.  
**Nature of review:** Defensive review only. No commits, pushes, merges, publishes, deployments, or GitHub/Cloudflare dashboard modifications were performed.

---

## 1. Repository, Environment & Baseline Limitation

| Item | Observed Value |
| --- | --- |
| Workspace type | Non-Git snapshot (`git status` returns `fatal: not a git repository (or any of the parent directories): .git`) |
| Complete `git diff` / commit SHA / branch | **NOT VERIFIED** — `.git` directory is absent; review inspected every modified source file directly on disk rather than relying on prior reports |
| Git history secret scan | **NOT VERIFIED** — no Git history exists in this snapshot |
| Node.js / npm | `v22.24.0` / `10.9.9` |
| `npm ci` | **NOT VERIFIED** — avoided overwriting container-managed `node_modules` |
| Primary live target | `https://nameforge-bhk.pages.dev/` (Cloudflare Pages, root `/`) |
| Secondary workflow | `.github/workflows/github-pages-deploy.yml` (`--base=/NameForge/`) |
| Tools available | `node`, `npm`, `curl`, `python3`, Playwright headless Chromium, `lighthouse` `13.5.0` |
| Tools unavailable | `gitleaks`, `osv-scanner`, `trufflehog`, `gh` |

### Status Legend
- **VERIFIED**: Directly inspected on disk and confirmed effective with live/automated evidence.
- **FIXED AND TESTED**: Defect remediated in this review/patch set and verified with executable tests.
- **FIXED BUT NOT FULLY VERIFIED**: Remediated in the repository, but full confirmation requires live deployment or an external environment (e.g., Cloudflare edge headers, GitHub Actions runner).
- **NOT VERIFIED**: Cannot be confirmed in this environment (e.g., missing `.git`, upstream HTTP 403, external dashboards).
- **OPEN ISSUE**: Known unresolved limitation or follow-up item.

---

## 2. Independent Verification of Every Security Patch & Control

| Control / File | Weakness Addressed | Implementation Findings & Independent Review | Regression Risk | Status |
| --- | --- | --- | --- | --- |
| `vite.config.ts:81-97`, `package.json:7,10` | Dev/preview previously bound `0.0.0.0` with `allowedHosts: true` (regression vs. Nov 29 report). | Verified on disk: defaults to `process.env.VITE_DEV_HOST || '127.0.0.1'`, `strictPort: true`, `allowedHosts: true` removed (opt-in `VITE_ALLOWED_HOSTS` allowlist), `preview` block hardened, `build.sourcemap: false`. | Low — container proxies requiring `0.0.0.0` must set `VITE_DEV_HOST` and `VITE_ALLOWED_HOSTS` explicitly. | **FIXED AND TESTED** |
| `public/_headers`, `scripts/prepare-cloudflare-pages.mjs:17` | Live production (`https://nameforge-bhk.pages.dev/`) lacks `CSP`, `HSTS`, `X-Frame-Options`, `Permissions-Policy`, `COOP`. | Verified on disk and in `dist/_headers`. Live `curl -sSI` on 2026-12-25 confirmed live site still sends only `access-control-allow-origin: *`, `cache-control`, `referrer-policy`, and `x-content-type-options: nosniff`. Local header test with `public/_headers` (omitting `upgrade-insecure-requests` on HTTP loopback) passed with zero violations. | Low–Medium — GTM custom HTML tags or Cloudflare edge-injected scripts (Web Analytics / Email Obfuscation) must be checked on a preview deploy. | **FIXED BUT NOT FULLY VERIFIED** (awaiting deployment) |
| CSP & Inline Script Hashes (`public/_headers`, `index.html:19-51,83-146`) | Need strict `script-src` without `'unsafe-inline'` or `'unsafe-eval'`. | Verified independently with Node `crypto` on both `index.html` and rebuilt `dist/index.html`: inline #1 `sha256-8MVFNy7Y8ZnRiRNUoolTOwRaujtKjYQ7CxPXRTYUq2M=` (`in_CSP=true`), inline #2 `sha256-mdL0dKGH7EsK2X0bpnKrhqpzRyJ0f0hbtPG5aQar+Yw=` (`in_CSP=true`). Zero `'unsafe-inline'` / `'unsafe-eval'` in `script-src`. `style-src 'unsafe-inline'` retained intentionally for React inline styles and critical boot `<style>`. | Low — future edits to either inline script in `index.html` must regenerate both hashes (`securityHardening.test.ts` catches drift). | **FIXED AND TESTED** |
| Google Fonts / GTM / GA Compatibility (`index.html:60-65,136-143`, `public/_headers`) | Inline `onload="this.onload=null;this.rel='stylesheet'"` incompatible with hash-based CSP. | Verified: inline `onload` removed; `promoteFonts()` uses `addEventListener('load', ...)` + `DOMContentLoaded` fallback inside hashed script #2. Headless Chromium confirmed `fontRel: "stylesheet"` across all 5 tested EN routes and Arabic RTL. GTM/GA domains are allowlisted in CSP; live GTM container execution under production CSP remains a preview-deploy check. | Low — cached preload fallback covered by `DOMContentLoaded`. | **FIXED BUT NOT FULLY VERIFIED** (live GTM tags need preview check) |
| `src/services/storage.ts` (`safeTrim`, limits, sanitization, rollback) | Oversized/deep JSON DoS, unbounded fields/notes, unnormalized history/colors, incomplete rollback, lone surrogates. | Verified lines 25–106, 213–260, 685–775, 843–880, 1017–1306. **Independent review caught a subtle bug in `safeTrim` (lines 57–70):** slicing occurred *after* surrogate replacement (could split an emoji at `maxLength`), and the regex skipped consecutive lone low surrogates (`\uDC00\uDC00`). **Fixed in this review** by slicing first and using negative lookbehind `(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]`, plus added ES2018-compatible regression test #13. | Low — `safeTrim` and `normalizeSavedProject` preserve legitimate backups v1–v3. | **FIXED AND TESTED** |
| `src/views/MyNamesView.tsx:491-530` | Missing pre-read `file.size` guard, missing `typeof content === 'string'` check, missing `reader.onerror`. | Verified directly: checks `file.size > MAX_IMPORT_JSON_BYTES` before `reader.readAsText`, validates `typeof content === 'string'`, handles `reader.onerror`, displays localized messages via `canonicalLanguage`. | Low. | **FIXED AND TESTED** |
| `src/utils/csv.ts:8-34` | CSV formula injection in spreadsheet exports. | Verified directly: `neutralizeSpreadsheetFormula` prefixes leading `=`, `+`, `-`, `@`, `\t`, `\r` (including after leading whitespace/control chars) with `'`; `buildCsvContent` applies `formatCsvCell` (with `""` escaping) to **both headers and all row cells**. Tested in `csvSecurity.test.ts` and `securityHardening.test.ts`. | None. | **VERIFIED** |
| `public/sw.js:4-99` | Cache poisoning (SPA HTML fallback under hashed asset URLs), unbounded `PAGE_CACHE`, caching `no-store`/`private`/non-`basic` responses, unguarded `new URL`. | Verified directly: `STATIC_CACHE = 'nameforge-static-v2'`, `PAGE_CACHE = 'nameforge-pages-v2'`, `MAX_PAGE_CACHE_ENTRIES = 60`, `isCacheableResponse`, `isExpectedAssetMime`, query-string bypass, `try/catch` URL parsing. **Independent review caught a minor case-sensitivity mismatch** (`HASHED_ASSET` uses `/i` while `isExpectedAssetMime` checked lowercase extensions). **Fixed in this review** (`pathLower = String(pathname || '').toLowerCase()`) and verified behaviorally via `node:vm` in test #14. | Low — cache bump safely prunes `v1` caches on activate. | **FIXED AND TESTED** |
| `src/App.tsx:113-124,183-190,424-443` | `__route` control-char/backslash confusion, unguarded `decodeURIComponent` on `categories/`, analytics query-string leakage. | Verified directly: `__route` strips control chars, normalizes `\` → `/`, strips leading `/+` before passing to `withAppBasePath()` (`src/utils/sitePath.ts`, always same-origin relative path). Both `categories/` and `generator/` wrap `decodeURIComponent` in `try/catch`. `gtag('event', 'page_view', ...)` sends pathname-only `canonicalUrl` and `window.location.pathname`. | Low. | **FIXED AND TESTED** |
| `src/services/settings.ts:304-333` | `resetAllLocalData()` omitted `'nf_name_designs_v1'` (`CreativeStudioView.tsx:103`). | Verified directly: all 8 workspace keys including `'nf_name_designs_v1'` plus all `nameforge_rating_*` keys are deleted; `nameforge_settings` is preserved intentionally. Note: `localStorage` is plain text (not encrypted), as expected for an account-free local-first static site. | None. | **FIXED AND TESTED** |
| `.github/workflows/*.yml` (all 9 workflows) | Mutable action tags (`@v4`, `@stable`), broad token permissions, missing timeouts/concurrency. | Verified all 9 workflows pin external actions to 40-char commit SHAs (`securityHardening.test.ts` #12), enforce `contents: read` at workflow/build scope, isolate `pages: write` / `id-token: write` strictly to `github-pages-deploy.yml` `deploy` job, and contain zero `secrets.*`, `CLOUDFLARE`, `CF_API`, `GH_TOKEN`, or `run:`-interpolated `${{ inputs.* }}` / `${{ github.event.* }}`. | Low — Dependabot Actions updates recommended so SHAs stay fresh. | **FIXED AND TESTED** (live GitHub runner execution not tested here) |
| Dependencies (`npm audit`, `npm outdated`) | Known dependency vulnerabilities or unsafe overrides. | Verified `npm audit --json`: **0 vulnerabilities** (`prod: 7`, `dev: 298`, `optional: 109`, `total: 304`). `overrides: { "rollup": "4.67.2" }`, `allowScripts: { "esbuild": true }`. `npm outdated --json` shows 4 compatible minor/patch updates (`@types/react`, `playwright`, `tsx`, `lighthouse`) and 6 major bumps intentionally deferred for React 18 / Vite 6 / TS 5 compatibility. | Low. | **VERIFIED** (`npm ci` not executed) |
| Working-tree secret scan | Embedded credentials/keys/env files. | Regex scan found zero private keys/tokens; `.gitignore` excludes `.env`, `.env.*`, `*.pem`, `*.key`, `*.p12`, `*.pfx`, `id_rsa`, `id_ed25519`, `dist/`, `artifacts/`, `*.log`; `.env.example` contains 4 commented optional script vars; zero runtime `console.log()` calls in `src/`. Public IDs `GTM-T3ZZS4XC`, `G-4S7DYXJR75`, `google-site-verification` preserved. | Cannot verify historical commits without `.git`. | **VERIFIED** (working tree only) / **NOT VERIFIED** (Git history) |

---

## 3. Resolution of the Three Previously Open Issues

### Issue 1 — Unpinned Upstream Archive Checksums (`.github/workflows/official-corpus-preproduction.yml`)
- **Investigation:**
  - `https://www.insee.fr/fr/statistiques/8595130` (July 2026 release) does **not** publish an official SHA-256 checksum.
  - Direct HTTPS fetch of `https://www.insee.fr/fr/statistiques/fichier/8595130/prenoms-2025-nat_csv.zip` returned **HTTP 200** (`4,348,158` bytes, `content-type: application/zip`, 2026-12-25) with SHA-256: `4c3662bbc75a021a2203b9bed0beff7e85c7928779b88602814ed407cfee512e`.
  - Direct HTTPS fetch of `https://www.ssa.gov/oact/babynames/names.zip` returned **HTTP 403** (`399` bytes) from this environment.
- **Resolution (no fabricated hashes):**
  - Pinned INSEE's **TOFU SHA-256** (`DEFAULT_INSEE_SHA256`) with explicit provenance comments documenting that it was recorded via direct HTTPS fetch on 2026-12-25 because INSEE does not publish an official digest.
  - Added optional `workflow_dispatch` inputs (`expected_insee_sha256`, `expected_ssa_sha256`) passed safely via **`env:` variables** (never interpolated into `run:` scripts), validated against `^[0-9a-fA-F]{64}$`, and verified fail-closed via `sha256sum -c -`.
  - Left SSA unpinned when no `expected_ssa_sha256` input is provided (honest status logged instead of inventing a hash).
  - Replaced spoofed `Mozilla/5.0` prefix in `--user-agent` with `NameForgeCorpusAudit/1.0`.
- **Status:** **FIXED BUT NOT FULLY VERIFIED** (workflow verified statically and by test #15; cannot execute GitHub Actions runner or fetch SSA HTTP 403 here).

### Issue 2 — Missing `scripts/lighthouse-audit.mjs`
- **Investigation:** `package.json:21`, `.github/workflows/deploy-pages.yml:59`, and `.github/workflows/development-quality.yml:53` invoked `npm run audit:lighthouse` (`node scripts/lighthouse-audit.mjs`), which was missing even though `lighthouse` `13.5.0` and `playwright` were already installed and documented in `docs/QUALITY.md` and `docs/TESTING.md`.
- **Resolution:** Implemented `scripts/lighthouse-audit.mjs` to audit desktop and mobile against `LIGHTHOUSE_BASE_URL || 'http://127.0.0.1:4173/'` (auto-starting `vite preview --host 127.0.0.1 --port 4173 --strictPort` when needed) and write HTML, JSON, and `summary.json` reports to `artifacts/lighthouse/`.
- **Execution evidence:** Ran successfully (exit code `0`), generating 3.5 MB of reports:
  - Desktop: Performance **97**, Accessibility **100**, Best Practices **100**, SEO **100**.
  - Mobile: Performance **58**, Accessibility **100**, Best Practices **100**, SEO **100**.
- **Status:** **FIXED AND TESTED**.

### Issue 3 — Missing `npm audit` Step in `.github/workflows/development-quality.yml`
- **Investigation:** `deploy-pages.yml:37-41` ran `npm audit --json` and failed on any vulnerability, whereas `development-quality.yml` omitted dependency auditing on non-`main` branches.
- **Resolution:** Added the exact same `npm audit --json` fail-closed gate to `.github/workflows/development-quality.yml` prior to type-checking.
- **Status:** **FIXED AND TESTED** (verified statically by test #15; live GitHub Actions runner not executed).

---

## 4. Detailed Change Inventory (This Review + Prior Hardening)

| File | Change Type | Summary |
| --- | --- | --- |
| `src/services/storage.ts` | Modified | Import limits, `safeTrim` (updated in review: slice-before-sanitize + lookbehind regex for consecutive lone low surrogates), depth/byte checks, ISO date & color sanitization across all APIs, `getGenerationHistory` normalization, note capping, atomic rollback. |
| `public/sw.js` | Modified | Bumped to `v2`, `isCacheableResponse`, `isExpectedAssetMime` (updated in review: case-insensitive `pathLower`), `MAX_PAGE_CACHE_ENTRIES = 60`, query bypass, safe URL parsing. |
| `scripts/lighthouse-audit.mjs` | **Added** | Restores `npm run audit:lighthouse` for local QA and both CI workflows. |
| `.github/workflows/development-quality.yml` | Modified | Pinned SHAs + added fail-closed `npm audit --json` gate. |
| `.github/workflows/official-corpus-preproduction.yml` | Modified | Pinned SHAs + INSEE TOFU SHA-256 verification + optional fail-closed SSA input + `env:` passing + non-spoofed User-Agent. |
| `.github/workflows/*.yml` (remaining 7) | Modified | Pinned all actions to verified 40-char commit SHAs; least-privilege permissions, timeouts, concurrency, Node `22.19.0`. |
| `src/tests/securityHardening.test.ts` | **Added / Expanded** | Expanded from 12 to **15** checks: ES2018 lone-surrogate & split-emoji test, `node:vm` behavioral execution of `public/sw.js` helpers, and CI gate checks. |
| `public/_headers` | **Added** | HSTS, `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `COOP`, hash-based CSP (no `'unsafe-inline'`/`'unsafe-eval'` in `script-src`), cache rules. |
| `scripts/prepare-cloudflare-pages.mjs` | Modified | Verifies `dist/_headers` exists in production build. |
| `index.html` | Modified | Replaced inline Google Fonts `onload` attribute with `addEventListener` + `DOMContentLoaded` fallback inside hashed boot script. |
| `src/views/MyNamesView.tsx` | Modified | Pre-read `file.size` limit, string check, `reader.onerror`, localized errors. |
| `src/services/settings.ts` | Modified | Added `'nf_name_designs_v1'` to `resetAllLocalData()`. |
| `src/App.tsx` | Modified | Sanitized `__route`, guarded `categories/` `decodeURIComponent`, pathname-only analytics `page_view`. |
| `src/i18n/moduleLabels.ts` | Modified | Added `fileTooLarge`, `tooManyRecords`, `nestingTooDeep` across 28 locale entries; fixed `pl` & `da` typos. |
| `vite.config.ts`, `package.json` | Modified | `127.0.0.1`, `strictPort: true`, removed `allowedHosts: true`, `sourcemap: false`, added `securityHardening.test.ts` to `npm test`. |
| `scripts/siteMetadata.test.mjs` | Modified | Matched `/nameforge-static-v\d+/`. |

---

## 5. Exact Test & Verification Evidence

| Command / Check | Exit Code | Key Output / Counts | Status |
| --- | --- | --- | --- |
| `npx tsx src/tests/securityHardening.test.ts` | `0` | `Security hardening regression checks passed (15/15).` | **PASS** |
| `npm test` (29 chained test suites) | `0` | All 29 suites passed: `catalog.test.ts` (4/4 — 40 families, 224 subfamilies, 3,500 categories), `all16LocalesCoverage.test.ts` (4/4 — 234 × 16 = 3,744 smoke checks), `linguisticRules.test.ts` (71/71), `datasetManifest.test.ts` (6/6), `corpusImportContract.test.ts` (26/26), `csvSecurity.test.ts`, `settings.test.ts`, `projectStorage.test.ts`, `siteMetadata.test.mjs`, and `securityHardening.test.ts` (15/15). 0 failed, 0 skipped. | **PASS** |
| `NODE_ENV=production npm run build && node scripts/generatedSeoPages.test.mjs` | `0` | Built in `9.10s`; `3824` landing pages + `1` removed-locale 404; `18` child sitemaps; `3827` unique URLs; `3955` dist files; `_headers` verified; phrase-bank quarantine passed (80 assets scanned). | **PASS** |
| `npm audit --json` | `0` | `info: 0, low: 0, moderate: 0, high: 0, critical: 0, total: 0` (`304` total packages). | **PASS** |
| `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=... node scripts/lighthouse-audit.mjs` | `0` | Desktop: `97 / 100 / 100 / 100`. Mobile: `58 / 100 / 100 / 100`. All 5 report files written (`3.5M`). | **PASS** |
| `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=... node scripts/visual-qa.mjs` | `0` | `testedCombinations: 57`, `failureCount: 0`, `failures: []`. | **PASS** |
| Headless Chromium CSP test (`dist/` + `public/_headers` minus `upgrade-insecure-requests` on HTTP) | `0` | All 5 EN routes (`/`, `/categories`, `/generator/fantasy`, `/my-names`, `/creative-studio/text-styles`) + `/ (ar)` (`dir: "rtl"`, `lang: "ar"`) rendered cleanly; `fontRel: "stylesheet"`; `cspViolations: []`; `consoleOrPageErrors: []`. | **PASS** |
| Inline script SHA-256 hash check (`index.html` & `dist/index.html`) | `0` | Both hashes identical and present in `public/_headers`. | **PASS** |
| Live production header check (`curl -sSI https://nameforge-bhk.pages.dev/`) | `0` | Confirmed `public/_headers` is **not yet deployed** (missing `CSP`, `HSTS`, `X-Frame-Options`, `Permissions-Policy`, `COOP`). | **NOT LIVE YET** |
| `compile_applet` & `lint_applet` (`tsc --noEmit`) | `0` | Verified after all edits (final run below). | **PASS** |

*Note:* Initial `NODE_ENV=production npm run build` caught `TS2550` (`toWellFormed` unavailable under repo's `tsconfig.json` lib target) in the newly added test assertion #13; replaced immediately with an ES2018-compatible regex check without modifying `tsconfig.json`, and all subsequent builds passed with exit code `0`.

---

## 6. Remaining Risks & Recommended Next Steps

1. **Git history secret scan (`NOT VERIFIED`):** Run `gitleaks detect` or `trufflehog` on the real Git repository clone, and enable GitHub Secret Scanning + Push Protection.
2. **Deploy preview & live header check (`FIXED BUT NOT FULLY VERIFIED`):** Deploy `public/_headers` to a Cloudflare Pages preview branch first, inspect browser console for any CSP blocks from GTM (`GTM-T3ZZS4XC`) or Cloudflare edge-injected scripts (Web Analytics, Email Obfuscation, Rocket Loader), then promote and re-verify with `curl -sSI https://nameforge-bhk.pages.dev/`.
3. **Mobile Lighthouse performance (`58/100`):** Accessibility, Best Practices, and SEO are `100/100` on both desktop and mobile; mobile Performance remains an optimization opportunity (not a security defect).
4. **SSA archive verification:** When running `official-corpus-preproduction.yml` from a network that can reach `ssa.gov`, record and pass `expected_ssa_sha256` (and refresh `DEFAULT_INSEE_SHA256` on annual INSEE updates).
5. **GitHub repository settings & dual deployment:** Confirm branch protection, default read-only `GITHUB_TOKEN`, Dependabot (including Actions SHA updates), and whether `.github/workflows/github-pages-deploy.yml` should remain active alongside Cloudflare Pages.
6. **Local storage confidentiality:** Browser `localStorage` is plain text by design for an account-free static app; do not store secrets there and never describe it as encrypted.
7. **Container proxy note:** Pass `VITE_DEV_HOST=0.0.0.0` and explicit `VITE_ALLOWED_HOSTS` via environment variables only when running behind a trusted reverse proxy.
