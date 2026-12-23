import type { NativeLanguagePack, OfficialLocale16 } from '../types';
import { ABJAD_INDIC_CYRILLIC_PACKS } from './abjadIndicCyrillic';
import { EAST_ASIAN_PACKS } from './eastAsian';
import { EUROPEAN_LATIN_PACKS } from './europeanLatin';

export const NATIVE_LANGUAGE_PACKS: Record<OfficialLocale16, NativeLanguagePack> = {
  ...(EUROPEAN_LATIN_PACKS as Record<OfficialLocale16, NativeLanguagePack>),
  ...(EAST_ASIAN_PACKS as Record<OfficialLocale16, NativeLanguagePack>),
  ...(ABJAD_INDIC_CYRILLIC_PACKS as Record<OfficialLocale16, NativeLanguagePack>),
};

export const CATALOG_OFFICIAL_LOCALES: readonly OfficialLocale16[] = [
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

export function normalizeCatalogLocale(input: string | undefined): OfficialLocale16 {
  if (!input) return 'en';
  const raw = input.trim();
  if (raw === 'zh' || raw === 'zh-cn' || raw === 'zh-CN' || raw === 'zh-Hans') return 'zh-CN';
  const lower = raw.toLowerCase();
  for (const loc of CATALOG_OFFICIAL_LOCALES) {
    if (loc.toLowerCase() === lower) return loc;
  }
  const base = lower.split('-')[0];
  if (base === 'zh') return 'zh-CN';
  for (const loc of CATALOG_OFFICIAL_LOCALES) {
    if (loc.toLowerCase() === base) return loc;
  }
  return 'en';
}

export function getNativeLanguagePack(locale: string): NativeLanguagePack {
  const norm = normalizeCatalogLocale(locale);
  return NATIVE_LANGUAGE_PACKS[norm] ?? NATIVE_LANGUAGE_PACKS.en;
}
