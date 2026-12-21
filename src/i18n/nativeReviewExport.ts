import { GenLanguageCode, LanguageCode } from '../types';
import { getTranslations } from './index';
import { getShellLabels } from './shell';
import {
  getLocaleEntry,
  getLocalizedLanguageDisplayName,
  resolveDefaultGenLanguageForLocale,
} from './localeRegistry';
import { generateNames } from '../services/generatorEngine';

export interface NativeReviewUiEntry {
  key: string;
  englishReference: string;
  currentTranslation: string;
  usesEnglishFallback: boolean;
  reviewerStatus: 'verified' | 'needs_native_review' | 'missing_translation';
  suggestedRevision: string;
}

export interface NativeReviewSampleOutput {
  generatorId: 'brand' | 'fantasy' | 'baby_name' | 'slogan';
  requestedGenLanguage: GenLanguageCode;
  names: string[];
}

export interface NativeReviewPack {
  schemaVersion: number;
  generatedAt: string;
  locale: {
    code: LanguageCode;
    nativeName: string;
    englishName: string;
    direction: 'ltr' | 'rtl';
    translationStatus: string;
    fallbackLocale: LanguageCode;
    genLanguageReady: boolean;
  };
  reviewInstructions: string[];
  uiStrings: NativeReviewUiEntry[];
  sampleGeneratedNames: NativeReviewSampleOutput[];
}

export function buildNativeReviewPack(targetLanguage: LanguageCode): NativeReviewPack {
  const entry = getLocaleEntry(targetLanguage);
  const enUi = getTranslations('en');
  const targetUi = getTranslations(entry.code);
  const enShell = getShellLabels('en');
  const targetShell = getShellLabels(entry.code);

  const pairs: Array<[string, string, string]> = [
    ['nav.home', enUi.nav.home, targetUi.nav.home],
    ['nav.generators', enUi.nav.generators, targetUi.nav.generators],
    ['nav.myNames', enUi.nav.myNames, targetUi.nav.myNames],
    ['nav.settings', enUi.nav.settings, targetUi.nav.settings],
    ['hero.titleA', enUi.hero.titleA, targetUi.hero.titleA],
    ['hero.titleB', enUi.hero.titleB, targetUi.hero.titleB],
    ['hero.subtitle', enUi.hero.subtitle, targetUi.hero.subtitle],
    ['generatorControl.generateBtn', enUi.generatorControl.generateBtn, targetUi.generatorControl.generateBtn],
    ['generatorControl.styleLabel', enUi.generatorControl.styleLabel, targetUi.generatorControl.styleLabel],
    ['generatorControl.genLangLabel', enUi.generatorControl.genLangLabel, targetUi.generatorControl.genLangLabel],
    ['nameCard.save', enUi.nameCard.save, targetUi.nameCard.save],
    ['nameCard.copy', enUi.nameCard.copy, targetUi.nameCard.copy],
    ['settingsModal.title', enUi.settingsModal.title, targetUi.settingsModal.title],
    ['shell.surpriseMe', enShell.surpriseMe, targetShell.surpriseMe],
    ['shell.families.fantasy', enShell.families.fantasy, targetShell.families.fantasy],
    ['shell.families.business', enShell.families.business, targetShell.families.business],
  ];

  const isFallback = entry.translationStatus === 'fallback';
  const uiStrings: NativeReviewUiEntry[] = pairs.map(([key, enVal, targetVal]) => {
    const identicalToEn = entry.code !== 'en' && targetVal === enVal;
    const usesEnglishFallback = isFallback || identicalToEn;
    return {
      key,
      englishReference: enVal,
      currentTranslation: targetVal,
      usesEnglishFallback,
      reviewerStatus:
        entry.translationStatus === 'verified'
          ? 'verified'
          : isFallback
            ? 'missing_translation'
            : 'needs_native_review',
      suggestedRevision: '',
    };
  });

  const resolvedGenLang = resolveDefaultGenLanguageForLocale(entry.code);
  const sampleGenerators: Array<'brand' | 'fantasy' | 'baby_name' | 'slogan'> = [
    'brand',
    'fantasy',
    'baby_name',
    'slogan',
  ];

  const sampleGeneratedNames: NativeReviewSampleOutput[] = sampleGenerators.map((generatorId) => {
    const batch = generateNames({
      generator: generatorId,
      genLanguage: resolvedGenLang,
      interfaceLanguage: entry.code,
      quantity: 5,
      seed: `native-review-${entry.code}-${generatorId}`,
    });
    return {
      generatorId,
      requestedGenLanguage: resolvedGenLang,
      names: batch.map((item) => item.name),
    };
  });

  const reviewInstructions = [
    `Review UI translations for "${entry.native}" (${entry.code}) against the English reference.`,
    `Current UI coverage status: ${entry.translationStatus}${isFallback ? ' (currently using English fallback)' : ''}.`,
    entry.dir === 'rtl'
      ? 'Verify right-to-left (RTL) punctuation, mixed Latin/RTL isolation, and natural Arabic/Hebrew phrasing.'
      : 'Verify grammar, tone, natural idiom, and button/label conciseness.',
    'Review generated name samples below for morphological naturalness and cultural appropriateness.',
  ];

  return {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    locale: {
      code: entry.code,
      nativeName: entry.native,
      englishName: getLocalizedLanguageDisplayName(entry.code, 'en'),
      direction: entry.dir,
      translationStatus: entry.translationStatus,
      fallbackLocale: entry.fallbackLocale,
      genLanguageReady: entry.genLanguageReady,
    },
    reviewInstructions,
    uiStrings,
    sampleGeneratedNames,
  };
}

export function formatNativeReviewMarkdown(pack: NativeReviewPack): string {
  const lines: string[] = [
    `# NameForge Native-Speaker Review Pack — ${pack.locale.nativeName} (${pack.locale.code})`,
    '',
    `- **English name**: ${pack.locale.englishName}`,
    `- **Direction**: \`${pack.locale.direction}\``,
    `- **Translation status**: \`${pack.locale.translationStatus}\``,
    `- **Fallback locale**: \`${pack.locale.fallbackLocale}\``,
    `- **Dedicated generator language rules**: ${pack.locale.genLanguageReady ? 'Yes' : 'Fallback to English'}`,
    '',
    '## Reviewer Checklist',
    ...pack.reviewInstructions.map((item) => `- [ ] ${item}`),
    '',
    '## UI Strings Review',
    '| Key | English Reference | Current Copy | Status | Suggested Revision |',
    '| --- | --- | --- | --- | --- |',
    ...pack.uiStrings.map(
      (row) =>
        `| \`${row.key}\` | ${row.englishReference.replace(/\|/g, '\\|')} | ${row.currentTranslation.replace(/\|/g, '\\|')} | \`${row.reviewerStatus}\` | |`
    ),
    '',
    '## Sample Generated Outputs',
    ...pack.sampleGeneratedNames.map((sample) => {
      const rendered = sample.names.length > 0 ? sample.names.join(', ') : '(honest empty: no curated bank in this script yet)';
      return `- **${sample.generatorId}** (\`genLanguage=${sample.requestedGenLanguage}\`): ${rendered}`;
    }),
    '',
  ];
  return lines.join('\n');
}
