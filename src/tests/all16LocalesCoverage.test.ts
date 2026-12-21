import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_GENERATORS_LIST } from '../data/generators';
import {
  LOCALE_REGISTRY,
  OFFICIAL_LANGUAGE_CODES,
  REMOVED_LOCALE_CODES,
  canonicalLanguage,
  getLocaleRegistryStats,
  isCatalogLocale,
  resolveCanonicalLocale,
  resolveDefaultGenLanguageForLocale,
  resolveLocaleDirection,
} from '../i18n/localeRegistry';
import { FULL_TRANSLATION_LANGUAGES, getTranslations, isLanguageFullyTranslated } from '../i18n';
import {
  getAutoGenFallbackNotice,
  getGeneratedMetadataCopy,
  getLocalizedJapaneseAnimeDisclaimer,
} from '../i18n/generatedMetadata';
import { getLanguageModalLabels, getLanguageReviewUiLabels } from '../i18n/languageModal';
import { getNameDetailsLabels } from '../i18n/nameDetails';
import { getMyNamesAuditLabels } from '../i18n/myNames';
import { getLocalizedFaq } from '../i18n/localizedFaq';
import {
  getCreativeStudioUiCopy,
  getLocalizedStorageError,
  getProjectWorkspaceCopy,
  getSeedCopy,
  getStorageCsvLabels,
} from '../i18n/moduleLabels';
import { getStudioLabel } from '../i18n/studio';
import { getLocalizedStyleLabel } from '../i18n/styleLabels';
import { getUnifiedAnalysisLabels } from '../i18n/unifiedAnalysisLabels';
import { getNameIntelligenceLabels } from '../i18n/nameIntelligenceLabels';
import { getReportMessages } from '../i18n/reportMessages';
import {
  getCreativeStudioCatalogBundle,
  getLocalizedColorPresetName,
  getLocalizedFontOptionLabel,
  getLocalizedSymbolCategoryLabel,
  getLocalizedTextureFillName,
  getLocalizedUnicodeStyleName,
  getLocalizedUsernameValidationErrors,
  getLocalizedVisualEffectDescription,
  getLocalizedVisualEffectName,
} from '../i18n/creativeStudioCatalogLabels';
import { applyNameToBioTemplateContent, getBioCaptionTemplates } from '../services/bioCaptionStudio';
import { getLocalizedGeneratorTitle } from '../i18n/generatorTitles';
import {
  getGeneratorDescriptionCoverage,
  getLocalizedGeneratorDescription,
  hasLocalizedGeneratorDescription,
} from '../i18n/generatorContent';
import { getLocalizedEditorialMeta, hasLocalizedEditorialMeta } from '../i18n/localizedGeneratorMeta';
import { generateNames } from '../services/generatorEngine';
import { analyzeNameCompletely } from '../services/unifiedNameAnalysis';
import { LanguageCode } from '../types';

const memory = new Map<string, string>();
const storageMock = {
  getItem: (key: string) => memory.get(key) ?? null,
  setItem: (key: string, value: string) => {
    memory.set(key, value);
  },
  removeItem: (key: string) => {
    memory.delete(key);
  },
  clear: () => memory.clear(),
};
(globalThis as Record<string, unknown>).localStorage = storageMock;
(globalThis as Record<string, unknown>).window = {
  localStorage: storageMock,
  dispatchEvent: () => true,
  addEventListener: () => {},
  removeEventListener: () => {},
};
(globalThis as Record<string, unknown>).CustomEvent = class {
  type: string;
  constructor(type: string) {
    this.type = type;
  }
};

function assertAllStringsNonEmpty(value: unknown, context: string): void {
  if (typeof value === 'string') {
    assert.ok(value.trim().length > 0, `${context} must not be empty`);
    return;
  }
  if (Array.isArray(value)) {
    assert.ok(value.length > 0, `${context} array must not be empty`);
    value.forEach((item, index) => assertAllStringsNonEmpty(item, `${context}[${index}]`));
    return;
  }
  if (value && typeof value === 'object') {
    const entries = Object.entries(value);
    assert.ok(entries.length > 0, `${context} object must not be empty`);
    for (const [k, v] of entries) {
      assertAllStringsNonEmpty(v, `${context}.${k}`);
    }
  }
}

const FRENCH_LEAKAGE_INDICATORS: RegExp[] = [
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
];

function assertNoFrenchLeakage(value: unknown, context: string): void {
  if (typeof value === 'string') {
    for (const pattern of FRENCH_LEAKAGE_INDICATORS) {
      assert.ok(!pattern.test(value), `French leakage detected in ${context}: "${value}" matched ${pattern}`);
    }
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => assertNoFrenchLeakage(item, `${context}[${index}]`));
    return;
  }
  if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      assertNoFrenchLeakage(v, `${context}.${k}`);
    }
  }
}

test('Canonical 16-language registry, zh-CN canonicalization, sole RTL ar, and retired 66 locales', () => {
  const stats = getLocaleRegistryStats();
  assert.equal(stats.total, 16);
  assert.equal(stats.completePacks, 16);
  assert.equal(stats.verified, 2);
  assert.equal(stats.awaitingReview, 14);
  assert.equal(stats.fallback, 0);
  assert.equal(stats.rtlCount, 1);
  assert.equal(FULL_TRANSLATION_LANGUAGES.length, 16);
  assert.equal(OFFICIAL_LANGUAGE_CODES.length, 16);
  assert.equal(REMOVED_LOCALE_CODES.length, 66);

  const expectedCodes: LanguageCode[] = [
    'en', 'fr', 'es', 'de', 'pt', 'ja', 'zh-CN', 'ko',
    'ar', 'ru', 'it', 'hi', 'tr', 'pl', 'nl', 'id',
  ];
  assert.deepEqual([...OFFICIAL_LANGUAGE_CODES], expectedCodes);

  const rtlActual = LOCALE_REGISTRY.filter((e) => e.dir === 'rtl').map((e) => e.code);
  assert.deepEqual(rtlActual, ['ar']);

  // No locale claims native human validation
  for (const entry of LOCALE_REGISTRY) {
    assert.equal(entry.nativeHumanValidated, false, `${entry.code} must not claim native human validation`);
    assert.equal(entry.genLanguageReady, true, `${entry.code} should have a generator profile`);
  }

  // zh-CN canonicalization
  assert.equal(resolveCanonicalLocale('zh'), 'zh-CN');
  assert.equal(resolveCanonicalLocale('zh-cn'), 'zh-CN');
  assert.equal(resolveCanonicalLocale('zh-Hans'), 'zh-CN');
  assert.equal(resolveCanonicalLocale('zh-SG'), 'zh-CN');
  assert.equal(canonicalLanguage('zh-CN'), 'zh');
  assert.equal(isCatalogLocale('zh-CN'), true);
  assert.equal(isLanguageFullyTranslated('zh-CN'), true);
  assert.equal(resolveDefaultGenLanguageForLocale('zh-CN'), 'zh');

  // Removed locales must NOT be active catalog locales and must resolve to en/ltr
  for (const removed of REMOVED_LOCALE_CODES) {
    assert.equal(isCatalogLocale(removed), false, `Removed locale ${removed} must not be active`);
    assert.equal(resolveCanonicalLocale(removed), 'en', `Removed locale ${removed} must fall back to en`);
    assert.equal(resolveLocaleDirection(removed), 'ltr');
    assert.equal(isLanguageFullyTranslated(removed), false);
  }
});

test('All 16 official UI languages have complete non-empty coverage across every i18n module without French leakage', () => {
  const studioKeys = [
    'heroTitle', 'heroAccent', 'heroDescription', 'unicodeHint', 'effectsHint', 'texturesHint', 'clearInput',
    'styleSearchLabel', 'styleSearchPlaceholder', 'filterCategory', 'allCategories', 'selectVisible', 'copySelected',
    'copyVisible', 'clearSelection', 'noStylesFound', 'selectStyle', 'title', 'inputLabel', 'inputPlaceholder',
    'copyPlain', 'quickPresets', 'unicodeTab', 'effectsTab', 'texturesTab', 'exportTab', 'fontFamily', 'fontSize',
    'letterSpacing', 'visualEffect', 'textureMask', 'transparentBg', 'exportQuality', 'exportPng', 'copySvg',
    'copyCss', 'copy', 'copied', 'clickToCopy', 'reset', 'typographySettings', 'chooseTexture', 'textureActive',
    'clickToApply', 'openCanvas', 'backHome', 'svgCopied', 'cssCopied', 'selectedForStudio', 'applyToCanvas',
  ] as const;

  const extraStyleKeys = ['smart', 'warrior', 'tech', 'ai', 'arcane-mage', 'brandable', 'gourmet'] as const;

  for (const lang of OFFICIAL_LANGUAGE_CODES) {
    assertAllStringsNonEmpty(getTranslations(lang), `translations[${lang}]`);
    assertAllStringsNonEmpty(getGeneratedMetadataCopy(lang), `generatedMetadata[${lang}]`);
    assertAllStringsNonEmpty(getAutoGenFallbackNotice(lang), `autoGenFallbackNotice[${lang}]`);
    assertAllStringsNonEmpty(getLocalizedJapaneseAnimeDisclaimer(lang), `jaAnimeDisclaimer[${lang}]`);
    assertAllStringsNonEmpty(getLanguageModalLabels(lang), `languageModal[${lang}]`);
    assertAllStringsNonEmpty(getLanguageReviewUiLabels(lang), `languageReviewUi[${lang}]`);
    assertAllStringsNonEmpty(getNameDetailsLabels(lang), `nameDetails[${lang}]`);
    assertAllStringsNonEmpty(getMyNamesAuditLabels(lang), `myNames[${lang}]`);
    assertAllStringsNonEmpty(getLocalizedFaq(lang), `faq[${lang}]`);
    assertAllStringsNonEmpty(getLocalizedStorageError('unsupportedBackupVersion', lang), `storageError[${lang}]`);
    assertAllStringsNonEmpty(getStorageCsvLabels(lang), `csvLabels[${lang}]`);
    assertAllStringsNonEmpty(getProjectWorkspaceCopy(lang), `workspace[${lang}]`);
    assertAllStringsNonEmpty(getSeedCopy(lang), `seedCopy[${lang}]`);
    assertAllStringsNonEmpty(getCreativeStudioUiCopy(lang), `creativeStudioUi[${lang}]`);
    assertAllStringsNonEmpty(getUnifiedAnalysisLabels(lang), `unifiedAnalysis[${lang}]`);
    assertAllStringsNonEmpty(getNameIntelligenceLabels(lang), `nameIntelligence[${lang}]`);
    assertAllStringsNonEmpty(getReportMessages(lang), `reportMessages[${lang}]`);
    assertAllStringsNonEmpty(getCreativeStudioCatalogBundle(lang), `creativeStudioCatalog[${lang}]`);

    for (const sk of studioKeys) {
      assertAllStringsNonEmpty(getStudioLabel(lang, sk), `studio[${lang}].${sk}`);
    }
    for (const styleKey of extraStyleKeys) {
      assertAllStringsNonEmpty(getLocalizedStyleLabel(styleKey, lang), `styleLabel[${lang}].${styleKey}`);
    }

    const templates = getBioCaptionTemplates(lang);
    assert.ok(templates.length >= 9, `Expected >= 9 bio/caption templates for ${lang}`);
    assertAllStringsNonEmpty(templates, `bioTemplates[${lang}]`);

    const businessTemplate = templates.find((t) => t.id === 'bio-business');
    assert.ok(businessTemplate, `Missing bio-business template for ${lang}`);
    const substituted = applyNameToBioTemplateContent(businessTemplate.content, 'Asteria');
    assert.ok(substituted.includes('Asteria'), `Placeholder substitution failed for ${lang}`);

    assertAllStringsNonEmpty(getLocalizedVisualEffectName('neon-cyber', lang, 'Cyber Neon'), `effectName[${lang}]`);
    assertAllStringsNonEmpty(getLocalizedVisualEffectDescription('neon-cyber', lang, 'Glow'), `effectDesc[${lang}]`);
    assertAllStringsNonEmpty(getLocalizedTextureFillName('carbon-fiber', lang, 'Carbon'), `textureName[${lang}]`);
    assertAllStringsNonEmpty(getLocalizedColorPresetName('cyber-cyan', lang, 'Cyan'), `colorPreset[${lang}]`);
    assertAllStringsNonEmpty(getLocalizedUnicodeStyleName('bold-serif', lang, 'Bold Serif'), `unicodeStyle[${lang}]`);
    assertAllStringsNonEmpty(getLocalizedSymbolCategoryLabel('stars', lang), `symbolCategory[${lang}]`);
    assertAllStringsNonEmpty(getLocalizedFontOptionLabel('modern', lang, 'Modern'), `fontOption[${lang}]`);
    assert.equal(getLocalizedUsernameValidationErrors(['empty', 'whitespace'], lang).length, 2);

    if (lang !== 'fr') {
      assertNoFrenchLeakage(getTranslations(lang), `translations[${lang}]`);
      assertNoFrenchLeakage(getLocalizedFaq(lang), `faq[${lang}]`);
      assertNoFrenchLeakage(getReportMessages(lang), `reportMessages[${lang}]`);
      assertNoFrenchLeakage(getUnifiedAnalysisLabels(lang), `unifiedAnalysis[${lang}]`);
      assertNoFrenchLeakage(getNameIntelligenceLabels(lang), `nameIntelligence[${lang}]`);
      assertNoFrenchLeakage(getCreativeStudioCatalogBundle(lang), `creativeStudioCatalog[${lang}]`);
    }

    const sampleAnalysis = analyzeNameCompletely({
      name: 'Asterion',
      generatorId: 'brand',
      style: 'tech',
      interfaceLanguage: lang,
      generationLanguage: resolveDefaultGenLanguageForLocale(lang),
    });
    if (lang !== 'fr') {
      assertNoFrenchLeakage(sampleAnalysis.report, `report[${lang}]`);
    }
  }
});

test('Honest generator description & editorial metadata accounting across 234 generators × 16 locales', () => {
  assert.equal(ALL_GENERATORS_LIST.length, 234);

  let specificCount = 0;
  let fallbackCategoryCount = 0;
  for (const generator of ALL_GENERATORS_LIST) {
    const covEn = getGeneratorDescriptionCoverage(generator, 'en');
    if (covEn === 'generator-specific') specificCount++;
    else if (covEn === 'category-fallback') fallbackCategoryCount++;
    else assert.fail(`Unexpected source-fallback description for ${generator.id} in en`);

    assert.equal(hasLocalizedGeneratorDescription(generator.id, 'en'), covEn === 'generator-specific');
    assert.equal(hasLocalizedEditorialMeta(generator.id, 'en'), true);

    for (const lang of OFFICIAL_LANGUAGE_CODES) {
      const title = getLocalizedGeneratorTitle(generator.id, lang, generator.title);
      const desc = getLocalizedGeneratorDescription(generator, lang);
      const editorial = getLocalizedEditorialMeta(generator, lang, title);
      assert.ok(title.trim().length > 0);
      assert.ok(desc.trim().length > 0);
      assert.ok(editorial.faqTitle.trim().length > 0);
      if (lang !== 'fr') {
        assertNoFrenchLeakage(editorial, `editorial[${generator.id}][${lang}]`);
      }
    }
  }

  assert.equal(specificCount, 70, 'Exactly 70 generators have generator-specific descriptions');
  assert.equal(fallbackCategoryCount, 164, 'Remaining 164 generators honestly use category-level fallback templates');
});

test('Full 234 × 16 (3,744) generator × locale smoke test produces valid output without French leakage', () => {
  let combinations = 0;
  let validNames = 0;

  for (const generator of ALL_GENERATORS_LIST) {
    for (const entry of LOCALE_REGISTRY) {
      combinations++;
      storageMock.clear();
      const targetGenLang = resolveDefaultGenLanguageForLocale(entry.code);
      const results = generateNames({
        generatorId: generator.id,
        genLanguage: targetGenLang,
        interfaceLanguage: entry.code,
        quantity: 2,
        seed: `m16:${generator.id}:${entry.code}`,
      });

      assert.ok(Array.isArray(results), `Non-array result for ${generator.id}/${entry.code}`);
      if (results.length === 0) {
        assert.equal(generator.id, 'baby_name', `Unexpected empty batch for ${generator.id}/${entry.code}`);
        continue;
      }

      for (const item of results) {
        assert.ok(String(item.name || '').trim().length > 0, `Empty name for ${generator.id}/${entry.code}`);
        assert.ok(String(item.style || '').trim().length > 0, `Empty style for ${generator.id}/${entry.code}`);
        if (entry.code !== 'fr') {
          assertNoFrenchLeakage(
            [item.style, item.disclaimer, item.pronunciation, item.strengths, item.watchouts],
            `generatedMeta[${generator.id}][${entry.code}]`
          );
        }
        validNames++;
      }
    }
  }

  assert.equal(combinations, 234 * 16);
  assert.ok(validNames > 7000, `Expected >7,000 generated names across 3,744 combinations, got ${validNames}`);
});
