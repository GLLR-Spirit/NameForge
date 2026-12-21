import { GENERATORS_METADATA } from '../src/data/generators.ts';
import {
  getGeneratorDescriptionCoverage,
  getLocalizedGeneratorDescription,
  hasLocalizedGeneratorDescription,
} from '../src/i18n/generatorContent.ts';
import {
  LOCALIZED_GENERATOR_TITLE_IDS,
  getLocalizedGeneratorTitle,
} from '../src/i18n/generatorTitles.ts';
import {
  getLocalizedEditorialMeta,
  hasLocalizedEditorialMeta,
} from '../src/i18n/localizedGeneratorMeta.ts';
import {
  LOCALE_REGISTRY,
  getLocaleRegistryStats,
  resolveLocaleDirection,
} from '../src/i18n/localeRegistry.ts';
import { FULL_TRANSLATION_LANGUAGES, getTranslations } from '../src/i18n/index.ts';
import { getGeneratedMetadataCopy, getAutoGenFallbackNotice } from '../src/i18n/generatedMetadata.ts';
import { getLanguageModalLabels, getLanguageReviewUiLabels } from '../src/i18n/languageModal.ts';
import { getNameDetailsLabels } from '../src/i18n/nameDetails.ts';
import { getMyNamesAuditLabels } from '../src/i18n/myNames.ts';
import { getLocalizedFaq } from '../src/i18n/localizedFaq.ts';
import {
  getCreativeStudioUiCopy,
  getLocalizedStorageError,
  getProjectWorkspaceCopy,
  getSeedCopy,
  getStorageCsvLabels,
} from '../src/i18n/moduleLabels.ts';
import { getStudioLabel } from '../src/i18n/studio.ts';
import { getLocalizedStyleLabel } from '../src/i18n/styleLabels.ts';
import { getUnifiedAnalysisLabels } from '../src/i18n/unifiedAnalysisLabels.ts';
import { getNameIntelligenceLabels } from '../src/i18n/nameIntelligenceLabels.ts';
import { getReportMessages } from '../src/i18n/reportMessages.ts';
import { getCreativeStudioCatalogBundle } from '../src/i18n/creativeStudioCatalogLabels.ts';
import { getBioCaptionTemplates } from '../src/services/bioCaptionStudio.ts';
import type { LanguageCode } from '../src/types.ts';

const editorialFields = [
  'badge', 'generatorTitle', 'generatorSubtitle', 'guideTitle', 'guide',
  'cardsTitle', 'cards', 'advantages', 'limits', 'faqTitle', 'faq', 'footer',
] as const;

const FRENCH_LEAKAGE_PATTERNS: RegExp[] = [
  /Collection sans nom/,
  /Forger de nouveaux noms/,
  /Atelier typographique/,
  /Questions fréquentes/,
  /Création phonétique/,
  /Points de vigilance/,
  /ne vérifie ni la disponibilité juridique/,
  /Aucune évaluation pour le moment/,
  /Nom à styliser/,
  /Rechercher un style/,
  /Version de sauvegarde non prise en charge/,
  /Aucun thème dominant détecté/,
  /Studio de création/,
];

function collectStrings(value: unknown, bucket: string[] = []): string[] {
  if (typeof value === 'string') {
    bucket.push(value);
  } else if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, bucket);
  } else if (value && typeof value === 'object') {
    for (const val of Object.values(value)) collectStrings(val, bucket);
  }
  return bucket;
}

function findFrenchLeaks(values: string[]): string[] {
  const leaks: string[] = [];
  for (const str of values) {
    for (const pattern of FRENCH_LEAKAGE_PATTERNS) {
      if (pattern.test(str)) {
        leaks.push(`${pattern.source}: "${str.slice(0, 80)}"`);
      }
    }
  }
  return leaks;
}

const generators = Object.values(GENERATORS_METADATA);
const registryStats = getLocaleRegistryStats();

type AuditFinding = {
  generator?: string;
  locale: string;
  field: string;
  reason: string;
};

const findings: AuditFinding[] = [];
const categoryFallbackDescriptions: AuditFinding[] = [];
const frenchLeakageFindings: AuditFinding[] = [];
const fallbackConsistencyFindings: AuditFinding[] = [];
const runtimeModuleFindings: AuditFinding[] = [];

let specificDescriptionGeneratorCount = 0;
for (const generator of generators) {
  if (hasLocalizedGeneratorDescription(generator.id, 'en')) {
    specificDescriptionGeneratorCount++;
  }
}

const completeLocales = [...FULL_TRANSLATION_LANGUAGES];

// 1. Audit all complete UI packs across all 234 generators (including French)
for (const generator of generators) {
  for (const locale of completeLocales) {
    if (locale !== 'fr') {
      if (!LOCALIZED_GENERATOR_TITLE_IDS.includes(generator.id as never)) {
        findings.push({
          generator: generator.id,
          locale,
          field: 'title',
          reason: 'no explicit localized title',
        });
      }
      const descriptionCoverage = getGeneratorDescriptionCoverage(generator, locale);
      if (descriptionCoverage === 'source-fallback') {
        findings.push({
          generator: generator.id,
          locale,
          field: 'description',
          reason: 'falls back to the source description',
        });
      } else if (descriptionCoverage === 'category-fallback') {
        categoryFallbackDescriptions.push({
          generator: generator.id,
          locale,
          field: 'description',
          reason: 'translated category-level description; generator-specific copy is not yet available',
        });
      }
      if (!hasLocalizedEditorialMeta(generator.id, locale)) {
        for (const field of editorialFields) {
          const value = generator[field];
          if (value == null || (Array.isArray(value) && value.length === 0)) continue;
          findings.push({
            generator: generator.id,
            locale,
            field,
            reason: 'no locale-specific editorial content resolver exists',
          });
        }
      }
    }
  }
}

// 2. Audit all 16 canonical locales across runtime UI modules, RTL, French leakage, and EN fallback honesty
const sampleStyleKeys = ['default', 'smart', 'warrior', 'tech', 'ai', 'assassin'] as const;
const sampleStudioKeys = [
  'heroTitle', 'title', 'styleSearchLabel', 'styleSearchPlaceholder',
  'filterCategory', 'allCategories', 'selectVisible', 'copySelected',
  'copyVisible', 'clearSelection', 'noStylesFound', 'selectStyle', 'applyToCanvas',
] as const;

const enTranslationsJson = JSON.stringify(getTranslations('en'));
const enFaqJson = JSON.stringify(getLocalizedFaq('en'));
const enReportJson = JSON.stringify(getReportMessages('en'));
const enCreativeCatalogJson = JSON.stringify(getCreativeStudioCatalogBundle('en'));
const enBioTemplatesJson = JSON.stringify(getBioCaptionTemplates('en'));
const enNameDetailsJson = JSON.stringify(getNameDetailsLabels('en'));
const enMyNamesJson = JSON.stringify(getMyNamesAuditLabels('en'));
const enUnifiedJson = JSON.stringify(getUnifiedAnalysisLabels('en'));
const enIntelJson = JSON.stringify(getNameIntelligenceLabels('en'));

for (const entry of LOCALE_REGISTRY) {
  const code = entry.code as LanguageCode;
  const expectedDir = code === 'ar' ? 'rtl' : 'ltr';
  if (resolveLocaleDirection(code) !== expectedDir || entry.dir !== expectedDir) {
    runtimeModuleFindings.push({
      locale: code,
      field: 'dir',
      reason: `Expected direction ${expectedDir}, got ${resolveLocaleDirection(code)} / ${entry.dir}`,
    });
  }

  const t = getTranslations(code);
  const metaCopy = getGeneratedMetadataCopy(code);
  const autoNotice = getAutoGenFallbackNotice(code);
  const modalLabels = getLanguageModalLabels(code);
  const reviewLabels = getLanguageReviewUiLabels(code);
  const nameDetails = getNameDetailsLabels(code);
  const myNames = getMyNamesAuditLabels(code);
  const faq = getLocalizedFaq(code);
  const storageErr = getLocalizedStorageError('unsupportedBackupVersion', code);
  const csvLabels = getStorageCsvLabels(code);
  const workspace = getProjectWorkspaceCopy(code);
  const seed = getSeedCopy(code);
  const studioUi = getCreativeStudioUiCopy(code);
  const unified = getUnifiedAnalysisLabels(code);
  const intel = getNameIntelligenceLabels(code);
  const report = getReportMessages(code);
  const creativeCatalog = getCreativeStudioCatalogBundle(code);
  const bioTemplates = getBioCaptionTemplates(code);

  const bundleStrings = collectStrings([
    t,
    metaCopy,
    autoNotice,
    modalLabels,
    reviewLabels,
    nameDetails,
    myNames,
    faq,
    storageErr,
    csvLabels,
    workspace,
    seed,
    studioUi,
    unified,
    intel,
    report,
    creativeCatalog,
    bioTemplates,
    sampleStyleKeys.map((k) => getLocalizedStyleLabel(k, code)),
    sampleStudioKeys.map((k) => getStudioLabel(code, k)),
  ]);

  if (bundleStrings.some((s) => !s.trim())) {
    runtimeModuleFindings.push({
      locale: code,
      field: 'emptyString',
      reason: 'Empty string found in localized UI bundle',
    });
  }

  if (bioTemplates.length < 9) {
    runtimeModuleFindings.push({
      locale: code,
      field: 'bioTemplates',
      reason: `Expected >= 9 bio/caption templates, got ${bioTemplates.length}`,
    });
  }

  if (code !== 'fr') {
    const leaks = findFrenchLeaks(bundleStrings);
    for (const leak of leaks) {
      frenchLeakageFindings.push({
        locale: code,
        field: 'frenchLeak',
        reason: leak,
      });
    }
  }

  if (entry.translationStatus === 'fallback') {
    if (entry.fallbackLocale !== 'en') {
      fallbackConsistencyFindings.push({
        locale: code,
        field: 'fallbackLocale',
        reason: `Fallback locale must be en, got ${entry.fallbackLocale}`,
      });
    }
    if (JSON.stringify(t) !== enTranslationsJson) {
      fallbackConsistencyFindings.push({
        locale: code,
        field: 'translations',
        reason: 'Fallback locale translations differ from en',
      });
    }
    if (JSON.stringify(faq) !== enFaqJson) {
      fallbackConsistencyFindings.push({
        locale: code,
        field: 'faq',
        reason: 'Fallback locale FAQ differs from en',
      });
    }
    if (JSON.stringify(report) !== enReportJson) {
      fallbackConsistencyFindings.push({
        locale: code,
        field: 'reportMessages',
        reason: 'Fallback locale report messages differ from en',
      });
    }
    if (JSON.stringify(creativeCatalog) !== enCreativeCatalogJson) {
      fallbackConsistencyFindings.push({
        locale: code,
        field: 'creativeStudioCatalogLabels',
        reason: 'Fallback locale Creative Studio catalog differs from en',
      });
    }
    if (JSON.stringify(bioTemplates) !== enBioTemplatesJson) {
      fallbackConsistencyFindings.push({
        locale: code,
        field: 'bioCaptionTemplates',
        reason: 'Fallback locale bio/caption templates differ from en',
      });
    }
    if (JSON.stringify(nameDetails) !== enNameDetailsJson || JSON.stringify(myNames) !== enMyNamesJson) {
      fallbackConsistencyFindings.push({
        locale: code,
        field: 'detailsOrMyNames',
        reason: 'Fallback locale nameDetails/myNames differ from en',
      });
    }
    if (JSON.stringify(unified) !== enUnifiedJson || JSON.stringify(intel) !== enIntelJson) {
      fallbackConsistencyFindings.push({
        locale: code,
        field: 'analysisLabels',
        reason: 'Fallback locale analysis labels differ from en',
      });
    }
    const brandMeta = GENERATORS_METADATA.brand;
    const brandTitle = getLocalizedGeneratorTitle('brand', code, brandMeta.title);
    const brandDesc = getLocalizedGeneratorDescription(brandMeta, code);
    const brandEditorial = getLocalizedEditorialMeta(brandMeta, code, 'Brand Names');
    if (
      brandTitle !== getLocalizedGeneratorTitle('brand', 'en', brandMeta.title) ||
      brandDesc !== getLocalizedGeneratorDescription(brandMeta, 'en') ||
      brandEditorial.faqTitle !== 'Frequently asked questions'
    ) {
      fallbackConsistencyFindings.push({
        locale: code,
        field: 'generatorMetaFallback',
        reason: 'Fallback locale generator metadata does not cleanly resolve to en',
      });
    }
  }
}

const summary = {
  localeCount: completeLocales.length,
  registryTotal: registryStats.total,
  registryCompletePacks: registryStats.completePacks,
  registryVerified: registryStats.verified,
  registryAwaitingReview: registryStats.awaitingReview,
  registryFallback: registryStats.fallback,
  registryRtl: registryStats.rtlCount,
  registryGenLanguageReady: LOCALE_REGISTRY.filter((e) => e.genLanguageReady).length,
  generatorCount: generators.length,
  totalGeneratorLocaleCombinations: generators.length * registryStats.total,
  completePackCombinations: generators.length * completeLocales.length,
  generatorSpecificDescriptionCount: specificDescriptionGeneratorCount,
  generatorCategoryFallbackCount: generators.length - specificDescriptionGeneratorCount,
  checkedNonFrenchLocales: completeLocales.length - 1,
  missingOrUnverifiedItems: findings.length,
  categoryFallbackDescriptionCount: categoryFallbackDescriptions.length,
  runtimeModuleIssues: runtimeModuleFindings.length,
  frenchLeakageIssues: frenchLeakageFindings.length,
  fallbackConsistencyIssues: fallbackConsistencyFindings.length,
  fields: [...new Set(findings.map((item) => item.field))],
};

if (process.argv.includes('--json')) {
  console.log(
    JSON.stringify(
      {
        summary,
        findings,
        categoryFallbackDescriptions,
        runtimeModuleFindings,
        frenchLeakageFindings,
        fallbackConsistencyFindings,
      },
      null,
      2
    )
  );
  process.exit(0);
}

console.log(
  `NameForge ${registryStats.total}-language canonical audit (${completeLocales.length} complete UI packs, ${registryStats.fallback} English-fallback locales)`
);
console.log(JSON.stringify(summary, null, 2));
console.log(`Translated category-level description fallbacks (across ${completeLocales.length - 1} non-FR complete locales): ${categoryFallbackDescriptions.length}`);

const allCritical = [
  ...findings,
  ...runtimeModuleFindings,
  ...frenchLeakageFindings,
  ...fallbackConsistencyFindings,
];

if (allCritical.length > 0) {
  console.log('\nCritical findings (first 100):');
  for (const item of allCritical.slice(0, 100)) {
    console.log(`- [${item.locale}] ${item.generator ? `${item.generator} / ` : ''}${item.field}: ${item.reason}`);
  }
  process.exitCode = 1;
} else {
  console.log(`\nZero runtime i18n, French-leakage, or fallback-consistency errors detected across all ${registryStats.total} locales.`);
}
