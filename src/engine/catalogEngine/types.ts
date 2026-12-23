import type { CatalogFamilyId, HistoricalBasis } from '../../data/catalog/catalogTypes';
import type { LanguageCode } from '../../types';

export type OfficialLocale16 =
  | 'en'
  | 'fr'
  | 'es'
  | 'de'
  | 'pt'
  | 'ja'
  | 'zh-CN'
  | 'ko'
  | 'ar'
  | 'ru'
  | 'it'
  | 'hi'
  | 'tr'
  | 'pl'
  | 'nl'
  | 'id';

export type EntityArchetype =
  | 'character'
  | 'creature'
  | 'dragon'
  | 'deity'
  | 'place'
  | 'building'
  | 'org'
  | 'brand'
  | 'product'
  | 'artifact'
  | 'vehicle'
  | 'tech'
  | 'food'
  | 'art_title'
  | 'event'
  | 'concept';

export type CatalogToneStyle =
  | 'balanced'
  | 'epic'
  | 'poetic'
  | 'minimal'
  | 'ancient'
  | 'modern'
  | 'dark'
  | 'noble';

export type CatalogLengthPreset = 'short' | 'medium' | 'long';

export interface LocalizedLexemeSet {
  /** Primary roots/nouns representing the facet or concept. */
  roots: readonly string[];
  /** Modifiers / adjectives / attributes. */
  mods: readonly string[];
  /** Prefix stems or short leading morphemes. */
  prefixes: readonly string[];
  /** Suffix stems or trailing morphemes. */
  suffixes: readonly string[];
}

export interface LocalizedTemplateSet {
  short: readonly string[];
  medium: readonly string[];
  long: readonly string[];
}

export interface ArchetypeLexicon {
  /** Core head nouns for this archetype (e.g. dragon, knight, citadel, studio). */
  nouns: readonly string[];
  /** Optional feminine/variant head nouns for gendered Romance/Slavic/Arabic agreement. */
  altNouns?: readonly string[];
  /** Titles / epithets / classifiers attached to names. */
  epithets: readonly string[];
  /** Archetype-specific suffix morphemes. */
  suffixes: readonly string[];
  /** Archetype-specific prefix morphemes. */
  prefixes: readonly string[];
}

export interface NativeLanguagePack {
  locale: OfficialLocale16;
  nativeName: string;
  scriptFamily: 'Latin' | 'Arabic' | 'Cyrillic' | 'Devanagari' | 'CJK' | 'Hangul';
  dir: 'ltr' | 'rtl';
  /** Native syllable blocks for original coined stems when generating procedural variants. */
  syllableOnsets: readonly string[];
  syllableNuclei: readonly string[];
  syllableCodas: readonly string[];
  /** Short poetic/noble/dark/modern connectors (e.g. "de", "of", "の", "의", "الـ"). */
  connectors: {
    of: string;
    and: string;
    the: string;
    from: string;
    orderOf: string;
    houseOf: string;
  };
  /** Authentic personal given/surname fragments for human/character archetypes. */
  personFirst: readonly string[];
  personFamily: readonly string[];
  /** Tone adjectives mapped in native language. */
  toneMods: Record<CatalogToneStyle, readonly string[]>;
  /** Entity archetype lexicons. */
  archetypes: Record<EntityArchetype, ArchetypeLexicon>;
  /** Structural templates per length preset and word-order convention. */
  templates: Record<EntityArchetype, LocalizedTemplateSet>;
  /** Regex validating primary script presence for non-Latin scripts. */
  scriptValidationRegex?: RegExp;
  /** Minimum/maximum character length bounds per length preset. */
  lengthBounds: Record<CatalogLengthPreset, [number, number]>;
  /** Forbidden substrings or awkward sequences. */
  forbiddenSubstrings: readonly string[];
  /** Optional post-processing / morphological combiner (e.g. Turkish harmony, Romance elision). */
  postProcess: (raw: string) => string;
  /** Optional native joiner for compound roots. */
  joinRoots: (a: string, b: string) => string;
  /** Optional brief explanation label templates in the locale. */
  conventionNote: string;
}

export interface ThemeFacetDef {
  id: string;
  /** Keywords matched against normalized English + French category metadata. */
  keywords: readonly string[];
  /** Optional cultural/regional marker so regional categories keep distinct identity. */
  isCultural?: boolean;
  /** Optional priority bonus when matching (more specific facets beat broad ones). */
  specificity: number;
  /** Authentic 16-language lexical material (NEVER mechanical translation). */
  locales: Record<OfficialLocale16, LocalizedLexemeSet>;
}

export interface FamilyEngineProfile {
  familyId: CatalogFamilyId;
  defaultArchetype: EntityArchetype;
  secondaryArchetypes: readonly EntityArchetype[];
  defaultTone: CatalogToneStyle;
  /** Facet IDs anchoring this family if a category mentions few specific keywords. */
  anchorFacets: readonly string[];
  /** Preferred phonetic/hardness style (-1 soft, 0 neutral, +1 bold/hard). */
  hardness: -1 | 0 | 1;
  /** Whether coined syllable stems are appropriate alongside lexical compounds. */
  allowCoinage: boolean;
  /** Native-language note describing the family's naming convention. */
  shortDomainLabelEn: string;
  shortDomainLabelFr: string;
  /** Extra distinctive roots per family across key archetypes in all 16 languages. */
  familySuffixBias: Record<OfficialLocale16, readonly string[]>;
}

export interface CategoryGeneratorRule {
  categoryId: string;
  familyId: CatalogFamilyId;
  subfamilyId: string;
  archetype: EntityArchetype;
  secondaryArchetype: EntityArchetype;
  tone: CatalogToneStyle;
  /** Curated, ordered styles tailored specifically to this generator (recommended default first). */
  styleOptions: readonly CatalogToneStyle[];
  /** Matched thematic facet IDs sorted by specificity (most specific first). */
  facetIds: readonly string[];
  /** Matched cultural/regional facet ID if the category represents a specific culture. */
  culturalFacetId: string | null;
  /** Deterministic 32-bit salt unique to this category ID. */
  seedSalt: number;
  /** Unique deterministic fingerprint summarizing this category's rule configuration. */
  ruleFingerprint: string;
  /** Number of lexical anchors synthesized for this category rule. */
  allowCoinage: boolean;
  hardness: -1 | 0 | 1;
  historicalBasis: HistoricalBasis;
  /** True when the category is inspired by/referencing real traditions; invented forms must be disclosed. */
  requiresOriginDisclosure: boolean;
  /** Normalized distinctive category keywords retained for metadata/explanation. */
  distinctiveTokens: readonly string[];
  /** Per-category structural rotation offset so siblings vary template distribution. */
  templateOffset: number;
  /** Explicit suffix/prefix slots for rule inspection & testing. */
  minLengthBonus: number;
  maxLengthBonus: number;
}

export interface CatalogGenerationOptions {
  locale: OfficialLocale16 | LanguageCode;
  quantity?: number;
  seed?: number;
  style?: CatalogToneStyle;
  length?: CatalogLengthPreset;
  keyword?: string;
  exclude?: readonly string[];
  /** Prevent emitting names already claimed by another catalog category in this locale (default true). */
  preventGlobalDuplicates?: boolean;
}

export interface CatalogGeneratedItem {
  name: string;
  categoryId: string;
  locale: OfficialLocale16;
  archetype: EntityArchetype;
  templateId: string;
  facetsUsed: readonly string[];
  originBasis: 'creative_fictional' | 'inspired_fictional';
  conventionNote: string;
  method: 'compound' | 'epithet' | 'coined_hybrid' | 'possessive' | 'persona';
}

export interface CatalogGenerationBatch {
  categoryId: string;
  locale: OfficialLocale16;
  seed: number;
  ruleFingerprint: string;
  items: CatalogGeneratedItem[];
  attempts: number;
  duplicatesRejected: number;
  scriptRejected: number;
  constraintRejected: number;
  originDisclosure: string;
}
