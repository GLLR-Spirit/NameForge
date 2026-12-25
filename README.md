# NameForge

**A multilingual naming and creative-generation workspace for ideas, identities, characters, worlds, brands and projects.**

[![Live website](https://img.shields.io/badge/Live-NameForge-6D5CE8?style=flat-square)](https://nameforge-bhk.pages.dev/)
[![Repository](https://img.shields.io/badge/GitHub-Source-181717?style=flat-square&logo=github)](https://github.com/GLLR-Spirit/NameForge)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite)](https://vite.dev/)

**Use NameForge:** https://nameforge-bhk.pages.dev/

NameForge helps turn a concept into a name worth exploring. It combines a specialized generator catalogue, language-aware generation rules and a personal workspace in a browser-based application. It is designed for creative discovery—not as a trademark, company-registration or domain-availability service.

---

## At a glance

| Project area | Current documented scope |
|---|---:|
| Naming catalogue | **3,500 entries** |
| Catalogue families | **40** |
| Catalogue subfamilies | **224** |
| Priority languages | **16** |
| Dedicated generator experiences | **234** |
| Existing catalogue entries | **42** |
| Entries marked for improvement | **192** |
| Entries marked for development | **3,266** |

> **Important catalogue distinction:** the 3,500 figure describes the complete catalogue and development roadmap. It does **not** mean that 3,500 fully implemented, individually validated generator experiences are already available. The current manifest distinguishes 234 dedicated generator experiences from the wider catalogue: 42 entries are marked existing, 192 to improve, and 3,266 to develop. Catalogue status is tracked in `src/data/catalog/catalogManifest.ts`.

## What you can do

- Explore specialized naming tools for fantasy, mythology, gaming, anime, RPGs, science fiction, business, creative projects and more.
- Generate candidate names using configurable styles, formats, lengths, language profiles and optional keywords.
- Review generated suggestions and available name insights.
- Save names, mark favourites, add notes and organize collections.
- Keep a local generation history and create project snapshots.
- Export and import personal data using supported JSON and CSV workflows.
- Use the Creative Studio for text styling, usernames, symbols, bios and captions.
- Switch themes and language preferences, including right-to-left Arabic interface support.

The available controls and content vary by generator. The application does not promise that every option applies to every category.

---

## Explore NameForge

| Area | Description |
|---|---|
| [Home](https://nameforge-bhk.pages.dev/) | Discover the product and featured tools. |
| [Generator catalogue](https://nameforge-bhk.pages.dev/generators) | Browse and search the available naming experiences. |
| [My Names](https://nameforge-bhk.pages.dev/my-names) | Organize saved results, collections, notes and projects. |
| [Creative Studio](https://nameforge-bhk.pages.dev/creative-studio/text-styles) | Explore creative text tools and transformations. |

A generator detail page is available at `/generator/<id>`, where `<id>` is the generator's stable identifier.

## Naming engine

NameForge does not rely on one universal random-word routine. Its generation pipeline selects construction strategies according to the generator and its data.

Current documented strategies include:

- **Syllable-based construction** for suitable fictional and stylized names.
- **Whole-word selection** where vocabulary items must remain intact, including selected non-Latin data.
- **Language-specific roots and phonetic profiles** for supported generation languages.
- **Curated phrase banks** for selected sentence-like generators.
- **Attested-name records** for the baby-name area, kept distinct from invented suggestions.
- **Candidate scoring and de-duplication** to improve variety and reduce immediate repetition.

### Generation controls

Depending on the generator, the engine can use:

- Generator and style.
- Desired length and output format.
- Gender nuance, where relevant.
- Generation language.
- Quantity.
- Optional inspiration keyword.
- Optional seed for reproducible output.

The generation language is independent of the interface language. A French interface, for example, does not force every generated name to use French phonetics.

### Honest output labels

An invented name is a creative construction, not a documented etymology. Meanings, origins and cultural claims are presented only where the underlying record supports them. Automated scoring is a quality signal—not proof of naturalness, cultural suitability or legal uniqueness.

---

## 16 priority languages

NameForge's current language registry focuses on these 16 priority locales:

| Language | Code |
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

Arabic is configured for right-to-left layout. Simplified Chinese uses the canonical locale code `zh-CN`, with `zh` as its internal data key.

Automated coverage tests exercise the 234 dedicated generators across the 16 official locales (3,744 generator/locale combinations). This is test coverage, not a claim that every output has been approved by a native speaker. The registry currently records native human validation as pending for all 16 locales. See [Internationalization](docs/I18N.md).

---

## Personal workspace and privacy

NameForge is currently a **client-side, local-first application**. It does not require an account and does not use an application backend or cloud database for personal workspace data.

The browser stores supported personal data such as saved names, notes, collections, history, project snapshots and preferences.

This means:

- Your workspace is associated with the browser profile and device you use.
- Data is not automatically synchronized between devices.
- Clearing browser/site data can remove locally stored information.
- Browser storage should not be treated as an encrypted vault.
- Exported backup files may contain private notes and project information; handle them accordingly.

The site still relies on its hosting infrastructure to deliver application files, and hosting providers may process ordinary technical request logs. “Local-first” does not mean that the website generates zero network traffic.

---

## Technology

| Technology | Role |
|---|---|
| React 18 | User interface |
| TypeScript | Application logic and type safety |
| Vite 6 | Development server and production build |
| Tailwind CSS 4 | Styling system |
| Lucide React | Interface icons |
| Playwright | Browser automation and UI checks |
| Lighthouse | Performance, accessibility, best-practice and SEO audits |
| Python | Selected data preparation and audit scripts |
| Rust | Separate native text-processing experiments and benchmarks |

The production web application runs in the browser using the TypeScript/React codebase. The Rust component is a separate native implementation for selected text-processing work; it is not currently the browser's production name-generation engine and is not integrated through WebAssembly.

---

## Project structure

```text
NameForge/
├── .github/workflows/       # CI, quality checks, audits and deployment validation
├── docs/                    # Architecture, localization, testing and deployment docs
├── public/                  # Static assets, redirects, headers, manifest and service worker
├── reports/                 # Security and generator-quality reports
├── rust/                    # Native Rust text-processing implementation
├── scripts/                 # SEO generation, audits, benchmarks and browser QA
└── src/
    ├── components/          # Shared UI components and dialogs
    ├── data/                # Generator data, catalogue, vocabularies and phrase banks
    ├── hooks/               # React hooks
    ├── i18n/                # Locale registry and translation resources
    ├── services/            # Generation, storage, settings and linguistic services
    ├── tests/               # Unit, integration and regression tests
    ├── types/               # Shared TypeScript types
    ├── views/               # Main application screens
    ├── App.tsx              # Application shell and routing
    └── main.tsx             # Browser entry point
```

### Key implementation files

- `src/services/generatorEngine.ts` — generation orchestration.
- `src/data/generators.ts` — dedicated generator metadata.
- `src/data/catalog/catalogManifest.ts` — catalogue totals and implementation status.
- `src/data/catalog/catalogDataLoader.ts` — catalogue data loading.
- `src/i18n/localeRegistry.ts` — official locale registry.
- `src/services/storage.ts` — local persistence and data portability.
- `src/App.tsx` — application routing and shell.
- `public/sw.js` — limited service-worker caching.
- `public/_headers` — Cloudflare Pages response-header policy.

---

## Run locally

### Requirements

- Node.js 22 recommended for parity with the current Cloudflare Pages configuration.
- npm.
- Git.

Python is needed only for selected Python-based audit scripts. Rust and Cargo are needed only for native Rust tests and benchmarks.

### Setup

```bash
git clone https://github.com/GLLR-Spirit/NameForge.git
cd NameForge
npm install
npm run dev
```

Open the local URL printed by Vite (the project development script uses port `3000`).

### Quality checks

```bash
# TypeScript validation
npm run lint

# Automated regression and coverage tests
npm test

# Production build, SEO generation and Cloudflare Pages preparation
npm run build

# Browser QA (Playwright)
npm run test:browser

# Lighthouse audit
npm run audit:lighthouse
```

Useful additional scripts:

```bash
npm run audit:catalog
npm run audit:i18n
npm run audit:generators
npm run audit:generators:deep
npm run review:linguistic
npm run audit:toolchain
npm run audit:linguistic
```

The complete script list and test scope are maintained in [package.json](package.json) and [Testing](docs/TESTING.md).

---

## Build and hosting

**Production website:** https://nameforge-bhk.pages.dev/

NameForge is deployed on **Cloudflare Pages**, connected to the GitHub repository. The checked-in deployment documentation describes the intended configuration:

| Setting | Value |
|---|---|
| Project | `nameforge` |
| Production branch | `main` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node.js | `22` |

The build performs TypeScript validation, Vite bundling, static SEO page generation, phrase-bank quarantine verification and Cloudflare Pages preparation.

GitHub Actions provides automated validation. Cloudflare's Git integration is responsible for the production and preview deployments; the validation workflow should not be confused with a successful live deployment. See [Deployment](docs/DEPLOYMENT.md).

---

## SEO, PWA and offline behaviour

The project generates localized static landing pages for generator discovery and search-engine indexing. The generated page and sitemap counts are derived from the current generator and locale registries and can change when those registries change.

The application also includes:

- Clean pathname routes.
- Canonical and alternate-language metadata on generated SEO pages.
- A web app manifest.
- A service worker with limited caching for selected same-origin assets and previously loaded navigation content.
- Cloudflare Pages redirects and response-header configuration.

**Offline limitation:** this is not a complete offline-first application. A first visit requires a network connection, and uncached pages or resources may not be available offline.

---

## Quality, security and limitations

The repository includes automated checks for generator coverage, localization contracts, linguistic rules, storage and import/export behavior, CSV handling, service-worker behavior, metadata, browser rendering and selected security regressions.

The security report documents the scope and status of individual checks: [Security audit](reports/SECURITY-AUDIT.md).

A successful automated test run does not prove that the application is vulnerability-free, that every generated name is linguistically correct, or that every locale has been reviewed by a native speaker.

### Current limitations

- The 3,500-entry catalogue is broader than the 234 dedicated generator experiences currently implemented.
- Some catalogue entries remain marked for improvement or development.
- Native-speaker review is pending for the 16 priority locales.
- Generated names are suggestions; invented outputs may not have real-world meanings.
- Phrase banks and vocabulary pools have finite coverage and can repeat.
- No live trademark, company-register, domain or social-handle availability check is provided.
- No user accounts, cloud synchronization or remote personal workspace database are implemented.
- Full offline operation is not guaranteed.
- Rust is not currently integrated into the browser generation path.
- Full WCAG certification is not claimed.

---

## Data provenance and responsible use

NameForge distinguishes project-authored vocabularies, generated constructions and sourced/attested records. External datasets require a documented source, revision, checksum, licence and attribution before they can be used.

A dataset being publicly downloadable does not make it public domain. Consult the relevant source documentation and licence notices before reusing data.

NameForge does not provide legal clearance for generated names. Before using a name commercially, independently check relevant trademarks, company registries, domain names and applicable local requirements.

---

## Licensing

**No root-level project licence is currently published.** Public visibility of this repository does not by itself grant permission to copy, modify, redistribute or commercially exploit the project's original code or assets.

Third-party dependencies and datasets remain subject to their own licences and attribution requirements. The Rust package also declares its own package-level licensing status.

Do not assume that the repository is MIT-licensed unless a valid root-level `LICENSE` file is added by the rights holder. See the legal and data-governance documentation before reusing project materials.

---

## Documentation

| Document | Scope |
|---|---|
| [Architecture](docs/ARCHITECTURE.md) | Application structure, routes and data boundaries |
| [Generators](docs/GENERATORS.md) | Generation strategies, options and limitations |
| [Internationalization](docs/I18N.md) | The 16 official locales and localization policy |
| [Accessibility](docs/ACCESSIBILITY.md) | Accessibility implementation and known gaps |
| [SEO](docs/SEO.md) | Static landing pages and search metadata |
| [Testing](docs/TESTING.md) | Test commands and validation scope |
| [Quality](docs/QUALITY.md) | Quality gates and audit workflow |
| [Deployment](docs/DEPLOYMENT.md) | Cloudflare Pages configuration |
| [Audit](docs/AUDIT.md) | Historical audit notes |
| [Changelog](docs/CHANGELOG.md) | Project changes |
| [Linguistic pipeline](docs/LINGUISTIC-PIPELINE.md) | Linguistic processing |
| [Linguistic toolchain](docs/LINGUISTIC-TOOLCHAIN.md) | Optional audit tools |
| [Data sources](docs/PHASE3-DATA-SOURCES.md) | Dataset provenance and licence gates |
| [Corpus preproduction](docs/OFFICIAL-CORPUS-PREPRODUCTION.md) | External corpus preparation |
| [Rust engine](docs/RUST-ENGINE.md) | Native Rust scope and benchmarks |
| [Performance and caching](docs/PERFORMANCE-CACHING.md) | Performance and cache design |
| [Roadmap](docs/PHASE-4-ROADMAP.md) | Planned improvements |

---

## Project

- **Website:** https://nameforge-bhk.pages.dev/
- **Repository:** https://github.com/GLLR-Spirit/NameForge
- **Issues:** https://github.com/GLLR-Spirit/NameForge/issues

**NameForge — Build a name for what comes next.**
