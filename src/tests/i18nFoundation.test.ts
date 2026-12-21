import assert from 'node:assert/strict';
import {
  LOCALE_REGISTRY,
  LOCALE_ALIASES,
  OFFICIAL_LANGUAGE_CODES,
  REMOVED_LOCALE_CODES,
  canonicalLanguage,
  resolveCanonicalLocale,
  resolveLocaleDirection,
  resolveDefaultGenLanguageForLocale,
  getLocaleEntry,
  getLocaleRegistryStats,
  isCatalogLocale,
} from '../i18n/localeRegistry';
import {
  getLocalizedStorageError,
  getStorageCsvLabels,
  getProjectWorkspaceCopy,
  getSeedCopy,
  getCreativeStudioUiCopy,
} from '../i18n/moduleLabels';
import { SUPPORTED_LANGUAGES } from '../services/settings';
import { getTextDirection, isRtlLanguage } from '../utils/locale';
import { createNameInsight } from '../services/nameInsightService';
import { getLocalizedNameInsightCategoryLabel, NAME_INSIGHT_CATEGORY_LABELS } from '../data/nameInsightData';
import { FULL_TRANSLATION_LANGUAGES, getTranslations } from '../i18n';

// 1. Registry completeness & alignment with SUPPORTED_LANGUAGES
const stats = getLocaleRegistryStats();
assert.equal(stats.total, 16, 'Registry must contain exactly 16 official UI languages');
assert.equal(SUPPORTED_LANGUAGES.length, 16, 'SUPPORTED_LANGUAGES must match the 16 official registry entries');
assert.equal(stats.completePacks, 16);
assert.equal(stats.verified, 2, 'Only reference locales (en, fr) should be marked verified');
assert.equal(stats.awaitingReview, 14);
assert.equal(stats.fallback, 0);
assert.equal(stats.rtlCount, 1);
assert.equal(new Set(LOCALE_REGISTRY.map((e) => e.code)).size, 16, 'Registry codes must be unique');
assert.deepEqual(
  SUPPORTED_LANGUAGES.map((l) => l.code),
  LOCALE_REGISTRY.map((l) => l.code),
  'SUPPORTED_LANGUAGES must match canonical LOCALE_REGISTRY codes'
);

// 2. Honest translation & native human validation invariants
for (const entry of LOCALE_REGISTRY) {
  assert.equal(entry.nativeHumanValidated, false, `${entry.code} must not claim native human validation`);
  if (entry.code === 'en' || entry.code === 'fr') {
    assert.equal(entry.translationStatus, 'verified');
  } else {
    assert.equal(FULL_TRANSLATION_LANGUAGES.includes(entry.code), true);
    assert.equal(entry.translationStatus, 'awaiting_review', `${entry.code} should stay awaiting_review until human audited`);
  }
}

// 3. Explicit aliases (zh -> zh-CN) & retired 66 locales fall back to en/ltr
assert.equal(LOCALE_ALIASES.zh, 'zh-CN');
assert.equal(resolveCanonicalLocale('zh'), 'zh-CN');
assert.equal(resolveCanonicalLocale('zh-CN'), 'zh-CN');
assert.equal(resolveCanonicalLocale('zh-Hans'), 'zh-CN');
assert.equal(canonicalLanguage('zh-CN'), 'zh');
assert.equal(isCatalogLocale('zh-CN'), true);
assert.equal(isCatalogLocale('fr'), true);
assert.equal(isCatalogLocale('uk'), false);
assert.equal(isCatalogLocale('nb'), false);
assert.equal(isCatalogLocale('he'), false);
assert.equal(resolveCanonicalLocale('uk'), 'en');
assert.equal(resolveCanonicalLocale('nb'), 'en');
assert.equal(resolveCanonicalLocale('he'), 'en');
assert.equal(resolveLocaleDirection('he'), 'ltr');
assert.equal(resolveDefaultGenLanguageForLocale('fr'), 'fr');
assert.equal(resolveDefaultGenLanguageForLocale('zh-CN'), 'zh');
assert.equal(resolveDefaultGenLanguageForLocale('fa'), 'en');
assert.equal(OFFICIAL_LANGUAGE_CODES.length, 16);
assert.equal(REMOVED_LOCALE_CODES.length, 66);

// 4. Sole RTL locale (ar) consistent across registry & locale helpers
const arEntry = getLocaleEntry('ar');
assert.equal(arEntry.dir, 'rtl', 'ar must be RTL');
assert.equal(arEntry.rtlReady, true, 'ar must flag rtlReady');
assert.equal(getTextDirection('ar'), 'rtl');
assert.equal(isRtlLanguage('ar'), true);
assert.equal(getTextDirection('en'), 'ltr');
assert.equal(isRtlLanguage('fr'), false);

// 5. Centralized module labels (storage errors, CSV headers, workspace, seed copy, studio UI)
assert.equal(getLocalizedStorageError('projectNotFound', 'en'), 'Project not found.');
assert.equal(getLocalizedStorageError('projectNotFound', 'fr'), 'Projet introuvable.');
assert.notEqual(getLocalizedStorageError('invalidJsonFormat', 'ar'), getLocalizedStorageError('invalidJsonFormat', 'en'));
assert.deepEqual(
  getStorageCsvLabels('en').headers,
  ['Name', 'Generator', 'Style', 'Saved', 'Liked', 'Star rating', 'Collection', 'Private note', 'Created at']
);
assert.deepEqual(
  getStorageCsvLabels('fr').headers,
  ['Nom', 'Générateur', 'Style', 'Enregistré', 'Aimé', 'Note étoiles', 'Collection', 'Note privée', 'Date de création']
);
assert.ok(getProjectWorkspaceCopy('zh-CN').title.length > 0);
assert.ok(getSeedCopy('ko').help.includes('설정을 사용하면'), 'Korean seed copy should have correct particle');
assert.equal(getCreativeStudioUiCopy('es').title, 'Estudio de diseño de nombres');
assert.equal(getCreativeStudioUiCopy('de').title, 'Namens-Designstudio');

// 6. zh-CN dictionary sanity check
assert.ok(getTranslations('zh-CN').nav.generators.length > 0);

// 7. Localized NameInsightCategory labels preserve English default while localizing non-English views
assert.equal(getLocalizedNameInsightCategoryLabel('brand', 'en'), NAME_INSIGHT_CATEGORY_LABELS.brand);
assert.equal(getLocalizedNameInsightCategoryLabel('brand', 'fr'), 'Marque et identité');
assert.equal(getLocalizedNameInsightCategoryLabel('brand', 'ar'), 'العلامة والهوية');
const frInsight = createNameInsight({
  name: 'Asterion',
  generatorId: 'brand',
  style: 'modern',
  description: 'Description test',
  language: 'fr',
});
assert.equal(frInsight?.categoryLabel, 'Marque et identité');

console.log('PASS i18nFoundation: verified 16-language registry, zh-CN canonicalization, sole RTL ar, module labels, and category localization.');
