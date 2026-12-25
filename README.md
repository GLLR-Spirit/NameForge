# NameForge

<p align="center">
  <strong>Forge names that are memorable & authentic.</strong><br />
  A multilingual naming platform for characters, worlds, games, stories, brands and creative projects.
</p>

<p align="center">
  <a href="https://nameforge-bhk.pages.dev/"><img alt="Live website" src="https://img.shields.io/badge/Website-Visit%20NameForge-6D5CE8?style=for-the-badge" /></a>
  <a href="https://github.com/GLLR-Spirit/NameForge"><img alt="GitHub repository" src="https://img.shields.io/badge/GitHub-Source-181717?style=for-the-badge&logo=github" /></a>
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white" />
  <img alt="Languages" src="https://img.shields.io/badge/Languages-16-0F766E" />
  <img alt="Catalogue" src="https://img.shields.io/badge/Catalogue-3%2C500%20categories-9A6B3F" />
</p>

**Live application:** <https://nameforge-bhk.pages.dev/>

NameForge is a browser-based naming and creative workspace. It combines a large, searchable catalogue with category-aware name generation, dedicated generator studios, language-specific generation rules and tools for organizing or transforming creative text.

It is built for people developing fictional universes, RPG campaigns, games, stories, online identities, products, businesses and other creative projects.

---

## Contents

- [Product overview](#product-overview)
- [Explore the application](#explore-the-application)
- [Catalogue and generation architecture](#catalogue-and-generation-architecture)
- [How name generation works](#how-name-generation-works)
- [Language support](#language-support)
- [Creative Studio](#creative-studio)
- [My Names workspace](#my-names-workspace)
- [Privacy and data storage](#privacy-and-data-storage)
- [Technology stack](#technology-stack)
- [Application architecture](#application-architecture)
- [Run NameForge locally](#run-nameforge-locally)
- [Build and quality checks](#build-and-quality-checks)
- [SEO, hosting and PWA](#seo-hosting-and-pwa)
- [Security and responsible use](#security-and-responsible-use)
- [Known limitations](#known-limitations)
- [Project documentation](#project-documentation)
- [License and third-party data](#license-and-third-party-data)
- [Project links](#project-links)

---

## Product overview

NameForge is organized around three complementary areas:

1. **Discover** — browse a structured catalogue of naming ideas and creative categories.
2. **Generate** — create category-relevant suggestions using language-aware rules and generation strategies.
3. **Organize and refine** — save results, build collections, keep project notes and use the Creative Studio to transform text.

### Project at a glance

| Area | Current project scope |
|---|---:|
| Catalogue categories | **3,500** |
| Catalogue families | **40** |
| Catalogue subfamilies | **224** |
| Official priority locales | **16** |
| Dedicated generator studios | **234** |
| Generator vocabulary styles | **351** |
| Static generator landing pages | **3,744** |
| Family landing pages | **80** |

The catalogue and the dedicated studios serve different purposes:

- The **3,500 catalogue categories** provide broad, searchable coverage. Category pages use the catalogue generation path.
- The **234 dedicated generator studios** provide the richer, specialized generator experience, with generator-specific editorial content and controls.
- The catalogue is not a claim that 3,500 independent algorithms have been written. Categories share the underlying generation engine while retaining their own category metadata and generation context.

The canonical catalogue counts are maintained in `src/data/catalog/catalogManifest.ts`. Generator metadata is maintained in `src/data/generators.ts`.

---

## Explore the application

| Area | What it does | Link |
|---|---|---|
| Home | Discover NameForge, explore featured ideas and try generation. | [Open Home](https://nameforge-bhk.pages.dev/) |
| Categories | Search, filter and browse the complete naming catalogue by family and subfamily. | [Explore Categories](https://nameforge-bhk.pages.dev/categories) |
| Category page | Open an individual catalogue category and generate suggestions for that subject. | [Browse the catalogue](https://nameforge-bhk.pages.dev/categories) |
| Generator studio | Use a dedicated generator with its own content and configuration. | [Explore generators](https://nameforge-bhk.pages.dev/generator/fantasy) |
| My Names | Manage saved names, favourites, collections, notes and project material. | [Open My Names](https://nameforge-bhk.pages.dev/my-names) |
| Creative Studio | Transform text, create usernames, explore symbols and prepare bios or captions. | [Open Creative Studio](https://nameforge-bhk.pages.dev/creative-studio/text-styles) |

### Catalogue families

The 40 catalogue families cover a wide range of creative domains, including:

- Fantasy, mythology and fantastic creatures.
- Dragons, magic, kingdoms and medieval settings.
- Gaming, esports, anime, manga and tabletop RPGs.
- Science fiction, cyberpunk, space and futuristic concepts.
- Horror, gothic fiction, vampires and supernatural themes.
- Warriors, peoples, races, clans and organizations.
- Nature, elements, animals, places and geography.
- Objects, artifacts, equipment and fictional technology.
- Business, brands, startups, services and hospitality.
- Arts, media, music, cinema, science and technology.
- History, cultures, languages, scripts and conceptual themes.

The catalogue is searchable and supports family, subfamily and other category filters. Its family and category data are loaded from dedicated modules rather than being embedded into one oversized page component.

---

## Catalogue and generation architecture

NameForge combines a broad catalogue with two generation entry points.

### 1. Dedicated generator studios

The 234 dedicated studios are defined in `src/data/generators.ts`. They use generator metadata, style vocabularies and specialized editorial content.

A dedicated studio can provide controls such as:

- Style or subcategory.
- Desired name length.
- Output format.
- Quantity.
- Generation language.
- Optional gender nuance where relevant.
- Optional inspiration keyword.

The controls available depend on the generator. Not every option applies to every category.

### 2. Catalogue category generation

The catalogue contains 3,500 categories organized into 40 families and 224 subfamilies. An individual category page resolves its metadata and uses the catalogue generation engine to produce suggestions in the selected language.

This makes the catalogue broader than the set of dedicated studios without pretending that every catalogue entry has a separate hand-written algorithm.

### 3. Shared generation infrastructure

Both paths rely on reusable generation and language services. The architecture separates:

- Category and generator metadata.
- Vocabulary, styles and phrase data.
- Language and script profiles.
- Candidate construction and selection.
- Quality checks and linguistic safeguards.
- Saved results and generation history.

Relevant implementation areas include `src/services/`, `src/engine/`, `src/data/` and `src/i18n/`.

---

## How name generation works

NameForge uses several construction strategies rather than applying one universal random-word formula to every category.

| Strategy | Typical use |
|---|---|
| Syllable-based construction | Fictional names and stylized names that benefit from phonetic assembly. |
| Whole-word selection | Categories where source tokens should remain intact, including selected non-Latin vocabularies. |
| Language-aware roots and profiles | Category generation adapted to the selected language and writing system. |
| Curated phrase banks | Selected sentence-like categories and venue-oriented generators. |
| Attested-name records | The baby-name area, where sourced names are kept distinct from invented constructions. |
| Candidate scoring and diversity selection | Ranking, filtering and reducing repetitive suggestions. |

### Generation pipeline

At a high level, the engine:

1. Resolves the requested generator or catalogue category.
2. Loads its metadata, vocabulary and applicable language profile.
3. Selects a construction strategy suited to the category.
4. Builds candidate names or phrases.
5. Applies normalization, linguistic rules and category-specific assembly.
6. Scores and filters candidates, including duplicate and diversity handling.
7. Returns the requested suggestions and records generation history where applicable.

### Language is not just interface translation

The interface language and generation language are separate settings. Changing the interface to French does not automatically mean that every generated name must use French phonetics.

The generation engine uses language-specific data and rules where available. Transliteration is not the same as semantic translation, and an invented name should not be interpreted as a real word or a historically attested name.

### Reproducible generation

The shared generator API accepts an optional seed. When the same seed and generation options are used, the engine can reproduce the same batch. The seed is currently available to code and tests; it is not exposed as a standard control in the user interface.

### Name meanings and origins

NameForge distinguishes invented constructions from attested names:

- Invented names are creative suggestions. They do not automatically have a real etymology or documented meaning.
- Attested baby-name records may include sourced meanings and origins.
- Automated quality scores are signals for internal evaluation; they are not proof of linguistic naturalness, cultural appropriateness or legal availability.

---

## Language support

NameForge focuses on **16 official priority locales**.

| Language | Canonical locale |
|---|---|
| English | `en` |
| French | `fr` |
| Spanish | `es` |
| German | `de` |
| Portuguese | `pt` |
| Japanese | `ja` |
| Simplified Chinese | `zh-CN` |
| Korean | `ko` |
| Arabic | `ar` |
| Russian | `ru` |
| Italian | `it` |
| Hindi | `hi` |
| Turkish | `tr` |
| Polish | `pl` |
| Dutch | `nl` |
| Indonesian | `id` |

### Locale and script handling

- English and French are the source/reference UI locales.
- Arabic uses right-to-left layout handling.
- Simplified Chinese uses the canonical BCP-47 locale `zh-CN`; internal dictionaries use the data key `zh`.
- Japanese, Chinese and Korean use their respective writing-system handling.
- Unsupported or retired locale codes resolve through the explicit locale fallback policy.

### Translation review status

The application has a 16-locale registry and language-aware generation infrastructure. Automated coverage is not equivalent to human translation approval.

The current locale registry marks English and French UI as verified. The other priority locales remain awaiting review, and no locale is marked as independently validated by a native human reviewer. This distinction is intentional: passing a software test does not establish native-speaker quality.

See [Internationalization](docs/I18N.md) for the canonical locale policy and review status.

---

## Creative Studio

The Creative Studio brings several text-creation utilities together under one workspace.

| Tool | Purpose |
|---|---|
| Text Styles | Apply Unicode text styles and visual typographic treatments. |
| Symbols & Text Art | Explore symbols, compose text-art layouts and work with visual text elements. |
| Username Designer | Create and refine username ideas. |
| Bio & Caption | Prepare short profile descriptions, bios and captions. |

Depending on the tool, users can preview results, copy text, work with presets, save designs or export supported outputs.

The Creative Studio is accessible from:

<https://nameforge-bhk.pages.dev/creative-studio/text-styles>

---

## My Names workspace

My Names is the personal organization area for generated and collected material.

Current workspace capabilities include:

- Save generated names.
- Mark names as favourites.
- Add personal notes.
- Organize names into thematic collections.
- Review generation history.
- Keep project snapshots and related material.
- Search and filter saved content.
- Compare selected entries where supported.
- Export and import supported personal data.

The workspace is designed for organizing creative work, such as names for a novel, game, fictional faction, campaign, product concept or team.

---

## Privacy and data storage

NameForge is designed as a **local-first browser application**.

- No account is required to use the current application.
- Personal workspace data is stored in the browser rather than in a NameForge cloud account.
- The application does not currently provide cross-device synchronization of personal workspace data.
- Clearing browser or site data may remove locally stored names, collections, notes, history and settings.
- Browser storage is not an encrypted password vault.
- Exported JSON or CSV files may contain personal notes and project information. Store and share those files carefully.

The website still downloads application resources from its hosting provider and may use configured analytics or ordinary hosting infrastructure. Local-first storage does not mean that the website makes no network requests.

---

## Technology stack

| Technology | Role |
|---|---|
| React 18 | Component-based user interface. |
| TypeScript 5 | Application logic, shared types and static checking. |
| Vite 6 | Development server and production bundling. |
| Tailwind CSS 4 | Styling and utility framework. |
| Lucide React | Interface icon library. |
| Playwright | Browser automation and visual/regression checks. |
| Lighthouse | Performance, accessibility, best-practice and SEO audits. |
| Python | Selected data preparation and audit scripts. |
| Rust | Separate native text-processing experiments and benchmarks. |

The production website runs as a browser application built from the React and TypeScript codebase. The Rust directory contains a separate native implementation and benchmarking work; it is not currently the production browser generation engine and is not integrated into the application through WebAssembly.

---

## Application architecture

The repository is organized by application responsibility.

```text
NameForge/
├── .github/
│   └── workflows/          # CI, security, quality and preproduction workflows
├── docs/                   # Architecture, product, localization and operations docs
├── public/                 # Static assets, redirects, headers, manifest and service worker
├── reports/                # Security, quality and audit reports
├── rust/                   # Separate native Rust implementation and benchmarks
├── scripts/                # Build, SEO, data, browser and Lighthouse scripts
├── src/
│   ├── components/          # Shared UI components, cards, dialogs and controls
│   ├── data/
│   │   └── catalog/         # Catalogue manifest, families, categories and loaders
│   ├── engine/              # Generation and catalogue engine modules
│   ├── hooks/               # Reusable React hooks
│   ├── i18n/                # Locale registry, translations and localized content
│   ├── services/            # Generation, storage, settings and linguistic services
│   ├── styles/              # Design system and application styles
│   ├── tests/               # Unit, integration and regression tests
│   ├── types/               # Shared application types
│   ├── views/               # Home, catalogue, generator and workspace screens
│   ├── App.tsx              # Application shell and route handling
│   └── main.tsx             # React entry point
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
└── vite.config.ts
```

### Important files

| File | Responsibility |
|---|---|
| `src/App.tsx` | Application shell, clean routes, lazy-loaded views and page metadata. |
| `src/data/generators.ts` | Metadata for the dedicated generator studios. |
| `src/data/catalog/catalogManifest.ts` | Canonical catalogue counts and family manifest. |
| `src/data/catalog/catalogDataLoader.ts` | Catalogue category and family loading. |
| `src/services/generatorEngine.ts` | Shared dedicated-generator orchestration. |
| `src/engine/` | Generation strategies, profiles and engine-level logic. |
| `src/services/storage.ts` | Local persistence, normalization and data import/export. |
| `src/i18n/localeRegistry.ts` | Canonical 16-locale registry and locale resolution. |
| `public/sw.js` | Service-worker caching behaviour. |
| `public/_headers` | Cloudflare Pages response-header policy. |
| `scripts/generate-seo-pages.ts` | Static localized SEO page generation. |

---

## Run NameForge locally

### Requirements

- Git.
- Node.js 22 (recommended to match the current Cloudflare Pages build environment).
- npm.

Python is required only for selected Python audit scripts. Rust and Cargo are required only for the separate native Rust work.

### 1. Clone the repository

```bash
git clone https://github.com/GLLR-Spirit/NameForge.git
cd NameForge
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Start the development server

```bash
npm run dev
```

Vite binds to the local loopback interface and uses port `3000` by default.

Open:

<http://localhost:3000>

### 4. Create a production build

```bash
npm run build
```

The production build performs TypeScript validation, Vite bundling, static SEO page generation, phrase-bank quarantine verification and Cloudflare Pages preparation.

To run the GitHub Pages compatibility build instead:

```bash
npm run build:gh-pages
```

---

## Build and quality checks

The repository includes unit, integration, regression, data-contract, browser and audit scripts. Run the relevant checks before proposing or merging changes.

### Core validation

```bash
# TypeScript type-check
npm run lint

# Automated test suite
npm test

# Production build
npm run build

# Browser / visual QA
npm run test:browser

# Lighthouse audit
npm run audit:lighthouse
```

### Additional audits

```bash
# Catalogue structure and counts
npm run audit:catalog

# Localization coverage
npm run audit:i18n

# Generator quality baseline
npm run audit:generators

# Deeper generator quality analysis
npm run audit:generators:deep

# Build linguistic review material
npm run review:linguistic

# Toolchain audit (Python)
npm run audit:toolchain

# Linguistic audit (Python)
npm run audit:linguistic
```

### Combined quality command

```bash
npm run quality
```

This command runs the core validation sequence defined in `package.json`. It can take longer than an individual check because it includes tests, a production build, browser QA and Lighthouse.

### What the tests cover

The current test suite includes checks for:

- Dedicated generator smoke coverage and generation regressions.
- Catalogue structure and category contracts.
- Generation language and linguistic rules.
- Unicode text handling and creative text tools.
- Storage, settings and project persistence.
- JSON import validation and CSV handling.
- Localization coverage across the 16 official locales.
- SEO metadata and generated page contracts.
- Selected security-hardening regressions.

Playwright browser QA covers key application routes, responsive layouts, theme behaviour and selected interactive controls. See [Testing](docs/TESTING.md) for the maintained test inventory.

A passing test suite is evidence for the cases tested; it is not proof that every generated name is linguistically correct or that the application is free of all defects.

---

## SEO, hosting and PWA

### Production hosting

The production application is hosted on Cloudflare Pages:

<https://nameforge-bhk.pages.dev/>

The repository's deployment documentation specifies the intended Cloudflare Pages configuration:

| Setting | Value |
|---|---|
| Cloudflare Pages project | `nameforge` |
| Git repository | `GLLR-Spirit/NameForge` |
| Production branch | `main` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node.js | `22` |

Cloudflare's Git integration is responsible for preview and production deployments. GitHub Actions workflows provide validation; a successful validation workflow should not be confused with proof that a production deployment has completed.

See [Deployment](docs/DEPLOYMENT.md).

### Static SEO pages

The build generates localized static landing pages for the dedicated generator studios and family hubs.

The documented SEO output includes:

- 3,744 generator landing pages (234 studios across 16 locales).
- 80 family landing pages (40 families in English and French).
- A sitemap index with 18 child sitemaps.
- Canonical URLs and reciprocal language alternates.
- Localized titles and descriptions.
- Open Graph and social metadata.
- JSON-LD structured data.
- Redirect and retired-locale handling.

The documented sitemap currently covers 3,827 unique URLs. Recalculate these values after changing the generator, family or locale registries.

### PWA and caching

The repository includes a web app manifest and a service worker with limited caching for selected same-origin resources and previously loaded navigation content.

This is **not** a guarantee of complete offline operation. A first visit requires a network connection, and uncached routes or resources may not be available offline.

---

## Security and responsible use

Security controls and their verification status are tracked in:

- [Security remediation report](reports/SECURITY-AUDIT.md)
- [Repository workflows](.github/workflows/)
- [Security-related tests](src/tests/securityHardening.test.ts)

The codebase includes defensive handling for selected areas such as:

- Local development server binding and host configuration.
- Content Security Policy and static response-header configuration.
- Local data import validation and bounded input sizes.
- JSON normalization and prototype-pollution regression cases.
- CSV output handling.
- Service-worker cache validation.
- Dependency auditing in CI.
- Data-source checksum and provenance checks in preproduction workflows.

These controls reduce specific risks but do not constitute a guarantee of security. Review the audit report for the exact status of each item, including anything marked partially verified, unverified or open. Live deployment configuration and repository security settings must be checked in their respective dashboards.

### Responsible naming

NameForge is a creative naming aid. It does not:

- Verify trademark or company-name availability.
- Check domain or social-handle availability.
- Provide legal clearance for commercial use.
- Guarantee cultural appropriateness or native-speaker approval.
- Turn an invented name into a historically documented name.

Before adopting a name commercially, perform independent checks appropriate to the relevant country, industry and use case.

---

## Known limitations

The following distinctions are important when evaluating the current project:

1. **Catalogue versus dedicated studios:** 3,500 catalogue categories are available through the category experience; 234 have dedicated generator studios with richer, generator-specific content and controls.
2. **Translation review:** English and French are the verified reference UI locales in the current registry. Other priority locales are awaiting review; native-human validation is not yet marked complete.
3. **Linguistic quality:** automated checks can identify structural issues, but they cannot replace expert or native-speaker review.
4. **Invented meanings:** generated constructions do not automatically have real etymologies or cultural meanings.
5. **Phrase-bank coverage:** phrase banks are finite, so large batches can repeat.
6. **Local storage:** personal data is stored in the browser and is not automatically synchronized between devices.
7. **Offline support:** the service worker provides limited caching, not full offline functionality.
8. **Rust integration:** the native Rust work is separate from the production browser generation path.
9. **Accessibility certification:** accessibility improvements and checks exist, but the project does not claim full WCAG certification.
10. **Legal availability:** generated suggestions are not checked against trademarks, company registries or domain databases.

---

## Project documentation

The repository contains more detailed technical and operational documentation.

| Document | Description |
|---|---|
| [Architecture](docs/ARCHITECTURE.md) | Application structure, routing and data boundaries. |
| [Generators](docs/GENERATORS.md) | Generator options, construction strategies and limitations. |
| [Internationalization](docs/I18N.md) | Official locales, canonical codes and review policy. |
| [Accessibility](docs/ACCESSIBILITY.md) | Contrast, keyboard interaction and known accessibility gaps. |
| [SEO](docs/SEO.md) | Static page generation, metadata and sitemap structure. |
| [Testing](docs/TESTING.md) | Automated checks and browser QA scope. |
| [Quality](docs/QUALITY.md) | Quality gates and audit workflow. |
| [Deployment](docs/DEPLOYMENT.md) | Cloudflare Pages configuration and deployment process. |
| [Audit](docs/AUDIT.md) | Project audit notes. |
| [Changelog](docs/CHANGELOG.md) | Recorded project changes. |
| [Linguistic pipeline](docs/LINGUISTIC-PIPELINE.md) | Linguistic processing workflow. |
| [Linguistic toolchain](docs/LINGUISTIC-TOOLCHAIN.md) | Optional linguistic audit tooling. |
| [Data sources](docs/PHASE3-DATA-SOURCES.md) | Dataset provenance and licensing gates. |
| [Corpus preproduction](docs/OFFICIAL-CORPUS-PREPRODUCTION.md) | External corpus preproduction checks. |
| [Rust engine](docs/RUST-ENGINE.md) | Native Rust implementation and benchmarks. |
| [Performance and caching](docs/PERFORMANCE-CACHING.md) | Performance and cache strategy. |
| [Roadmap](docs/PHASE-4-ROADMAP.md) | Planned project work. |

---

## License and third-party data

There is currently no root-level `LICENSE` file in the repository. Public visibility on GitHub does not, by itself, grant permission to copy, modify, redistribute or commercially exploit the project's original code or assets.

Third-party packages, datasets, corpora, fonts and other resources remain subject to their respective licences and attribution requirements. A dataset being publicly downloadable does not automatically make it public domain.

Before reusing any project material, review its source, licence and attribution requirements. Do not assume that NameForge is MIT-licensed unless the project owner adds an explicit root-level licence.

---

## Project links

- **Website:** <https://nameforge-bhk.pages.dev/>
- **GitHub repository:** <https://github.com/GLLR-Spirit/NameForge>
- **Issue tracker:** <https://github.com/GLLR-Spirit/NameForge/issues>
- **Documentation:** <https://github.com/GLLR-Spirit/NameForge/tree/main/docs>
- **Security report:** <https://github.com/GLLR-Spirit/NameForge/blob/main/reports/SECURITY-AUDIT.md>

---

<p align="center">
  <strong>NameForge</strong><br />
  Build a name for what comes next.
</p>
