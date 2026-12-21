import { GenLanguageCode, LanguageCode } from '../types';

export type LocaleTranslationStatus =
  | 'missing'
  | 'fallback'
  | 'translated'
  | 'awaiting_review'
  | 'verified';

export type LocaleScriptFamily =
  | 'Latin'
  | 'Arabic'
  | 'Cyrillic'
  | 'Devanagari'
  | 'CJK'
  | 'Hangul';

export type LocaleDataKey =
  | 'en' | 'fr' | 'es' | 'de' | 'pt' | 'ja' | 'zh' | 'ko'
  | 'ar' | 'ru' | 'it' | 'hi' | 'tr' | 'pl' | 'nl' | 'id';

export interface CanonicalLocaleEntry {
  code: LanguageCode;
  /** Internal dictionary / phonetic key (differs only for zh-CN -> zh). */
  dataKey: LocaleDataKey;
  label: string;
  native: string;
  dir: 'ltr' | 'rtl';
  flag: string;
  region: string;
  scriptFamily: LocaleScriptFamily;
  fallbackLocale: LanguageCode;
  translationStatus: LocaleTranslationStatus;
  /** True when layout & UI controls are RTL-safe. */
  rtlReady: boolean;
  /** True when a dedicated phonetic/corpus generator rule exists for this language code. */
  genLanguageReady: boolean;
  /** True only when verified by a competent native human reviewer. */
  nativeHumanValidated: false;
}

/** Exact 16 official priority locales supported by NameForge. */
export const OFFICIAL_LANGUAGE_CODES: readonly LanguageCode[] = [
  'en',
  'fr',
  'es',
  'de',
  'pt',
  'ja',
  'zh-CN',
  'ko',
  'ar',
  'ru',
  'it',
  'hi',
  'tr',
  'pl',
  'nl',
  'id',
] as const;

/** Exact 16 natural-language keys used by internal dictionaries and phonetic profiles. */
export const OFFICIAL_DATA_KEYS: readonly LocaleDataKey[] = [
  'en',
  'fr',
  'es',
  'de',
  'pt',
  'ja',
  'zh',
  'ko',
  'ar',
  'ru',
  'it',
  'hi',
  'tr',
  'pl',
  'nl',
  'id',
] as const;

export const RTL_LOCALES = new Set<string>(['ar']);

/**
 * Legacy and regional aliases mapped explicitly to the 16 canonical codes.
 * Chinese Simplified variants map to canonical BCP-47 `zh-CN`.
 */
export const LOCALE_ALIASES: Record<string, LanguageCode> = {
  zh: 'zh-CN',
  'zh-cn': 'zh-CN',
  'zh-hans': 'zh-CN',
  'zh-sg': 'zh-CN',
};

/** Backwards-compatible alias map exported for internal i18n helpers. */
export const LANGUAGE_ALIASES: Record<string, string> = {
  'zh-cn': 'zh',
  'zh-hans': 'zh',
  'zh-sg': 'zh',
};

/**
 * The 66 deprecated locale codes retained only for documentation,
 * migration validation, and explicit 404/410 SEO handling.
 */
export const REMOVED_LOCALE_CODES: readonly string[] = [
  // 9 removed former base/extra languages
  'sv', 'vi', 'th', 'el', 'he', 'cs', 'ro', 'da', 'fi',
  // 3 removed added languages
  'uk', 'bn', 'nb',
  // 54 removed wave languages
  'fa', 'ur', 'ps', 'ms', 'hu', 'bg',
  'sk', 'hr', 'sr', 'sl', 'ca', 'lt',
  'et', 'lv', 'is', 'sq', 'mk', 'bs',
  'be', 'eu', 'gl', 'ga', 'cy', 'mt',
  'az', 'hy', 'ka', 'ku', 'kk', 'uz',
  'ky', 'tk', 'mn', 'fil', 'km', 'lo', 'my',
  'pa', 'mr', 'ta', 'te', 'kn', 'ml',
  'or', 'ne', 'si', 'sw', 'am', 'ti',
  'yo', 'ig', 'so', 'af', 'zu',
] as const;

const VERIFIED_UI_LOCALES = new Set<LanguageCode>(['en', 'fr']);
const OFFICIAL_CODE_SET = new Set<string>(OFFICIAL_LANGUAGE_CODES);
const OFFICIAL_DATA_KEY_SET = new Set<string>(OFFICIAL_DATA_KEYS);

interface RawLocaleSeed {
  code: LanguageCode;
  dataKey: LocaleDataKey;
  label: string;
  native: string;
  dir: 'ltr' | 'rtl';
  flag: string;
  region: string;
  scriptFamily: LocaleScriptFamily;
}

const RAW_LOCALE_CATALOG: readonly RawLocaleSeed[] = [
  // Reference international & European priority markets
  { code: 'en', dataKey: 'en', label: 'English', native: 'English', dir: 'ltr', flag: 'GB', region: 'Europe', scriptFamily: 'Latin' },
  { code: 'fr', dataKey: 'fr', label: 'Français', native: 'Français', dir: 'ltr', flag: 'FR', region: 'Europe', scriptFamily: 'Latin' },
  { code: 'es', dataKey: 'es', label: 'Español', native: 'Español', dir: 'ltr', flag: 'ES', region: 'Europe', scriptFamily: 'Latin' },
  { code: 'de', dataKey: 'de', label: 'Deutsch', native: 'Deutsch', dir: 'ltr', flag: 'DE', region: 'Europe', scriptFamily: 'Latin' },
  { code: 'pt', dataKey: 'pt', label: 'Português', native: 'Português', dir: 'ltr', flag: 'PT', region: 'Europe', scriptFamily: 'Latin' },
  { code: 'it', dataKey: 'it', label: 'Italiano', native: 'Italiano', dir: 'ltr', flag: 'IT', region: 'Europe', scriptFamily: 'Latin' },
  { code: 'nl', dataKey: 'nl', label: 'Nederlands', native: 'Nederlands', dir: 'ltr', flag: 'NL', region: 'Europe', scriptFamily: 'Latin' },
  { code: 'pl', dataKey: 'pl', label: 'Polski', native: 'Polski', dir: 'ltr', flag: 'PL', region: 'Europe', scriptFamily: 'Latin' },
  { code: 'ru', dataKey: 'ru', label: 'Русский', native: 'Русский', dir: 'ltr', flag: 'RU', region: 'Europe', scriptFamily: 'Cyrillic' },
  // Asia-Pacific priority markets
  { code: 'ja', dataKey: 'ja', label: '日本語', native: '日本語', dir: 'ltr', flag: 'JP', region: 'Asie', scriptFamily: 'CJK' },
  { code: 'zh-CN', dataKey: 'zh', label: '简体中文', native: '简体中文', dir: 'ltr', flag: 'CN', region: 'Asie', scriptFamily: 'CJK' },
  { code: 'ko', dataKey: 'ko', label: '한국어', native: '한국어', dir: 'ltr', flag: 'KR', region: 'Asie', scriptFamily: 'Hangul' },
  { code: 'id', dataKey: 'id', label: 'Bahasa Indonesia', native: 'Bahasa Indonesia', dir: 'ltr', flag: 'ID', region: 'Asie', scriptFamily: 'Latin' },
  // South Asia
  { code: 'hi', dataKey: 'hi', label: 'हिन्दी', native: 'हिन्दी', dir: 'ltr', flag: 'IN', region: 'Inde & Asie du Sud', scriptFamily: 'Devanagari' },
  // Middle East & Anatolia (including RTL Arabic)
  { code: 'ar', dataKey: 'ar', label: 'العربية', native: 'العربية', dir: 'rtl', flag: 'SA', region: 'Moyen-Orient', scriptFamily: 'Arabic' },
  { code: 'tr', dataKey: 'tr', label: 'Türkçe', native: 'Türkçe', dir: 'ltr', flag: 'TR', region: 'Moyen-Orient', scriptFamily: 'Latin' },
];

export const LOCALE_REGISTRY: readonly CanonicalLocaleEntry[] = RAW_LOCALE_CATALOG.map((item) => {
  const status: LocaleTranslationStatus = VERIFIED_UI_LOCALES.has(item.code)
    ? 'verified'
    : 'awaiting_review';
  return {
    ...item,
    fallbackLocale: item.code,
    translationStatus: status,
    rtlReady: item.dir === 'rtl',
    genLanguageReady: true,
    nativeHumanValidated: false,
  };
});

const LOCALE_MAP = new Map<string, CanonicalLocaleEntry>(
  LOCALE_REGISTRY.map((entry) => [entry.code, entry])
);

const DATA_KEY_MAP = new Map<string, CanonicalLocaleEntry>(
  LOCALE_REGISTRY.map((entry) => [entry.dataKey, entry])
);

/**
 * Resolves any BCP-47 tag or legacy alias to one of the 16 canonical active codes.
 * Falls back explicitly to `'en'` when unsupported or removed.
 */
export function resolveCanonicalLocale(code: string | undefined | null): LanguageCode {
  const raw = String(code || '').trim().replace(/_/g, '-');
  if (!raw) return 'en';
  const lower = raw.toLowerCase();
  if (LOCALE_ALIASES[lower]) return LOCALE_ALIASES[lower];
  if (lower === 'zh-cn') return 'zh-CN';
  const primary = lower.split('-')[0];
  if (LOCALE_ALIASES[primary]) return LOCALE_ALIASES[primary];
  if (OFFICIAL_CODE_SET.has(primary)) return primary as LanguageCode;
  return 'en';
}

/**
 * Resolves a locale tag or canonical code to the internal dictionary / phonetic key
 * (`'zh-CN'` -> `'zh'`; all other 15 codes match verbatim; unsupported -> `'en'`).
 */
export function canonicalLanguage(language: string | undefined | null): LocaleDataKey {
  const canonical = resolveCanonicalLocale(language);
  const entry = LOCALE_MAP.get(canonical);
  return entry ? entry.dataKey : 'en';
}

export function getLocaleEntry(code: string | undefined | null): CanonicalLocaleEntry {
  const resolved = resolveCanonicalLocale(code);
  return LOCALE_MAP.get(resolved) || DATA_KEY_MAP.get(String(code || '').toLowerCase()) || LOCALE_MAP.get('en')!;
}

export function isCatalogLocale(code: string | undefined | null): boolean {
  const raw = String(code || '').trim().replace(/_/g, '-');
  if (!raw) return false;
  const lower = raw.toLowerCase();
  if (LOCALE_ALIASES[lower]) return true;
  if (lower === 'zh-cn') return true;
  const primary = lower.split('-')[0];
  if (LOCALE_ALIASES[primary]) return true;
  return OFFICIAL_CODE_SET.has(primary) || OFFICIAL_DATA_KEY_SET.has(primary);
}

export function resolveLocaleDirection(code: string | undefined | null): 'ltr' | 'rtl' {
  const canonical = resolveCanonicalLocale(code);
  return RTL_LOCALES.has(canonical) ? 'rtl' : 'ltr';
}

export function resolveDefaultGenLanguageForLocale(code: LanguageCode | string): GenLanguageCode {
  return canonicalLanguage(code) as GenLanguageCode;
}

export function getLocalizedLanguageDisplayName(
  code: LanguageCode | string,
  interfaceLanguage: LanguageCode | string
): string {
  const entry = getLocaleEntry(code);
  const uiLocale = resolveCanonicalLocale(interfaceLanguage);
  const candidateLocales = uiLocale === 'en' ? ['en'] : [uiLocale, 'en'];
  for (const candidateLocale of candidateLocales) {
    try {
      if (typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
        const displayNames = new Intl.DisplayNames([candidateLocale], { type: 'language' });
        const resolved = displayNames.of(entry.code);
        if (resolved && resolved.toLowerCase() !== entry.code.toLowerCase()) {
          return resolved.charAt(0).toLocaleUpperCase(candidateLocale) + resolved.slice(1);
        }
      }
    } catch {
      // Fall back to native label when Intl.DisplayNames is unavailable.
    }
  }
  return entry.native;
}

export function isFallbackUiLocale(code: string | undefined | null): boolean {
  return !isCatalogLocale(code);
}

export function getLocaleRegistryStats() {
  const total = LOCALE_REGISTRY.length;
  const verified = LOCALE_REGISTRY.filter((e) => e.translationStatus === 'verified').length;
  const awaitingReview = LOCALE_REGISTRY.filter((e) => e.translationStatus === 'awaiting_review').length;
  const fallback = LOCALE_REGISTRY.filter((e) => e.translationStatus === 'fallback').length;
  const rtlCount = LOCALE_REGISTRY.filter((e) => e.dir === 'rtl').length;
  return {
    total,
    completePacks: verified + awaitingReview,
    verified,
    awaitingReview,
    fallback,
    rtlCount,
  };
}
