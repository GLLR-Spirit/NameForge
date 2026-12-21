import { GeneratorFamily, GeneratorId } from '../../types';

export type CatalogStatus = 'existing' | 'to_improve' | 'to_develop';
export type CatalogPriority = 'high' | 'medium' | 'low';
export type HistoricalBasis = 'documented' | 'fictional_inspired' | 'pure_fiction' | 'n/a';
export type CatalogTranslationStatus = 'fr-en-only' | 'partial' | 'full';

export type CatalogFamilyId =
  | 'fantasy-high'
  | 'mythology'
  | 'fantastic-creatures'
  | 'dragons'
  | 'gaming-esport'
  | 'anime-manga'
  | 'scifi-punk'
  | 'space-cosmos'
  | 'rpg-tabletop'
  | 'medieval-feudal'
  | 'horror-gothic'
  | 'magic-arcane'
  | 'kingdoms-polities'
  | 'warriors-combat'
  | 'peoples-races'
  | 'nature-elements'
  | 'animals-companions'
  | 'pirates-oceans'
  | 'history-civilizations'
  | 'human-identities'
  | 'places-geography'
  | 'clans-organizations'
  | 'objects-artifacts'
  | 'business-brands'
  | 'gastronomy-hospitality'
  | 'arts-media-music'
  | 'tech-ai-science'
  | 'conceptual-niches'
  | 'world-cultures'
  | 'languages-scripts'
  | 'cinema-series-tv'
  | 'architecture-monuments'
  | 'professions-crafts'
  | 'vehicles-transport'
  | 'fashion-beauty-luxury'
  | 'sports-competitions'
  | 'music-genres-instruments'
  | 'health-wellness-medicine'
  | 'education-academia'
  | 'society-events-celebrations';

export interface CatalogSubfamily {
  id: string;
  familyId: CatalogFamilyId;
  name: string;
  name_en: string;
  description: string;
  description_en: string;
  slug: string;
  slug_en: string;
  historicalBasis?: HistoricalBasis;
}

export interface CatalogFamily {
  id: CatalogFamilyId;
  order: number;
  name: string;
  name_en: string;
  shortName: string;
  shortName_en: string;
  description: string;
  description_en: string;
  slug: string;
  slug_en: string;
  icon: string;
  accentColor: string;
  legacyFamily: GeneratorFamily;
  targetCount: number;
  scopeRule: string;
  scopeRule_en: string;
  subfamilies: CatalogSubfamily[];
}

export interface CatalogCategory {
  /** Stable language-independent identifier (^[a-z0-9-]+$) */
  id: string;
  /** Unique French display name */
  name: string;
  /** Unique English display name */
  name_en: string;
  /** Level 1 family ID */
  family: CatalogFamilyId;
  /** Level 2 subfamily ID */
  subfamily: string;
  /** Original French description (60-240 chars, unique) */
  description: string;
  /** Original English description (60-240 chars, unique) */
  description_en: string;
  /** Unique SEO French slug (lowercase ASCII, hyphen-separated) */
  slug: string;
  /** Unique SEO English slug (lowercase ASCII, hyphen-separated) */
  slug_en: string;
  /** Concrete generator ideas in French (min 3) */
  generator_ideas: string[];
  /** Concrete generator ideas in English (min 3) */
  generator_ideas_en: string[];
  /** Types of names produced (min 2) */
  name_types: string[];
  name_types_en: string[];
  /** Target audience */
  audience: string;
  audience_en: string;
  /** Relevant SEO keywords */
  seo_keywords: string[];
  /** Discovery tags (min 3) */
  tags: string[];
  /** Implementation status relative to the 234 live generators */
  status: CatalogStatus;
  /** Development priority */
  priority: CatalogPriority;
  /** Explicit separation between documented history and inspired fiction */
  historicalBasis: HistoricalBasis;
  /** Honest localization status */
  translationStatus: CatalogTranslationStatus;
  /** Exact live generator ID when status is existing or to_improve */
  linkedGeneratorId?: GeneratorId;
  /** Closest live generator ID when status is to_develop (clearly labeled as alternative) */
  nearestGeneratorId?: GeneratorId;
  /** Optional editorial clarification (e.g. overlap disambiguation) */
  statusNote?: string;
}

export interface CatalogFamilyModule {
  familyId: CatalogFamilyId;
  categories: CatalogCategory[];
}

export interface CatalogValidationIssue {
  severity: 'error' | 'warning';
  code: string;
  message: string;
  categoryId?: string;
}

export interface CatalogValidationReport {
  valid: boolean;
  familyCount: number;
  subfamilyCount: number;
  totalCategories: number;
  existingCount: number;
  toImproveCount: number;
  toDevelopCount: number;
  linkedUniqueGenerators: number;
  totalLiveGenerators: number;
  unlinkedLiveGenerators: string[];
  duplicateIds: string[];
  duplicateSlugsFr: string[];
  duplicateSlugsEn: string[];
  duplicateNamesFr: string[];
  duplicateNamesEn: string[];
  duplicateDescriptionsFr: string[];
  duplicateDescriptionsEn: string[];
  invalidSlugs: string[];
  missingDescriptions: string[];
  semanticOverlapWarnings: number;
  missingHistoricalBasis: string[];
  missingTranslationsByLocale: Record<string, number>;
  familyBreakdown: Array<{
    familyId: CatalogFamilyId;
    name: string;
    target: number;
    actual: number;
    existing: number;
    toImprove: number;
    toDevelop: number;
  }>;
  issues: CatalogValidationIssue[];
}

export interface CatalogFilterOptions {
  query?: string;
  family?: CatalogFamilyId | 'all';
  subfamily?: string | 'all';
  status?: CatalogStatus | 'all';
  priority?: CatalogPriority | 'all';
  nameType?: string | 'all';
  historicalBasis?: HistoricalBasis | 'all';
  sortBy?: 'relevance' | 'alphabetical' | 'priority' | 'status';
  language?: string;
}
