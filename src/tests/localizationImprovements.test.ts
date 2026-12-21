import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getLocaleRegistryStats,
  getLocalizedLanguageDisplayName,
  isFallbackUiLocale,
  resolveLocaleDirection,
} from '../i18n/localeRegistry';
import {
  getAlphabeticalLanguages,
  getLocalizedGenLanguages,
} from '../services/settings';
import {
  buildNativeReviewPack,
  formatNativeReviewMarkdown,
} from '../i18n/nativeReviewExport';
import { generateNames } from '../services/generatorEngine';
import { GENERATORS_METADATA } from '../data/generators';
import { getLocalizedGeneratorTitle, getLocalizedGeneratorShortTitle } from '../i18n/generatorTitles';
import { getLocalizedGeneratorDescription } from '../i18n/generatorContent';

test('getLocalizedLanguageDisplayName and getAlphabeticalLanguages localize labels per UI locale', () => {
  const spanishInEnglish = getLocalizedLanguageDisplayName('es', 'en');
  const germanInSpanish = getLocalizedLanguageDisplayName('de', 'es');
  const arabicInArabic = getLocalizedLanguageDisplayName('ar', 'ar');

  assert.equal(spanishInEnglish, 'Spanish');
  assert.equal(germanInSpanish, 'Alemán');
  assert.ok(arabicInArabic.length > 0 && arabicInArabic !== 'Arabe');

  const sortedEn = getAlphabeticalLanguages('en');
  assert.equal(sortedEn.length, 16);
  const deEntryEn = sortedEn.find((item) => item.code === 'de');
  assert.equal(deEntryEn?.label, 'German');
});

test('getLocalizedGenLanguages localizes special modes and target language descriptions', () => {
  const arList = getLocalizedGenLanguages('ar');
  const enList = getLocalizedGenLanguages('en');
  const esList = getLocalizedGenLanguages('es');

  assert.equal(arList.length, enList.length);
  assert.notEqual(arList.find((x) => x.code === 'auto')?.label, enList.find((x) => x.code === 'auto')?.label);
  assert.notEqual(esList.find((x) => x.code === 'nordic')?.desc, enList.find((x) => x.code === 'nordic')?.desc);
  assert.ok(esList.find((x) => x.code === 'tech')?.label.includes('Ciber'));
});

test('RTL direction and fallback status helpers remain accurate for the 16 official locales', () => {
  assert.equal(resolveLocaleDirection('ar'), 'rtl');
  for (const code of ['en', 'fr', 'es', 'de', 'pt', 'ja', 'zh-CN', 'ko', 'ru', 'it', 'hi', 'tr', 'pl', 'nl', 'id'] as const) {
    assert.equal(resolveLocaleDirection(code), 'ltr', `${code} should resolve to ltr`);
    assert.equal(isFallbackUiLocale(code), false, `${code} should not be a fallback locale`);
  }
  assert.equal(isFallbackUiLocale('ar'), false);
  for (const retired of ['sv', 'vi', 'th', 'el', 'he', 'fa', 'ur', 'ps', 'uk', 'bn', 'nb', 'hu', 'yi'] as const) {
    assert.equal(isFallbackUiLocale(retired), true, `${retired} should be treated as unsupported/fallback`);
  }

  const stats = getLocaleRegistryStats();
  assert.equal(stats.total, 16);
  assert.equal(stats.verified, 2);
  assert.equal(stats.awaitingReview, 14);
  assert.equal(stats.fallback, 0);
});

test('buildNativeReviewPack & formatNativeReviewMarkdown distinguish verified and awaiting_review across official locales', () => {
  const frPack = buildNativeReviewPack('fr');
  assert.equal(frPack.locale.translationStatus, 'verified');
  assert.ok(frPack.uiStrings.every((row) => row.reviewerStatus === 'verified'));

  const arPack = buildNativeReviewPack('ar');
  assert.equal(arPack.locale.translationStatus, 'awaiting_review');
  assert.equal(arPack.locale.direction, 'rtl');
  assert.ok(arPack.reviewInstructions.some((line) => line.includes('RTL')));
  assert.ok(arPack.sampleGeneratedNames.some((s) => s.generatorId === 'brand' && s.names.length > 0));
  const arMd = formatNativeReviewMarkdown(arPack);
  assert.ok(arMd.includes('NameForge Native-Speaker Review Pack'));
  assert.ok(arMd.includes('needs_native_review'));

  for (const code of ['es', 'de', 'pt', 'ja', 'zh-CN', 'ko', 'ru', 'it', 'hi', 'tr', 'pl', 'nl', 'id'] as const) {
    const pack = buildNativeReviewPack(code);
    assert.equal(pack.locale.translationStatus, 'awaiting_review');
    assert.equal(pack.locale.direction, 'ltr');
    assert.ok(pack.uiStrings.every((row) => !row.usesEnglishFallback));
    assert.ok(pack.uiStrings.every((row) => row.reviewerStatus === 'needs_native_review'));
  }
});

test('generateNames respects interfaceLanguage for auto generation and metadata without breaking legacy default', () => {
  const legacyDefault = generateNames({
    generator: 'brand',
    genLanguage: 'en',
    quantity: 4,
    seed: 'meta-contract',
  });
  assert.match(legacyDefault[0].disclaimer || '', /ne vérifie ni la disponibilité juridique/i);

  const enUi = generateNames({
    generator: 'brand',
    genLanguage: 'auto',
    interfaceLanguage: 'en',
    quantity: 5,
    seed: 'auto-en',
  });
  assert.match(enUi[0].disclaimer || '', /does not verify legal availability, domains, or social handles/i);
  assert.ok(enUi[0].strengths && enUi[0].strengths.every((s) => !/Mémorisation|Identité/i.test(s)));

  const esNames = generateNames({
    generator: 'brand',
    genLanguage: 'es',
    interfaceLanguage: 'es',
    quantity: 8,
    seed: 'lang-diff',
  }).map((r) => r.name);

  const deNames = generateNames({
    generator: 'brand',
    genLanguage: 'de',
    interfaceLanguage: 'de',
    quantity: 8,
    seed: 'lang-diff',
  }).map((r) => r.name);

  const enNames = generateNames({
    generator: 'brand',
    genLanguage: 'en',
    interfaceLanguage: 'en',
    quantity: 8,
    seed: 'lang-diff',
  }).map((r) => r.name);

  assert.notDeepEqual(esNames, enNames, 'Spanish generation must produce distinct output from English');
  assert.notDeepEqual(deNames, enNames, 'German generation must produce distinct output from English');
  assert.notDeepEqual(esNames, deNames, 'Spanish and German generation must produce distinct outputs');

  const nordicTitles = generateNames({
    generator: 'fantasy',
    genLanguage: 'nordic',
    interfaceLanguage: 'en',
    format: 'title',
    quantity: 12,
    seed: 'nordic-check',
  }).map((r) => r.name);

  for (const name of nordicTitles) {
    assert.ok(!/\b(le Téméraire|l'Ancien|Cœur-de-Givre|de l'Acier|Brise-Ciel)\b/i.test(name), `Unexpected French title in nordic output: ${name}`);
  }
});

test('retired fallback UI locales use English generator titles while official locales use localized titles and descriptions', () => {
  const brandMeta = GENERATORS_METADATA.brand;
  const compatTitle = getLocalizedGeneratorTitle('brand', 'yi' as any, brandMeta.title);
  const compatShortTitle = getLocalizedGeneratorShortTitle('brand', 'yi' as any, brandMeta.shortTitle);
  const compatDescription = getLocalizedGeneratorDescription(brandMeta, 'yi' as any);

  const enTitle = getLocalizedGeneratorTitle('brand', 'en', brandMeta.title);
  const enShortTitle = getLocalizedGeneratorShortTitle('brand', 'en', brandMeta.shortTitle);
  const enDescription = getLocalizedGeneratorDescription(brandMeta, 'en');

  assert.equal(compatTitle, enTitle);
  assert.equal(compatShortTitle, enShortTitle);
  assert.equal(compatDescription, enDescription);
  assert.ok(!/Générateur|Créez des noms/i.test(compatTitle));
  assert.ok(!/Générateur|Créez des noms/i.test(compatDescription));

  for (const code of ['es', 'de', 'pt', 'ja', 'zh-CN', 'ko', 'ar', 'ru', 'it', 'hi', 'tr', 'pl', 'nl', 'id'] as const) {
    const localizedTitle = getLocalizedGeneratorTitle('brand', code, brandMeta.title);
    const localizedDescription = getLocalizedGeneratorDescription(brandMeta, code);
    assert.notEqual(localizedTitle, enTitle);
    assert.notEqual(localizedDescription, enDescription);
  }
});
