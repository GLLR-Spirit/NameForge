import type {
  GeneratedName,
  GeneratorId,
  GenLanguageCode,
} from '../types';
import type {
  ArabicLinguisticDetails,
  BrandPersonalityTrait,
  CategorizedNameVariations,
  ComparisonCandidateSource,
  IntelligenceChecklistItem,
  JapaneseLinguisticDetails,
  NameComparisonEntry,
  NameComparisonReport,
  NameInsightMetrics,
  NameInsightResult,
  NameIntelligenceReport,
  NameOriginClassification,
  PronunciationDifficultyLevel,
  QualityCriterionAssessment,
  ReportVerificationStatus,
  ScriptBreakdownEntry,
  VisualBrandColor,
  VisualBrandColorRole,
  VisualDirectionPreset,
  VisualExtensionItem,
} from '../types/nameInsight';
import type { NameQualityResult } from './linguisticQuality';
import type { CategoryLanguageCompatibility } from './languageCompatibility';
import { screenTrademarkSimilarity } from './trademarkSafeguard';
import { screenNameSemantics } from './semanticSafety';
import { splitJapaneseMora, type HangulSyllableParts } from './phoneticUnits';
import { getUnifiedAnalysisLabels, formatTargetLanguageName } from '../i18n/unifiedAnalysisLabels';
import { getNameIntelligenceLabels } from '../i18n/nameIntelligenceLabels';
import { getEnhancementsLabels } from '../i18n/enhancementsLabels';
import { getLocalizedGeneratorShortTitle } from '../i18n/generatorTitles';
import { getReportMessages, interpolateReportMsg, type ScriptClassKey } from '../i18n/reportMessages';
import { GENERATORS_METADATA } from '../data/generators';

const ISO_SCRIPT_CODES: Record<ScriptClassKey, string> = {
  latin: 'Latn',
  arabic: 'Arab',
  hebrew: 'Hebr',
  cyrillic: 'Cyrl',
  greek: 'Grek',
  devanagari: 'Deva',
  bengali: 'Beng',
  thai: 'Thai',
  hangul: 'Hang',
  hiragana: 'Hira',
  katakana: 'Kana',
  han: 'Hani',
  other: 'Zyyy',
};

function detectCharScript(ch: string): string {
  if (/\p{Script=Latin}/u.test(ch)) return 'latin';
  if (/\p{Script=Arabic}/u.test(ch)) return 'arabic';
  if (/\p{Script=Hebrew}/u.test(ch)) return 'hebrew';
  if (/\p{Script=Cyrillic}/u.test(ch)) return 'cyrillic';
  if (/\p{Script=Greek}/u.test(ch)) return 'greek';
  if (/\p{Script=Devanagari}/u.test(ch)) return 'devanagari';
  if (/\p{Script=Bengali}/u.test(ch)) return 'bengali';
  if (/\p{Script=Thai}/u.test(ch)) return 'thai';
  if (/\p{Script=Hangul}/u.test(ch)) return 'hangul';
  if (/\p{Script=Hiragana}/u.test(ch)) return 'hiragana';
  if (/\p{Script=Katakana}/u.test(ch)) return 'katakana';
  if (/\p{Script=Han}/u.test(ch)) return 'han';
  return 'other';
}

function estimateLatinSyllables(text: string): string[] {
  const words = text
    .trim()
    .split(/[\s\-_'’]+/u)
    .filter((w) => /\p{L}/u.test(w));
  const units: string[] = [];
  for (const word of words) {
    const clean = word.normalize('NFC');
    const chunks = clean.match(/[^aeiouyàâäéèêëîïôöùûüÿœæáéíóúñąćęłńóśźżäöüßăâîșțåøāēīōū]*[aeiouyàâäéèêëîïôöùûüÿœæáéíóúäöüāēīōū]+(?:[^aeiouyàâäéèêëîïôöùûüÿœæáéíóúäöüāēīōū]+(?=$))?/giu);
    if (chunks && chunks.length > 0) {
      units.push(...chunks);
    } else {
      units.push(clean);
    }
  }
  return units;
}

function analyzeArabicSpecifics(name: string, targetLang: string, interfaceLang: string): ArabicLinguisticDetails {
  const msg = getReportMessages(interfaceLang);
  const hasArabic = /\p{Script=Arabic}/u.test(name);
  const hasLatin = /\p{Script=Latin}/u.test(name);
  const harakatMatches = name.match(/[\u064B-\u065F\u0670]/gu) ?? [];
  const hasHarakat = harakatMatches.length > 0;
  const isArabicContext = hasArabic || targetLang === 'ar';

  if (!isArabicContext) {
    return {
      isArabicScript: false,
      hasHarakat: false,
      hasLatinInArabic: false,
      diacriticCount: 0,
      notes: [],
    };
  }

  const notes: string[] = [];
  if (hasArabic && !hasHarakat) {
    notes.push(msg.arabic.noHarakat);
  } else if (hasArabic && hasHarakat) {
    notes.push(interpolateReportMsg(msg.arabic.withHarakat, { count: harakatMatches.length }));
  }
  if (hasArabic && hasLatin) {
    notes.push(msg.arabic.mixedScript);
  } else if (!hasArabic && targetLang === 'ar') {
    notes.push(msg.arabic.transliterated);
  }

  return {
    isArabicScript: hasArabic,
    hasHarakat,
    hasLatinInArabic: hasArabic && hasLatin,
    diacriticCount: harakatMatches.length,
    notes,
  };
}

function analyzeJapaneseSpecifics(
  name: string,
  generatorId: GeneratorId,
  isAttested: boolean,
  targetLang: string,
  interfaceLang: string
): JapaneseLinguisticDetails {
  const msg = getReportMessages(interfaceLang);
  const chars = Array.from(name.normalize('NFC'));
  const hiraganaCount = chars.filter((c) => /\p{Script=Hiragana}/u.test(c)).length;
  const katakanaCount = chars.filter((c) => /\p{Script=Katakana}/u.test(c)).length;
  const kanjiCount = chars.filter((c) => /\p{Script=Han}/u.test(c)).length;
  const romajiCount = chars.filter((c) => /\p{Script=Latin}/u.test(c)).length;
  const hasJaScript = hiraganaCount + katakanaCount + kanjiCount > 0;
  const isJaGen =
    targetLang === 'ja' ||
    hasJaScript ||
    ['japanese', 'anime', 'anime_hero', 'anime_villain', 'shinobi', 'samurai', 'kanji', 'mecha'].includes(generatorId);

  if (!isJaGen) {
    return {
      isJapaneseContext: false,
      hiraganaCount: 0,
      katakanaCount: 0,
      kanjiCount: 0,
      romajiCount: 0,
      scriptMixMode: 'non-japanese',
      authenticityDistinction: '',
      notes: [],
    };
  }

  let scriptMixMode: JapaneseLinguisticDetails['scriptMixMode'] = 'mixed';
  if (katakanaCount > 0 && hiraganaCount === 0 && kanjiCount === 0 && romajiCount === 0) scriptMixMode = 'katakana-only';
  else if (hiraganaCount > 0 && katakanaCount === 0 && kanjiCount === 0 && romajiCount === 0) scriptMixMode = 'hiragana-only';
  else if (kanjiCount > 0 && romajiCount === 0 && katakanaCount === 0) scriptMixMode = 'kanji-kana';
  else if (romajiCount > 0 && !hasJaScript) scriptMixMode = 'romaji';

  const isAnimeGenre = ['anime', 'anime_hero', 'anime_villain', 'mecha', 'shinobi'].includes(generatorId);
  const authenticityDistinction = isAttested
    ? msg.japanese.attested
    : isAnimeGenre || scriptMixMode === 'katakana-only'
      ? msg.japanese.animeCreative
      : msg.japanese.inspired;

  const notes: string[] = [];
  if (kanjiCount > 0) {
    notes.push(interpolateReportMsg(msg.japanese.kanjiNote, { count: kanjiCount }));
  }
  if (katakanaCount > 0) {
    notes.push(interpolateReportMsg(msg.japanese.katakanaNote, { count: katakanaCount }));
  }
  if (hiraganaCount > 0) {
    notes.push(interpolateReportMsg(msg.japanese.hiraganaNote, { count: hiraganaCount }));
  }

  return {
    isJapaneseContext: true,
    hiraganaCount,
    katakanaCount,
    kanjiCount,
    romajiCount,
    scriptMixMode,
    authenticityDistinction,
    notes,
  };
}

function getRelevantThematicUniverses(generatorId: GeneratorId, interfaceLang: string): string[] {
  const msg = getReportMessages(interfaceLang);
  const meta = GENERATORS_METADATA[generatorId];
  const fam = meta?.category ?? 'creative';
  if (['brand', 'startup', 'saas', 'ecommerce', 'agency', 'fintech', 'studio'].includes(generatorId) || fam === 'business') {
    return [...msg.thematicUniverses.business];
  }
  if (['scifi', 'cyberpunk', 'space', 'planet', 'starship', 'ai_system', 'tech', 'quantum'].includes(generatorId) || fam === 'innovation') {
    return [...msg.thematicUniverses.innovation];
  }
  if (['anime', 'anime_hero', 'anime_villain', 'manga', 'shinobi', 'samurai', 'idol'].includes(generatorId)) {
    return [...msg.thematicUniverses.anime];
  }
  if (['baby_name', 'first_name', 'surname', 'character'].includes(generatorId)) {
    return [...msg.thematicUniverses.personal];
  }
  if (fam === 'fantasy' || ['fantasy', 'elf', 'dragon', 'kingdom', 'tavern', 'rpg_quest'].includes(generatorId)) {
    return [...msg.thematicUniverses.fantasy];
  }
  return [...msg.thematicUniverses.creative];
}

function getRelevantAudiences(generatorId: GeneratorId, interfaceLang: string): string[] {
  const msg = getReportMessages(interfaceLang);
  const fam = GENERATORS_METADATA[generatorId]?.category ?? 'creative';
  if (fam === 'business') {
    return [...msg.audiences.business];
  }
  if (fam === 'innovation') {
    return [...msg.audiences.innovation];
  }
  if (fam === 'fantasy') {
    return [...msg.audiences.fantasy];
  }
  return [...msg.audiences.creative];
}

function getRecommendedFontsForScripts(scripts: string[], interfaceLang: string): string[] {
  const msg = getReportMessages(interfaceLang);
  if (scripts.includes('arabic')) {
    return [...msg.fonts.arabic];
  }
  if (scripts.includes('hiragana') || scripts.includes('katakana') || scripts.includes('han')) {
    return [...msg.fonts.cjk];
  }
  if (scripts.includes('hangul')) {
    return [...msg.fonts.hangul];
  }
  if (scripts.includes('cyrillic') || scripts.includes('greek')) {
    return [...msg.fonts.cyrillicGreek];
  }
  if (scripts.includes('devanagari') || scripts.includes('bengali') || scripts.includes('thai')) {
    return [...msg.fonts.indicThai];
  }
  return [...msg.fonts.latin];
}

function buildCategorizedVariations(
  name: string,
  baseVariations: string[],
  metrics: NameInsightMetrics
): CategorizedNameVariations {
  const clean = name.normalize('NFC').trim();
  const parts = clean.split(/[\s\-_]+/u).filter(Boolean);
  const latinOnly = metrics.writingSystems.every((s) => s === 'latin');
  const firstWord = parts[0] || clean;
  const asciiSlug = clean
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, '')
    .toLowerCase();

  const shortSet = new Set<string>();
  if (parts.length > 1) {
    shortSet.add(firstWord);
  }
  if (Array.from(clean).length > 6) {
    shortSet.add(Array.from(firstWord).slice(0, Math.min(5, Array.from(firstWord).length)).join(''));
  } else {
    shortSet.add(clean);
  }

  const extendedSet = new Set<string>(baseVariations.slice(0, 3));
  if (latinOnly && parts.length === 1) {
    extendedSet.add(`${clean} Studio`);
    extendedSet.add(`${clean} Labs`);
  }

  const altSpellingSet = new Set<string>();
  if (latinOnly && clean.length >= 4) {
    if (/c(?=[eiy])/i.test(clean)) altSpellingSet.add(clean.replace(/c(?=[eiy])/i, 's'));
    if (/k/i.test(clean)) altSpellingSet.add(clean.replace(/k/i, 'c'));
    else if (/ph/i.test(clean)) altSpellingSet.add(clean.replace(/ph/i, 'f'));
    else if (/ae/i.test(clean)) altSpellingSet.add(clean.replace(/ae/i, 'e'));
    else if (!clean.includes('-')) {
      const mid = Math.floor(clean.length / 2);
      if (mid >= 2 && clean.length >= 6) {
        altSpellingSet.add(`${clean.slice(0, mid)}-${clean.slice(mid)}`);
      }
    }
    if (altSpellingSet.size === 0) {
      altSpellingSet.add(clean.toUpperCase());
    }
  } else if (baseVariations[3]) {
    altSpellingSet.add(baseVariations[3]);
  }

  const usernameSet = new Set<string>();
  if (asciiSlug) {
    usernameSet.add(`@${asciiSlug}`);
    usernameSet.add(`${asciiSlug}.official`);
    if (asciiSlug.length <= 12) usernameSet.add(`${asciiSlug}_hq`);
  } else {
    usernameSet.add(`@${clean.replace(/\s+/g, '')}`);
  }

  const logoSet = new Set<string>();
  if (parts.length >= 2) {
    const initials = parts.map((p) => Array.from(p)[0] ?? '').join('').toUpperCase();
    if (initials) logoSet.add(initials);
    logoSet.add(`${Array.from(parts[0])[0]?.toUpperCase() ?? ''} · ${parts[parts.length - 1]}`);
  } else {
    const letters = Array.from(clean);
    if (letters.length >= 2) {
      logoSet.add(`${letters[0]}${letters[1]}`.toUpperCase());
      logoSet.add(`[${letters[0].toUpperCase()}]`);
    } else if (letters.length === 1) {
      logoSet.add(letters[0].toUpperCase());
    }
  }

  return {
    short: Array.from(shortSet).filter(Boolean).slice(0, 3),
    extended: Array.from(extendedSet).filter(Boolean).slice(0, 3),
    alternativeSpelling: Array.from(altSpellingSet).filter(Boolean).slice(0, 3),
    username: Array.from(usernameSet).filter(Boolean).slice(0, 3),
    logoFriendly: Array.from(logoSet).filter(Boolean).slice(0, 3),
  };
}

function buildVisualExtensions(name: string, generatorId: GeneratorId): VisualExtensionItem[] {
  const clean = name.trim();
  const compact = clean
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, '')
    .toLowerCase();
  const handle = compact || clean.replace(/\s+/g, '').toLowerCase();
  const fam = GENERATORS_METADATA[generatorId]?.category ?? 'creative';
  const items: VisualExtensionItem[] = [
    { channel: 'social', example: `@${handle}` },
    { channel: 'profile', example: `${clean} · Official` },
  ];
  if (fam === 'business' || fam === 'innovation') {
    items.push({ channel: 'website', example: `${handle}.io / ${handle}.com` });
    items.push({ channel: 'brand', example: `${clean.toUpperCase()} — Studio` });
  } else if (fam === 'fantasy' || ['gamer', 'esports', 'anime', 'anime_hero', 'character'].includes(generatorId)) {
    items.push({ channel: 'gaming', example: `${clean} [NF]` });
    items.push({ channel: 'brand', example: `House of ${clean}` });
  } else {
    items.push({ channel: 'website', example: `${handle}.org` });
  }
  return items;
}

function buildVisualPresets(insight: NameInsightResult, interfaceLang: string): VisualDirectionPreset[] {
  const msg = getReportMessages(interfaceLang);
  const vd = insight.visualDirection;
  const primaryColors = vd.colors;

  const minimalColors: VisualBrandColor[] = [
    { hex: '#0F172A', role: 'primary', contrastInk: '#ffffff' },
    { hex: '#475569', role: 'secondary', contrastInk: '#ffffff' },
    { hex: '#F8FAFC', role: 'surface', contrastInk: '#0f172a' },
    { hex: primaryColors[3]?.hex || '#0284C7', role: 'accent', contrastInk: '#ffffff' },
  ];

  const monoColors: VisualBrandColor[] = [
    { hex: '#1E293B', role: 'primary', contrastInk: '#ffffff' },
    { hex: '#0284C7', role: 'secondary', contrastInk: '#ffffff' },
    { hex: '#0F172A', role: 'surface', contrastInk: '#ffffff' },
    { hex: '#38BDF8', role: 'accent', contrastInk: '#0f172a' },
  ];

  return [
    {
      id: 'archetype-primary',
      presetKey: 'archetype-primary',
      archetype: vd.archetype,
      typographyMood: vd.typographyMood,
      motif: vd.motif,
      colors: primaryColors,
      studioMapping: vd.studioMapping,
      intentionNote: msg.presets.primary,
    },
    {
      id: 'minimal-editorial',
      presetKey: 'minimal-editorial',
      archetype: 'luxury-atelier',
      typographyMood: 'serif',
      motif: 'crest',
      colors: minimalColors,
      studioMapping: {
        styleId: 'serif',
        effectId: '',
        fontId: 'georgia',
      },
      intentionNote: msg.presets.minimal,
    },
    {
      id: 'modern-mono',
      presetKey: 'modern-mono',
      archetype: 'modern-tech',
      typographyMood: 'monospace',
      motif: 'grid',
      colors: monoColors,
      studioMapping: {
        styleId: 'monospace',
        effectId: 'cyber-neon',
        fontId: 'mono',
      },
      intentionNote: msg.presets.mono,
    },
  ];
}

export interface BuildIntelligenceReportParams {
  name: string;
  generatorId: GeneratorId;
  generatorLabel: string;
  styleLabel: string;
  effectiveLanguage: GenLanguageCode;
  interfaceLanguage: string;
  metrics: NameInsightMetrics;
  orthographicUnits: string[];
  compatibility: CategoryLanguageCompatibility;
  qualityResult: NameQualityResult;
  insight: NameInsightResult | null;
  moraUnits: string[];
  hangulSyllables: Array<{ syllable: string; parts: HangulSyllableParts }>;
  item?: Partial<GeneratedName>;
  humanNaturalness?: number;
  humanCategoryFit?: number;
  hasBatchContext: boolean;
  isCustomInput?: boolean;
  attestedOrigin: string | null;
  attestedMeaning: string | null;
}

export function buildNameIntelligenceReport(params: BuildIntelligenceReportParams): NameIntelligenceReport {
  const {
    name,
    generatorId,
    generatorLabel,
    styleLabel,
    effectiveLanguage,
    interfaceLanguage,
    metrics,
    compatibility,
    qualityResult,
    insight,
    moraUnits,
    hangulSyllables,
    item,
    humanNaturalness,
    humanCategoryFit,
    hasBatchContext,
    isCustomInput,
    attestedOrigin,
    attestedMeaning,
  } = params;

  const msg = getReportMessages(interfaceLanguage);
  const normalized = name.normalize('NFC').trim();
  const chars = Array.from(normalized);
  const letterChars = chars.filter((c) => /\p{L}/u.test(c));
  const totalLetters = letterChars.length;

  const isAttested = item?.isAttested === true;
  const generationMethod: NameIntelligenceReport['identification']['generationMethod'] = isCustomInput
    ? 'custom-input'
    : isAttested
      ? 'attested-dataset'
      : 'algorithmic-engine';

  const originClassification: NameOriginClassification = isCustomInput
    ? 'unverified'
    : isAttested
      ? 'source-attested'
      : humanNaturalness && humanNaturalness > 0
        ? 'native-reviewed'
        : compatibility.strategy === 'native-language' || compatibility.strategy === 'culturally-faithful'
          ? 'language-inspired'
          : 'algorithmic';

  // Script breakdown
  const scriptCounts = new Map<string, number>();
  for (const ch of letterChars) {
    const s = detectCharScript(ch);
    scriptCounts.set(s, (scriptCounts.get(s) ?? 0) + 1);
  }
  const writingSystems: ScriptBreakdownEntry[] = Array.from(scriptCounts.entries()).map(([script, count]) => ({
    script,
    isoCode: ISO_SCRIPT_CODES[script as ScriptClassKey] ?? 'Zyyy',
    count,
    share: totalLetters > 0 ? Math.round((count / totalLetters) * 100) : 0,
  }));

  const hasRtl = writingSystems.some((s) => s.script === 'arabic' || s.script === 'hebrew');
  const hasLtr = writingSystems.some((s) => s.script !== 'arabic' && s.script !== 'hebrew');
  const writingDirection: 'ltr' | 'rtl' | 'mixed' = hasRtl && hasLtr ? 'mixed' : hasRtl ? 'rtl' : 'ltr';

  const primaryScriptKey = (writingSystems[0]?.script ?? 'other') as ScriptClassKey;
  const alphabetClass = msg.scriptClasses[primaryScriptKey] ?? msg.scriptClasses.other;

  const diacriticCount = (normalized.normalize('NFD').match(/\p{M}/gu) ?? []).length;
  const separatorCount = (normalized.match(/[\s\-_'’.]/gu) ?? []).length;

  let vowelCount: number | null = null;
  let consonantCount: number | null = null;
  if (totalLetters > 0 && metrics.writingSystems.every((s) => s === 'latin')) {
    const v = letterChars.filter((c) => /^[aeiouy]$/i.test(c.normalize('NFD').replace(/\p{M}/gu, ''))).length;
    vowelCount = v;
    consonantCount = totalLetters - v;
  }

  const arabicDetails = analyzeArabicSpecifics(normalized, effectiveLanguage, interfaceLanguage);
  const japaneseDetails = analyzeJapaneseSpecifics(
    normalized,
    generatorId,
    isAttested,
    effectiveLanguage,
    interfaceLanguage
  );

  // Syllabic / Mora / Hangul segmentation
  let syllabicUnits: string[] = [];
  if (moraUnits.length > 0) {
    syllabicUnits = moraUnits;
  } else if (hangulSyllables.length > 0) {
    syllabicUnits = hangulSyllables.map((h) => h.syllable);
  } else if (metrics.writingSystems.length === 1 && metrics.writingSystems[0] === 'latin' && normalized) {
    syllabicUnits = estimateLatinSyllables(normalized);
  }
  const syllableCountEstimated = syllabicUnits.length > 0 ? syllabicUnits.length : null;

  // Indicative pronunciation assessment (honest uncertainty!)
  let pronunciationDifficulty: PronunciationDifficultyLevel = 'unknown';
  let pronunciationScore: number | null = null;
  let pronunciationStatus: ReportVerificationStatus = 'insufficient-data';
  const phoneticCharacteristics: string[] = [];

  if (!normalized || totalLetters === 0) {
    pronunciationDifficulty = 'unknown';
    pronunciationScore = null;
    pronunciationStatus = 'insufficient-data';
  } else if (arabicDetails.isArabicScript && !arabicDetails.hasHarakat) {
    pronunciationDifficulty = 'unknown';
    pronunciationScore = null;
    pronunciationStatus = 'insufficient-data';
    phoneticCharacteristics.push(msg.pronunciation.arabicUnvocalized);
  } else if (japaneseDetails.kanjiCount > 0) {
    pronunciationDifficulty = 'unknown';
    pronunciationScore = null;
    pronunciationStatus = 'requires-human-review';
    phoneticCharacteristics.push(msg.pronunciation.kanji);
  } else if (metrics.writingSystems.every((s) => s === 'latin')) {
    const asciiLetters = normalized.normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z]/gi, '');
    const consonantClusterMatch = asciiLetters.match(/[^aeiouy]{3,}/gi) ?? [];
    const clusterPenalty = consonantClusterMatch.length * 14;
    const rawScore = Math.max(35, Math.min(96, 92 - clusterPenalty - (totalLetters > 18 ? 15 : 0)));
    pronunciationScore = rawScore;
    pronunciationStatus = 'estimated';
    pronunciationDifficulty = rawScore >= 78 ? 'easy' : rawScore >= 58 ? 'moderate' : 'challenging';
    if (consonantClusterMatch.length > 0) {
      phoneticCharacteristics.push(
        interpolateReportMsg(msg.pronunciation.latinCluster, { clusters: consonantClusterMatch.join(', ') })
      );
    } else if (metrics.latinVowelShare !== null) {
      phoneticCharacteristics.push(
        interpolateReportMsg(msg.pronunciation.latinVowel, {
          ratio: metrics.latinVowelShare,
          syllables: syllableCountEstimated ?? 1,
        })
      );
    }
  } else if (moraUnits.length > 0 || hangulSyllables.length > 0) {
    const unitCount = moraUnits.length || hangulSyllables.length;
    pronunciationScore = unitCount <= 6 ? 88 : 74;
    pronunciationStatus = 'estimated';
    pronunciationDifficulty = unitCount <= 6 ? 'easy' : 'moderate';
    phoneticCharacteristics.push(interpolateReportMsg(msg.pronunciation.regularMora, { count: unitCount }));
  } else {
    pronunciationDifficulty = 'unknown';
    pronunciationScore = null;
    pronunciationStatus = 'requires-human-review';
    phoneticCharacteristics.push(msg.pronunciation.uncalibrated);
  }

  // Local safety + trademark screen (transparent & non-claiming)
  const semanticScreen = screenNameSemantics(normalized, effectiveLanguage, []);
  const trademarkScreen = screenTrademarkSimilarity(normalized);

  const ambiguitiesAndRisks: string[] = [];
  if (metrics.hasMixedScripts) {
    ambiguitiesAndRisks.push(msg.risks.mixedScripts);
  }
  if (trademarkScreen.matched) {
    ambiguitiesAndRisks.push(
      interpolateReportMsg(msg.risks.trademarkMatch, { term: trademarkScreen.matchedTerm ?? '' })
    );
  }
  if (semanticScreen.status === 'blocked' || semanticScreen.status === 'needs-review') {
    ambiguitiesAndRisks.push(semanticScreen.explanation);
  }
  ambiguitiesAndRisks.push(...arabicDetails.notes);

  const morphologicalNotes: string[] = [];
  if (separatorCount > 0) {
    morphologicalNotes.push(interpolateReportMsg(msg.morphology.compound, { count: separatorCount }));
  }
  if (diacriticCount > 0 && !arabicDetails.isArabicScript) {
    morphologicalNotes.push(interpolateReportMsg(msg.morphology.diacritics, { count: diacriticCount }));
  }
  if (morphologicalNotes.length === 0) {
    morphologicalNotes.push(msg.morphology.singleCompact);
  }

  const transliterationNote = metrics.writingSystems.some((s) => s !== 'latin')
    ? msg.transliteration.nonLatin
    : effectiveLanguage !== 'en' && effectiveLanguage !== 'fr' && effectiveLanguage !== 'es' && effectiveLanguage !== 'de' && compatibility.strategy === 'phonetic-transliteration'
      ? msg.transliteration.latinTranslit
      : null;

  const readabilitySummary =
    qualityResult.dimensions.readability.score !== null && qualityResult.dimensions.readability.score >= 85
      ? interpolateReportMsg(msg.readability.compact, { count: totalLetters })
      : interpolateReportMsg(msg.readability.extended, { count: totalLetters });

  const conventionCompatibility = getUnifiedAnalysisLabels(interfaceLanguage).strategies[compatibility.strategy];

  // Build 10 Quality Criteria cleanly (never inventing unmeasured scores!)
  const scriptDim = qualityResult.dimensions.scriptIntegrity;
  const hygieneDim = qualityResult.dimensions.textHygiene;
  const readDim = qualityResult.dimensions.readability;
  const distDim = qualityResult.dimensions.distinctiveness;

  const memorabilityScore =
    totalLetters === 0
      ? null
      : Math.max(
          25,
          Math.min(
            94,
            100 -
              (totalLetters > 14 ? (totalLetters - 14) * 4 : totalLetters < 3 ? 25 : 0) -
              metrics.digitCount * 8 -
              metrics.symbolCount * 10 -
              metrics.repeatedCharacterCount * 6
          )
        );

  const brandPotentialScore =
    totalLetters === 0
      ? null
      : Math.max(
          20,
          Math.min(
            90,
            (totalLetters >= 4 && totalLetters <= 12 ? 86 : totalLetters <= 18 ? 72 : 52) -
              (trademarkScreen.matched ? 45 : 0) -
              (metrics.symbolCount > 0 ? 18 : 0) -
              (metrics.hasMixedScripts ? 18 : 0)
          )
        );

  const culturalScore: number | null = trademarkScreen.matched
    ? 35
    : metrics.hasMixedScripts
      ? 65
      : null;

  const naturalnessScore =
    humanNaturalness && humanNaturalness > 0
      ? Math.min(100, Math.max(20, humanNaturalness * 20))
      : isAttested
        ? 90
        : null;

  const categoryFitScore =
    humanCategoryFit && humanCategoryFit > 0
      ? Math.min(100, Math.max(20, humanCategoryFit * 20))
      : null;

  const criteria: QualityCriterionAssessment[] = [
    {
      key: 'scriptIntegrity',
      score: scriptDim.score,
      maxScore: 100,
      method: 'automatic-rule',
      verificationStatus:
        scriptDim.score === null
          ? 'insufficient-data'
          : scriptDim.score === 100
            ? 'automatically-verified'
            : 'automatically-evaluated',
      measurable: scriptDim.score !== null,
      explanation: scriptDim.score === 100 ? msg.criteria.scriptExact : msg.criteria.scriptDeviation,
      warnings: scriptDim.score !== null && scriptDim.score < 100 ? [conventionCompatibility] : [],
    },
    {
      key: 'textHygiene',
      score: hygieneDim.score,
      maxScore: 100,
      method: 'automatic-rule',
      verificationStatus: hygieneDim.score === 100 ? 'automatically-verified' : 'automatically-evaluated',
      measurable: true,
      explanation: hygieneDim.score === 100 ? msg.criteria.hygieneOk : msg.criteria.hygieneIssue,
      warnings: [],
    },
    {
      key: 'pronunciation',
      score: pronunciationScore,
      maxScore: 100,
      method: pronunciationScore !== null ? 'structural-estimate' : 'unmeasured',
      verificationStatus: pronunciationStatus,
      measurable: pronunciationScore !== null,
      explanation: pronunciationScore !== null ? msg.criteria.pronunciationEst : msg.criteria.pronunciationNone,
      warnings: phoneticCharacteristics,
    },
    {
      key: 'readability',
      score: readDim.score,
      maxScore: 100,
      method: 'automatic-rule',
      verificationStatus: 'automatically-evaluated',
      measurable: true,
      explanation: readabilitySummary,
      warnings: totalLetters > 24 ? [msg.readability.longWarning] : [],
    },
    {
      key: 'memorability',
      score: memorabilityScore,
      maxScore: 100,
      method: memorabilityScore !== null ? 'structural-estimate' : 'unmeasured',
      verificationStatus: memorabilityScore !== null ? 'estimated' : 'insufficient-data',
      measurable: memorabilityScore !== null,
      explanation: msg.criteria.memorability,
      warnings: [],
    },
    {
      key: 'distinctiveness',
      score: distDim.score,
      maxScore: 100,
      method: hasBatchContext && distDim.score !== null ? 'batch-comparison' : 'unmeasured',
      verificationStatus:
        distDim.score !== null ? 'automatically-evaluated' : 'insufficient-data',
      measurable: distDim.score !== null,
      explanation: distDim.score !== null ? msg.criteria.distMeasured : msg.criteria.distUnmeasured,
      warnings: [],
    },
    {
      key: 'categoryFit',
      score: categoryFitScore,
      maxScore: 100,
      method: categoryFitScore !== null ? 'human-rating' : 'unmeasured',
      verificationStatus:
        categoryFitScore !== null ? 'automatically-evaluated' : 'requires-human-review',
      measurable: categoryFitScore !== null,
      explanation:
        categoryFitScore !== null
          ? msg.criteria.categoryManual
          : interpolateReportMsg(msg.criteria.categoryPending, { category: generatorLabel }),
      warnings: [],
    },
    {
      key: 'naturalness',
      score: naturalnessScore,
      maxScore: 100,
      method: humanNaturalness && humanNaturalness > 0 ? 'human-rating' : isAttested ? 'automatic-rule' : 'unmeasured',
      verificationStatus:
        humanNaturalness && humanNaturalness > 0
          ? 'automatically-evaluated'
          : isAttested
            ? 'automatically-verified'
            : 'native-review-pending',
      measurable: naturalnessScore !== null,
      explanation:
        humanNaturalness && humanNaturalness > 0
          ? interpolateReportMsg(msg.criteria.naturalManual, { rating: humanNaturalness })
          : isAttested
            ? msg.criteria.naturalAttested
            : msg.criteria.naturalPending,
      warnings: [],
    },
    {
      key: 'culturalSuitability',
      score: culturalScore,
      maxScore: 100,
      method: trademarkScreen.matched || metrics.hasMixedScripts ? 'safety-screen' : 'unmeasured',
      verificationStatus:
        trademarkScreen.matched || metrics.hasMixedScripts ? 'requires-human-review' : 'native-review-pending',
      measurable: culturalScore !== null,
      explanation: trademarkScreen.matched
        ? interpolateReportMsg(msg.criteria.culturalMatch, { term: trademarkScreen.matchedTerm ?? '' })
        : msg.criteria.culturalClear,
      warnings: ambiguitiesAndRisks,
    },
    {
      key: 'brandPotential',
      score: brandPotentialScore,
      maxScore: 100,
      method: brandPotentialScore !== null ? 'structural-estimate' : 'unmeasured',
      verificationStatus: brandPotentialScore !== null ? 'estimated' : 'not-verified',
      measurable: brandPotentialScore !== null,
      explanation: msg.criteria.brandPotential,
      warnings: trademarkScreen.matched ? [trademarkScreen.disclaimer] : [],
    },
  ];

  const measuredCount = criteria.filter((c) => c.score !== null && c.verificationStatus !== 'estimated').length;
  const estimatedCount = criteria.filter((c) => c.verificationStatus === 'estimated').length;
  const pendingReviewCount = criteria.filter((c) => c.score === null || c.verificationStatus === 'requires-human-review' || c.verificationStatus === 'native-review-pending').length;

  const overallVerificationStatus: ReportVerificationStatus = isAttested
    ? 'automatically-verified'
    : pendingReviewCount > 0
      ? 'requires-human-review'
      : 'automatically-evaluated';

  const labelTargetLanguage = formatTargetLanguageName(effectiveLanguage, interfaceLanguage);

  // Creative & Semantic enrichment
  const vd = insight?.visualDirection;
  const personalityTraits: BrandPersonalityTrait[] = vd?.personality ?? ['structured', 'professional'];
  const soundIdentityNote =
    pronunciationDifficulty === 'easy'
      ? interpolateReportMsg(msg.soundIdentity.easy, { category: generatorLabel })
      : msg.soundIdentity.distinct;

  const categoryWeaknesses: string[] = [];
  if (totalLetters > 18) {
    categoryWeaknesses.push(msg.weaknesses.longFormat);
  }
  if (metrics.hasMixedScripts) {
    categoryWeaknesses.push(msg.weaknesses.mixedScripts);
  }
  if (trademarkScreen.matched) {
    categoryWeaknesses.push(
      interpolateReportMsg(msg.weaknesses.trademarkMatch, { term: trademarkScreen.matchedTerm ?? '' })
    );
  }

  const categoryPositives: string[] = [
    interpolateReportMsg(msg.positives.styleAligned, { style: styleLabel, category: generatorLabel }),
  ];
  if (qualityResult.dimensions.textHygiene.score === 100) {
    categoryPositives.push(msg.positives.cleanUnicode);
  }
  if (isAttested && attestedOrigin) {
    categoryPositives.push(attestedOrigin);
  }

  const colorIntentions: Record<VisualBrandColorRole, string> = {
    primary: msg.colorIntentions.primary,
    secondary: msg.colorIntentions.secondary,
    surface: msg.colorIntentions.surface,
    accent: msg.colorIntentions.accent,
  };

  const baseVariations = insight ? insight.variations.map((v) => v.name) : [];
  const categorizedVariations = buildCategorizedVariations(normalized, baseVariations, metrics);
  const presets = insight ? buildVisualPresets(insight, interfaceLanguage) : [];
  const extensions = insight ? buildVisualExtensions(normalized, generatorId) : [];
  const recommendedTypography = getRecommendedFontsForScripts(
    writingSystems.map((w) => w.script),
    interfaceLanguage
  );

  // Decision Support Recommendations (Section 06)
  const strengths: string[] = [...categoryPositives];
  if (pronunciationDifficulty === 'easy') {
    strengths.push(msg.positives.easyPronunciation);
  }
  if (distDim.score === 100) {
    strengths.push(msg.positives.uniqueInBatch);
  }

  const weaknesses: string[] = [...categoryWeaknesses];
  if (arabicDetails.isArabicScript && !arabicDetails.hasHarakat) {
    weaknesses.push(msg.weaknesses.arabicNoHarakat);
  }
  if (japaneseDetails.kanjiCount > 0) {
    weaknesses.push(msg.weaknesses.kanjiReading);
  }

  const improvementSuggestions: string[] = [];
  if (totalLetters > 16 && categorizedVariations.short[0]) {
    improvementSuggestions.push(
      interpolateReportMsg(msg.improvements.tryShort, { variant: categorizedVariations.short[0] })
    );
  }
  if (metrics.hasMixedScripts) {
    improvementSuggestions.push(msg.improvements.unifyScript);
  }
  if (arabicDetails.isArabicScript && !arabicDetails.hasHarakat) {
    improvementSuggestions.push(msg.improvements.addArabicGuide);
  }
  if (improvementSuggestions.length === 0) {
    improvementSuggestions.push(msg.improvements.testAloud);
  }

  const recommendedVariations = [
    categorizedVariations.short[0] && {
      variant: categorizedVariations.short[0],
      rationale: msg.variationRationales.short,
    },
    categorizedVariations.username[0] && {
      variant: categorizedVariations.username[0],
      rationale: msg.variationRationales.username,
    },
    categorizedVariations.alternativeSpelling[0] && {
      variant: categorizedVariations.alternativeSpelling[0],
      rationale: msg.variationRationales.altSpelling,
    },
  ].filter(Boolean) as Array<{ variant: string; rationale: string }>;

  const usageRecommendations = getRelevantThematicUniverses(generatorId, interfaceLanguage);

  const checklist: IntelligenceChecklistItem[] = [
    {
      id: 'script',
      labelKey: 'scriptConsistency',
      completed: scriptDim.score !== null,
      scope: 'automatic-local',
    },
    {
      id: 'hygiene',
      labelKey: 'textCleanliness',
      completed: hygieneDim.score !== null,
      scope: 'automatic-local',
    },
    {
      id: 'readability',
      labelKey: 'readabilityStructure',
      completed: readDim.score !== null,
      scope: 'automatic-local',
    },
    {
      id: 'batch',
      labelKey: 'batchComparison',
      completed: distDim.score !== null,
      scope: 'automatic-local',
    },
    {
      id: 'safety',
      labelKey: 'preliminarySafety',
      completed: true,
      scope: 'automatic-local',
    },
    {
      id: 'native',
      labelKey: 'nativeSpeakerReview',
      completed: Boolean(humanNaturalness && humanNaturalness > 0),
      scope: 'human-native',
    },
    {
      id: 'trademark',
      labelKey: 'trademarkRegistry',
      completed: false,
      scope: 'external-registry',
    },
    {
      id: 'domain',
      labelKey: 'domainAvailability',
      completed: false,
      scope: 'external-registry',
    },
  ];

  return {
    identification: {
      name: normalized,
      categoryLabel: generatorLabel,
      generatorId,
      styleLabel,
      targetLanguage: labelTargetLanguage,
      targetLanguageCode: effectiveLanguage,
      generationMethod,
      originClassification,
      overallVerificationStatus,
    },
    linguistic: {
      targetLanguageCode: effectiveLanguage,
      writingSystems,
      writingDirection,
      alphabetClass,
      graphemeCount: metrics.characterCount,
      latinLetterCount: writingSystems.find((w) => w.script === 'latin')?.count ?? 0,
      vowelCount,
      consonantCount,
      diacriticCount,
      separatorCount,
      syllabicUnits,
      syllableCountEstimated,
      pronunciationDifficulty,
      pronunciationStatus,
      readabilitySummary,
      conventionCompatibility,
      phoneticCharacteristics,
      morphologicalNotes,
      transliterationNote,
      ambiguitiesAndRisks,
      arabicDetails,
      japaneseDetails,
    },
    quality: {
      criteria,
      measuredCount,
      estimatedCount,
      pendingReviewCount,
      overallCompositeNote: interpolateReportMsg(msg.overallCompositeNote, {
        measured: measuredCount,
        estimated: estimatedCount,
        pending: pendingReviewCount,
      }),
    },
    creativeSemantic: {
      mode: isAttested && (attestedOrigin || attestedMeaning) ? 'attested' : insight?.creativeReading ? 'creative-only' : 'unavailable',
      attestedOrigin,
      attestedMeaning,
      creativeReading: insight?.creativeReading ?? null,
      soundIdentityNote,
      personalityTraits,
      thematicUniverses: getRelevantThematicUniverses(generatorId, interfaceLanguage),
      targetAudience: getRelevantAudiences(generatorId, interfaceLanguage),
      categoryFitVerdict: categoryWeaknesses.length > 0 ? 'review-needed' : 'aligned',
      categoryPositives,
      categoryWeaknesses,
      slogan: insight?.slogan ?? null,
    },
    visualIdentity: {
      enabled: Boolean(insight),
      presets,
      recommendedTypography,
      colorIntentions,
      categorizedVariations,
      extensions,
    },
    recommendations: {
      strengths: Array.from(new Set(strengths)),
      weaknesses: Array.from(new Set(weaknesses)),
      improvementSuggestions,
      recommendedVariations,
      potentialConfusions: ambiguitiesAndRisks,
      usageRecommendations,
      checklist,
    },
  };
}

export function formatReportAsText(report: NameIntelligenceReport, language: string): string {
  const labels = getNameIntelligenceLabels(language);
  const msg = getReportMessages(language);
  const lines: string[] = [
    `========================================`,
    `${labels.reportTitle}: ${report.identification.name}`,
    `========================================`,
    `${labels.sectionTitles.s01}`,
    `- ${labels.labels.analyzedName}: ${report.identification.name}`,
    `- ${msg.exportText.categoryStyle}: ${report.identification.categoryLabel} · ${report.identification.styleLabel}`,
    `- ${msg.exportText.targetLanguage}: ${report.identification.targetLanguage} (${report.identification.targetLanguageCode})`,
    `- ${labels.labels.originClassification}: ${labels.originClassifications[report.identification.originClassification]}`,
    `- ${labels.labels.overallStatus}: ${labels.verificationStatuses[report.identification.overallVerificationStatus]}`,
    ``,
    `${labels.sectionTitles.s02}`,
    `- ${labels.labels.alphabetClass}: ${report.linguistic.alphabetClass}`,
    `- ${labels.labels.writingDirection}: ${report.linguistic.writingDirection.toUpperCase()}`,
    `- ${labels.labels.pronunciationDifficulty}: ${labels.pronunciationLevels[report.linguistic.pronunciationDifficulty]} (${labels.verificationStatuses[report.linguistic.pronunciationStatus]})`,
    `- ${msg.exportText.scripts}: ${report.linguistic.writingSystems.map((s) => `${s.script} [${s.isoCode}] ${s.share}%`).join(', ') || '—'}`,
    ...report.linguistic.ambiguitiesAndRisks.map((r) => `- ${msg.exportText.note}: ${r}`),
    ``,
    `${labels.sectionTitles.s03}`,
    ...report.quality.criteria.map(
      (c) =>
        `- ${labels.criteriaLabels[c.key]}: ${c.score !== null ? `${c.score}/100` : '—'} [${labels.verificationStatuses[c.verificationStatus]}] — ${c.explanation}`
    ),
    ``,
    `${labels.sectionTitles.s04}`,
    ...(report.creativeSemantic.attestedOrigin ? [`- ${msg.exportText.origin}: ${report.creativeSemantic.attestedOrigin}`] : []),
    ...(report.creativeSemantic.attestedMeaning ? [`- ${msg.exportText.meaning}: ${report.creativeSemantic.attestedMeaning}`] : []),
    ...(report.creativeSemantic.creativeReading ? [`- ${msg.exportText.reading}: ${report.creativeSemantic.creativeReading}`] : []),
    ...(report.creativeSemantic.slogan ? [`- ${msg.exportText.slogan}: ${report.creativeSemantic.slogan}`] : []),
    ``,
    `${labels.sectionTitles.s06}`,
    ...report.recommendations.strengths.map((s) => `+ ${s}`),
    ...report.recommendations.weaknesses.map((w) => `! ${w}`),
    ...report.recommendations.improvementSuggestions.map((i) => `-> ${i}`),
    ``,
    `${labels.labels.verificationChecklist}:`,
    ...report.recommendations.checklist.map(
      (item) =>
        `[${item.completed ? 'x' : ' '}] ${labels.labels.checklistItems[item.labelKey]}`
    ),
  ];
  return lines.join('\n');
}

export function formatReportAsJson(report: NameIntelligenceReport): string {
  return JSON.stringify(
    {
      schema: 'nameforge-intelligence-report/v1',
      generatedAt: new Date().toISOString(),
      disclaimer:
        'Automated local evaluation only. Does not replace native linguistic review, trademark search, or domain availability checks.',
      report,
    },
    null,
    2
  );
}

export interface CompareCandidateInput {
  name: string;
  generatorId: GeneratorId;
  style: string;
  rating?: number;
  note?: string;
  saved?: boolean;
  source?: ComparisonCandidateSource;
  collectionId?: string;
  collectionName?: string;
  generationLanguage?: GenLanguageCode;
  item?: Partial<GeneratedName>;
}

export function compareNamesIntelligently(
  candidates: CompareCandidateInput[],
  analyzeEntry: (candidate: CompareCandidateInput, allNames: string[]) => NameIntelligenceReport,
  interfaceLanguage: string
): NameComparisonReport {
  const allNames = candidates.map((c) => c.name);
  const msg = getReportMessages(interfaceLanguage);
  const enh = getEnhancementsLabels(interfaceLanguage);

  const entries: NameComparisonEntry[] = candidates.map((c) => {
    const report = analyzeEntry(c, allNames);
    const measurableStrict = report.quality.criteria.filter(
      (q) => q.score !== null && q.verificationStatus !== 'estimated'
    );
    const estimatedList = report.quality.criteria.filter(
      (q) => q.score !== null && q.verificationStatus === 'estimated'
    );

    const measuredAverage =
      measurableStrict.length > 0
        ? Math.round(measurableStrict.reduce((sum, x) => sum + (x.score ?? 0), 0) / measurableStrict.length)
        : null;
    const estimatedAverage =
      estimatedList.length > 0
        ? Math.round(estimatedList.reduce((sum, x) => sum + (x.score ?? 0), 0) / estimatedList.length)
        : null;

    const inferredSource: ComparisonCandidateSource =
      c.source || (c.collectionId ? 'collection' : c.saved ? 'saved' : 'generated');

    return {
      name: c.name,
      generatorId: c.generatorId,
      style: c.style,
      rating: c.rating ?? 0,
      note: c.note ?? '',
      saved: Boolean(c.saved),
      source: inferredSource,
      collectionId: c.collectionId,
      collectionName: c.collectionName,
      targetLanguageLabel: report.identification.targetLanguage,
      report,
      measuredAverage,
      estimatedAverage,
      letterCount: report.linguistic.graphemeCount,
    };
  });

  if (entries.length === 0) {
    return {
      entries: [],
      bestReadabilityNames: [],
      mostCompactNames: [],
      highestRatedNames: [],
      summaryObservations: [],
      verificationCaveat: getNameIntelligenceLabels(interfaceLanguage).comparison.noFakeWinnerNote,
      crossContextWarning: null,
    };
  }

  const readScores = entries.map(
    (e) => e.report.quality.criteria.find((q) => q.key === 'readability')?.score ?? null
  );
  const validReadScores = readScores.filter((s): s is number => s !== null);
  const maxRead = validReadScores.length > 0 ? Math.max(...validReadScores) : null;
  const bestReadabilityNames =
    maxRead !== null
      ? entries.filter((_, idx) => readScores[idx] === maxRead).map((e) => e.name)
      : [];

  const minLen = Math.min(...entries.map((e) => Math.max(1, e.letterCount)));
  const mostCompactNames = entries
    .filter((e) => Math.max(1, e.letterCount) === minLen)
    .map((e) => e.name);

  const maxRating = Math.max(...entries.map((e) => e.rating));
  const highestRatedNames = maxRating > 0 ? entries.filter((e) => e.rating === maxRating).map((e) => e.name) : [];

  const distinctCategories = Array.from(
    new Set(entries.map((e) => getLocalizedGeneratorShortTitle(e.generatorId, interfaceLanguage as any, e.generatorId)))
  );
  const distinctLanguages = Array.from(
    new Set(entries.map((e) => e.targetLanguageLabel || e.report.identification.targetLanguage))
  );
  const distinctScripts = Array.from(
    new Set(entries.map((e) => e.report.linguistic.writingSystems[0]?.isoCode || 'Zyyy'))
  );

  let crossContextWarning: string | null = null;
  if (distinctCategories.length > 1 || distinctLanguages.length > 1 || distinctScripts.length > 1) {
    const detailParts: string[] = [];
    if (distinctCategories.length > 1) {
      detailParts.push(`${enh.compare.categoryMetaLabel}: ${distinctCategories.join(' / ')}`);
    }
    if (distinctLanguages.length > 1) {
      detailParts.push(`${enh.compare.languageMetaLabel}: ${distinctLanguages.join(' / ')}`);
    } else if (distinctScripts.length > 1) {
      detailParts.push(`Scripts: ${distinctScripts.join(' / ')}`);
    }
    crossContextWarning = enh.compare.crossContextNotice.replace('{details}', detailParts.join(' · '));
  }

  const summaryObservations: string[] = [];
  summaryObservations.push(
    interpolateReportMsg(msg.comparisonObs.lengthSpan, {
      min: minLen,
      max: Math.max(...entries.map((e) => e.letterCount)),
    })
  );
  if (entries.some((e) => e.report.quality.criteria.some((c) => c.warnings.length > 0))) {
    summaryObservations.push(msg.comparisonObs.hasWarnings);
  }

  return {
    entries,
    bestReadabilityNames,
    mostCompactNames,
    highestRatedNames,
    summaryObservations,
    verificationCaveat: getNameIntelligenceLabels(interfaceLanguage).comparison.noFakeWinnerNote,
    crossContextWarning,
  };
}

export function formatComparisonAsText(report: NameComparisonReport, interfaceLanguage: string): string {
  const intel = getNameIntelligenceLabels(interfaceLanguage);
  const enh = getEnhancementsLabels(interfaceLanguage);
  const lines: string[] = [
    `========================================`,
    `NameForge — ${intel.comparison.tableCriterion} (${report.entries.length})`,
    `========================================`,
    ``,
  ];

  for (const entry of report.entries) {
    const sourceLabel =
      entry.source === 'collection'
        ? `${enh.compare.sourceCollection}${entry.collectionName ? ` (${entry.collectionName})` : ''}`
        : entry.source === 'saved'
          ? enh.compare.sourceSaved
          : enh.compare.sourceGenerated;
    const catLabel = getLocalizedGeneratorShortTitle(entry.generatorId, interfaceLanguage as any, entry.generatorId);
    lines.push(
      `• ${entry.name}`,
      `  ${sourceLabel} | ${enh.compare.categoryMetaLabel}: ${catLabel} | ${enh.compare.languageMetaLabel}: ${entry.targetLanguageLabel || entry.report.identification.targetLanguage}`,
      `  ${intel.comparison.lengthMetric}: ${entry.letterCount} | ${intel.comparison.measuredAvgMetric}: ${entry.measuredAverage !== null ? `${entry.measuredAverage}/100` : enh.compare.notEvaluated}`,
      ...entry.report.quality.criteria.map(
        (c) =>
          `  - ${intel.criteriaLabels[c.key]}: ${c.score !== null ? `${c.score}/100` : enh.compare.notEvaluated} [${intel.verificationStatuses[c.verificationStatus]}]`
      ),
      ``
    );
  }

  if (report.crossContextWarning) {
    lines.push(`${enh.compare.crossContextTitle}:`, report.crossContextWarning, ``);
  }

  lines.push(
    `${intel.comparison.summaryTitle}:`,
    ...report.summaryObservations.map((obs) => `- ${obs}`),
    `! ${report.verificationCaveat}`
  );

  return lines.join('\n');
}

export function formatComparisonAsJson(report: NameComparisonReport): string {
  return JSON.stringify(
    {
      schema: 'nameforge-comparison-report/v1',
      generatedAt: new Date().toISOString(),
      crossContextWarning: report.crossContextWarning,
      verificationCaveat: report.verificationCaveat,
      entries: report.entries.map((e) => ({
        name: e.name,
        source: e.source,
        collectionId: e.collectionId,
        collectionName: e.collectionName,
        generatorId: e.generatorId,
        style: e.style,
        targetLanguage: e.targetLanguageLabel || e.report.identification.targetLanguage,
        targetLanguageCode: e.report.identification.targetLanguageCode,
        rating: e.rating,
        note: e.note,
        letterCount: e.letterCount,
        measuredAverage: e.measuredAverage,
        estimatedAverage: e.estimatedAverage,
        overallVerificationStatus: e.report.identification.overallVerificationStatus,
        criteria: e.report.quality.criteria.map((c) => ({
          key: c.key,
          score: c.score,
          verificationStatus: c.verificationStatus,
          measurable: c.measurable,
        })),
      })),
    },
    null,
    2
  );
}
