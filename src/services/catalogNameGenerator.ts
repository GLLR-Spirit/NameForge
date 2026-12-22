import type { CatalogCategory } from '../data/catalog/catalogTypes';
import { getContextualParamSchemaForGenerator, getSubcategoryProfiles, generateNextGenNames, type ContextualParams, type EngineBatchResult } from '../engine';

export const CATALOG_GENERATION_LANGUAGES = [
  'en', 'fr', 'es', 'de', 'pt', 'ja', 'zh', 'ko',
  'ar', 'ru', 'it', 'hi', 'tr', 'pl', 'nl', 'id',
] as const;

export type CatalogGenerationLanguage = (typeof CATALOG_GENERATION_LANGUAGES)[number];

export interface CatalogGenerationOptions {
  language: CatalogGenerationLanguage;
  quantity?: number;
  length?: 'short' | 'medium' | 'long';
  format?: 'title' | 'full' | 'group' | 'compound' | 'minimal';
  seed?: string | number;
  recentNames?: string[];
}

function tokenize(value: string): string[] {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((token) => token.length >= 3);
}

/**
 * Pick the closest existing N3 sub-profile using the catalog's own editorial
 * vocabulary. This lets a catalog entry inherit a specialized profile instead
 * of falling back to a generic generator whenever a matching profile exists.
 */
export function resolveCatalogSubcategoryId(category: CatalogCategory, generatorId: string): string | undefined {
  const profiles = getSubcategoryProfiles(generatorId);
  if (!profiles.length) return undefined;

  const sourceTokens = new Set([
    ...tokenize(category.name),
    ...tokenize(category.name_en),
    ...category.tags.flatMap(tokenize),
    ...category.name_types.flatMap(tokenize),
    ...category.name_types_en.flatMap(tokenize),
    ...category.seo_keywords.flatMap(tokenize),
  ]);

  let bestId: string | undefined;
  let bestScore = 0;
  for (const profile of profiles) {
    const profileTokens = new Set([
      ...tokenize(profile.labelFr),
      ...tokenize(profile.labelEn),
      ...tokenize(profile.descriptionFr),
      ...tokenize(profile.descriptionEn),
    ]);
    let score = 0;
    for (const token of sourceTokens) {
      if (profileTokens.has(token)) score += token.length >= 6 ? 3 : 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestId = profile.id;
    }
  }

  return bestId;
}

/**
 * Convert a catalog entry's editorial metadata into the existing engine's
 * contextual controls. Only options with a real lexical match are selected;
 * this avoids injecting arbitrary themes into unrelated categories.
 */
export function resolveCatalogContextualParams(category: CatalogCategory, generatorId: string): ContextualParams {
  const schema = getContextualParamSchemaForGenerator(generatorId);
  const source = new Set([
    ...tokenize(category.name),
    ...tokenize(category.name_en),
    ...tokenize(category.description),
    ...tokenize(category.description_en),
    ...category.tags.flatMap(tokenize),
    ...category.name_types.flatMap(tokenize),
    ...category.name_types_en.flatMap(tokenize),
    ...category.seo_keywords.flatMap(tokenize),
    ...category.generator_ideas.flatMap(tokenize),
    ...category.generator_ideas_en.flatMap(tokenize),
  ]);

  const params: ContextualParams = {};
  for (const definition of schema.params) {
    let bestValue: string | undefined;
    let bestScore = 0;
    for (const option of definition.options) {
      if (option.value === 'any') continue;
      const optionTokens = new Set([
        ...tokenize(option.labelFr),
        ...tokenize(option.labelEn),
      ]);
      let score = 0;
      for (const token of optionTokens) {
        if (source.has(token)) score += token.length >= 6 ? 3 : 1;
      }
      if (score > bestScore) {
        bestScore = score;
        bestValue = option.value;
      }
    }
    if (bestValue) params[definition.id] = bestValue;
  }
  return params;
}

function seededRandom(seedText: string): () => number {
  let state = 2166136261;
  for (const char of seedText) {
    state ^= char.charCodeAt(0);
    state = Math.imul(state, 16777619);
  }
  return () => {
    state += 0x6D2B79F5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generate names for any of the 3,500 catalog entries.
 *
 * A catalog item uses its explicitly linked generator or nearest generator as
 * the linguistic base, then selects the closest matching N3 sub-profile from
 * its own name types, tags and keywords. A category/language-specific seed
 * keeps batches reproducible without making every catalog item identical.
 */
export function generateCatalogCategoryNames(
  category: CatalogCategory,
  options: CatalogGenerationOptions
): EngineBatchResult {
  const generatorId = category.linkedGeneratorId ?? category.nearestGeneratorId;
  if (!generatorId) {
    throw new Error(`Catalog category "${category.id}" has no linked or nearest generator profile.`);
  }

  const quantity = Math.max(1, Math.min(30, Math.floor(options.quantity ?? 9)));
  const seed = String(options.seed ?? 'nameforge-catalog-v1');
  const subcategoryId = resolveCatalogSubcategoryId(category, generatorId);\n  const contextualParams = resolveCatalogContextualParams(category, generatorId);

  return generateNextGenNames({
    generatorId,
    subcategoryId,
    contextualParams,
    method: 'hybrid',
    genLanguage: options.language,
    interfaceLanguage: options.language,
    length: options.length ?? 'medium',
    format: options.format ?? 'title',
    quantity,
    rng: seededRandom(`${category.id}| ${options.language} | ${seed}`),
    recentNames: options.recentNames ?? [],
  });
}
