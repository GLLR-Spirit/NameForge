# NameForge — Security Remediation & CI/CD Reliability Report

**Date:** 2026-12-25  
**Repository:** `https://github.com/GLLR-Spirit/NameForge` (GitHub `main` inspected read-only at `2a7f5ef4f2ed54da037834bff9d26a34e0359ca6`)  
**Production:** `https://nameforge-bhk.pages.dev/`  
**Workspace note:** Local environment is a non-Git snapshot (`git status` fails with `not a git repository`). No commits, pushes, merges, deployments, or GitHub/Cloudflare setting changes were made.

Status labels used exclusively in this report: `VERIFIED`, `FIXED AND TESTED`, `PARTIALLY VERIFIED`, `UNVERIFIED`, `OPEN`.

---

## 1. Summary of Issues Remediated & Verified

| ID | Issue | Root Cause | Remediation | Status |
| --- | --- | --- | --- | --- |
| **CI-01** | `Generator before-after comparison` (`generator-quality-comparison.yml`, run `51768726067`) failed on missing `BASELINE_REF` `7db8a742906000106c5bc43b99238ea6c60caee3` | Commit does not exist in GitHub `main`, `integrate/google-tag-manager-2026-11-28`, tags (`NONE`), or PR head refs `#1`–`#13` (**HTTP 422**). | Kept original SHA constant (no arbitrary substitution with `main`). Added optional `workflow_dispatch` input `baseline_ref` passed via `env:`, pre-flight `git cat-file -e`, `comparison-status.json`, and explicit `PASS` / `SKIPPED` / `FAIL` summary in `$GITHUB_STEP_SUMMARY`. | `PARTIALLY VERIFIED` (local edits complete; GitHub runner execution pending push) |
| **CI-02** | `Diversity selector A/B comparison` (`generator-diversity-selector-baseline.yml`, run `51768725956`) failed on missing `BEFORE_SELECTOR_REF` `ef2a8376d538bc5fa5a942d8eaf2892866fab6ca` | Commit does not exist in any branch, tag, or PR head ref on GitHub (**HTTP 422**). | Kept original SHA constant. Added optional `workflow_dispatch` input `before_selector_ref` passed via `env:`, pre-flight `git cat-file -e`, `comparison-status.json`, and explicit `PASS` / `SKIPPED` / `FAIL` summary in `$GITHUB_STEP_SUMMARY`. | `PARTIALLY VERIFIED` (local edits complete; GitHub runner execution pending push) |
| **CI-03** | `Native name bank preproduction` (`native-bank-preproduction.yml`, run `51768726072`) failed with `Unexpected source SHA-256: 843acaddbb1056a73211e2fa4712c42da9681b6d67f37c71b446fdee12389ff5` | **Byte-for-byte proven:** the 3-byte UTF-8 BOM (`\xef\xbb\xbf`) was stripped from `docs/corpus-preproduction/raw/ru/names.csv` (`873,325` bytes vs authoritative `873,328` bytes; `upstream[3:] == local` is `True`). | Restored exact upstream bytes from `mdanina/nen-imena-dataset@38b3cad3aa123326be8bb97b0e9a3c0e5c7f54e6:data/names.csv` (verified SHA-256 `a8baa5aac8edf49ec317f3d6ba2556e3b12d63de883b2ee4150fd7ee57f62a77` and Git blob SHA-1 `58478fe0d910ac400be6ba25022fcd1a7e932428`). `EXPECTED_SHA256` kept unchanged. Added BOM/byte-size diagnostics in `prepare_russian_native_bank.py` and explicit raw `sha256sum -c SHA256SUMS` step in `native-bank-preproduction.yml`. | `FIXED AND TESTED` (local restoration + checks passed; awaits push to re-run CI) |
| **CI-04** | `Official corpus preproduction audit` (`official-corpus-preproduction.yml`, run `51768726022`) reported overall green despite SSA HTTP 403 (`PARTIAL_INSEE_ONLY_SSA_UNAVAILABLE`) | Workflow lacked a `$GITHUB_STEP_SUMMARY` and `::warning::` annotation distinguishing partial INSEE-only runs from full INSEE + SSA runs. | Updated `scripts/audit_official_name_archives.py` to emit `fullyValidated`, `sourceStatus` (`insee: VERIFIED`, `ssa: UNAVAILABLE`), and an explicit partial-validation banner in `report.md`. Updated `official-corpus-preproduction.yml` to publish a source verification summary and emit `::warning::` when `fullyValidated` is `false`. Checksums and non-spoofed `User-Agent: NameForgeCorpusAudit/1.0` preserved. | `FIXED AND TESTED` (verified locally on live INSEE archive: 724,645 rows, SSA 0) |
| **SEC-01** | Live Cloudflare Pages security headers & CSP (`public/_headers`) | Earlier audit ran before deployment. | Independently tested live responses on **2026-12-25** across `/`, `/categories`, `/generator/fantasy`, `/my-names`, `/creative-studio/text-styles`, and `/sw.js` — all return **HTTP 200** with `Strict-Transport-Security`, hash-based `Content-Security-Policy` (no `'unsafe-inline'`/`'unsafe-eval'` in `script-src`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `Cross-Origin-Opener-Policy`. `/sw.js` returns `Cache-Control: no-cache, must-revalidate`. Live headless Chromium test on `https://nameforge-bhk.pages.dev/` reported `cspViolations: []`, `consoleOrPageErrors: []`, `fontRel: "stylesheet"`. | `VERIFIED` |
| **SEC-02** | Vite dev/preview server exposure (`vite.config.ts`, `package.json`) | Prior snapshot had `host: '0.0.0.0'` and `allowedHosts: true`. | Verified defaults to `127.0.0.1`, `strictPort: true`, `allowedHosts: true` removed (opt-in `VITE_ALLOWED_HOSTS` allowlist), `build.sourcemap: false`. | `VERIFIED` |
| **SEC-03** | JSON/CSV import & storage hardening (`src/services/storage.ts`, `src/views/MyNamesView.tsx`, `src/utils/csv.ts`, `src/services/settings.ts`) | Oversized/deep imports, lone surrogates, unnormalized history/colors, incomplete rollback, omitted `nf_name_designs_v1` in reset. | Verified all limits, slice-before-surrogate-sanitize regex (`safeTrim`), atomic rollback, header+cell CSV formula escaping, and full local reset including `nf_name_designs_v1`. | `FIXED AND TESTED` |
| **SEC-04** | Service Worker cache safety (`public/sw.js`) | Unchecked MIME/cacheability, unbounded page cache, case-sensitive extension check. | Verified `v2` caches, `isCacheableResponse`, case-insensitive `isExpectedAssetMime`, `MAX_PAGE_CACHE_ENTRIES = 60`, query bypass, safe URL parsing. Tested via `node:vm` in `securityHardening.test.ts`. | `FIXED AND TESTED` |
| **SEC-05** | Routing & analytics privacy (`src/App.tsx`) | `__route` normalization, `categories/` `decodeURIComponent` guard, analytics query strings. | Verified `__route` sanitization, `try/catch` decode, pathname-only `gtag` `page_view`. | `VERIFIED` |
| **SEC-06** | GitHub Actions supply chain (all 9 `.github/workflows/*.yml`) | Previously mutable tags, missing `npm audit` on `development-quality.yml`, missing `scripts/lighthouse-audit.mjs`. | All 9 workflows pinned to verified 40-char commit SHAs, least-privilege permissions, zero `secrets.*`, zero `run:`-interpolated `inputs.*`, `npm audit --json` gate in both `deploy-pages.yml` and `development-quality.yml`, working `scripts/lighthouse-audit.mjs`. | `PARTIALLY VERIFIED` (static & local checks passed; `development-quality.yml` not yet executed on GitHub) |
| **SEC-07** | Dependencies (`npm audit --json`) | Track known advisories. | `0` vulnerabilities across `304` packages (`prod: 7`, `dev: 298`, `optional: 109`). | `VERIFIED` |
| **SEC-08** | Git history secret scan | Potential past secrets in commit history. | Local workspace has no `.git` directory; working-tree scan found zero private keys/tokens and clean `.gitignore`/`.env.example`. Historical scan requires local Git clone or GitHub Secret Scanning. | `UNVERIFIED` |
| **SEC-09** | GitHub repository settings (Secret Scanning, Push Protection, Dependabot, branch protection, default token permissions) | Not readable via unauthenticated public API. | Requires manual inspection in GitHub repository settings. | `OPEN` |
| **SEC-10** | SSA upstream archive (`https://www.ssa.gov/oact/babynames/names.zip`) | Returned HTTP `403` from both this container and GitHub runner; no authoritative SHA-256 can be verified here. | Left unpinned unless `expected_ssa_sha256` input is explicitly supplied (fail-closed validation when provided). Marked `UNAVAILABLE` in reports. | `OPEN` |
| **SEC-11** | Mobile Lighthouse Performance (`58/100`) | Performance optimization opportunity (Accessibility, Best Practices, SEO are `100/100` on desktop and mobile). | Tracked separately from security hardening. | `OPEN` |

---

## 2. Files Modified in This Remediation

- `docs/corpus-preproduction/raw/ru/names.csv` — restored exact upstream bytes (`873,328` bytes, with UTF-8 BOM, SHA-256 `a8baa5aac8edf49ec317f3d6ba2556e3b12d63de883b2ee4150fd7ee57f62a77`).
- `scripts/prepare_russian_native_bank.py` — added observed vs expected SHA-256, byte count, and `utf8_bom` diagnostic message (kept `EXPECTED_SHA256` unchanged).
- `.github/workflows/native-bank-preproduction.yml` — added explicit raw `sha256sum -c SHA256SUMS` verification step before running the converter.
- `.github/workflows/generator-quality-comparison.yml` — added pre-flight baseline existence check, optional `workflow_dispatch` `baseline_ref` input via `env:`, `comparison-status.json`, and explicit `PASS` / `SKIPPED` / `FAIL` summary.
- `.github/workflows/generator-diversity-selector-baseline.yml` — same `PASS` / `SKIPPED` / `FAIL` baseline handling for `ef2a8376d538bc5fa5a942d8eaf2892866fab6ca`.
- `scripts/audit_official_name_archives.py` — added `fullyValidated`, `sourceStatus`, and explicit partial-validation banner + source verification table in `report.md`.
- `.github/workflows/official-corpus-preproduction.yml` — added `::warning::` annotation and `$GITHUB_STEP_SUMMARY` step distinguishing `PARTIAL_INSEE_ONLY_SSA_UNAVAILABLE` from full INSEE + SSA validation.
- `reports/SECURITY-AUDIT.md` & `walkthrough.md` — updated with verified evidence and strict status labels.

---

## 3. Exact Test Evidence

| Verification | Exit Code | Actual Result | Label |
| --- | --- | --- | --- |
| Restore & verify `docs/corpus-preproduction/raw/ru/names.csv` vs `mdanina/nen-imena-dataset@38b3cad3` | `0` | `873,328` bytes, SHA-256 `a8baa5aac8edf49ec317f3d6ba2556e3b12d63de883b2ee4150fd7ee57f62a77`, Git blob SHA-1 `58478fe0d910ac400be6ba25022fcd1a7e932428`. `raw/ru/SHA256SUMS`: all 3 `OK`. `staged/ru/SHA256SUMS`: both `OK`. | `VERIFIED` |
| `python3 -m unittest scripts/tests/test_prepare_russian_native_bank.py` & `--check-only` | `0` | `6/6` tests `OK`; `Russian preproduction files match the pinned source.` | `VERIFIED` |
| BOM-stripped temp copy test against `prepare_russian_native_bank.py` | `1` (expected fail) | `Unexpected source SHA-256: 843acadd... (expected a8baa5aa..., bytes=873325, utf8_bom=False)` | `FIXED AND TESTED` |
| `scripts/audit_official_name_archives.py` on live INSEE archive (no SSA) | `0` | `status: "PARTIAL_INSEE_ONLY_SSA_UNAVAILABLE"`, `fullyValidated: false`, `insee: VERIFIED (724,645)`, `ssa: UNAVAILABLE (0)`, `report.md` renders explicit partial banner. | `FIXED AND TESTED` |
| `npm test` (29 suites incl. `securityHardening.test.ts` 15/15) | `0` | All 29 suites passed (3,500 catalog entries, 234 × 16 = 3,744 locale smoke checks, 71/71 linguistic rules, 26/26 corpus contract, CSV, storage, settings, SW VM checks, metadata). | `VERIFIED` |
| `npm audit --json` | `0` | `info: 0, low: 0, moderate: 0, high: 0, critical: 0, total: 0` (`304` packages). | `VERIFIED` |
| `NODE_ENV=production npm run build && node scripts/generatedSeoPages.test.mjs` | `0` | Built in `12.73s`; `3,824` landing pages + `1` removed-locale 404; `18` child sitemaps; `3,827` unique URLs; `3,955` dist files; `_headers` verified; phrase-bank quarantine passed. | `VERIFIED` |
| Live Cloudflare Pages header check (`curl -sSI` on 6 paths) | `0` | `/`, `/categories`, `/generator/fantasy`, `/my-names`, `/creative-studio/text-styles`, `/sw.js` all HTTP `200` with all 7 security headers; `/sw.js` serves `no-cache, must-revalidate`. | `VERIFIED` |
| Live Chromium CSP check (`https://nameforge-bhk.pages.dev/`) | `0` | HTTP `200`, `rootLen: 5834`, `fontRel: "stylesheet"`, `cspViolations: []`, `consoleOrPageErrors: []`. | `VERIFIED` |
| `PyYAML` parsing of edited workflows | — | `PyYAML` not installed in container; YAML syntax will be verified automatically by GitHub Actions on push. | `UNVERIFIED` |
| Prior run `scripts/lighthouse-audit.mjs` & `scripts/visual-qa.mjs` (same app source) | `0` | Desktop `97/100/100/100`, Mobile `58/100/100/100`; Visual QA `57/57` (`0` failures). | `VERIFIED` |

---

## 4. Manual GitHub & Cloudflare Checklist

Verify directly in the web dashboards (not readable via unauthenticated API):
- [ ] **GitHub — Secret Scanning & Push Protection** enabled.
- [ ] **GitHub — Dependabot alerts & security updates** enabled (including `github-actions` ecosystem to keep pinned SHAs current).
- [ ] **GitHub — Branch protection / ruleset on `main`**: require PR review, require passing status checks, disallow force pushes and deletions.
- [ ] **GitHub — Default `GITHUB_TOKEN` permission**: set to **Read repository contents and packages permissions**.
- [ ] **GitHub — `github-pages-deploy.yml`**: confirm whether GitHub Pages should stay active alongside Cloudflare Pages.
- [ ] **GitHub — Local Git history secret scan**: run `gitleaks detect` or `trufflehog` on the full clone.
- [ ] **Cloudflare — SSL/TLS & Edge features**: confirm Always Use HTTPS, TLS 1.2+, and verify any future GTM tags or Cloudflare Web Analytics scripts do not trigger CSP violations.
