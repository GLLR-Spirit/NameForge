import {
  CatalogCategory,
  CatalogValidationIssue,
  CatalogValidationReport,
} from './catalogTypes';
import {
  CATALOG_FAMILIES,
  CATALOG_FAMILIES_BY_ID,
  EXPECTED_TOTAL_CATEGORIES,
} from './families/familiesData';

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const RESERVED_SLUGS = new Set([
  'generators',
  'catalog',
  'catalogue',
  'categories',
  'category',
  'generator',
  'favorites',
  'history',
  'about',
  'privacy',
  'terms',
  'api',
  'assets',
  'fr',
  'en',
]);

function normalizeTokens(text: string): Set<string> {
  return new Set(
    text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 4 && !['pour', 'dans', 'avec', 'sans', 'des', 'les', 'une', 'fictifs', 'fictives', 'inspired', 'fictional', 'names', 'noms'].includes(t))
  );
}

function findDuplicates(values: string[]): string[] {
  const counts = new Map<string, number>();
  for (const v of values) {
    counts.set(v, (counts.get(v) || 0) + 1);
  }
  return [...counts.entries()].filter(([, n]) => n > 1).map(([k]) => k);
}

export interface ValidateCatalogOptions {
  liveGeneratorIds: readonly string[];
  expectedTotal?: number;
  allLocaleCodes?: readonly string[];
}

/**
 * Pure 10-check validator for the NameForge master catalog.
 * Safe to run in Node tests, CLI audits, and CI without browser APIs.
 */
export function validateCatalog(
  categories: readonly CatalogCategory[],
  options: ValidateCatalogOptions
): CatalogValidationReport {
  const issues: CatalogValidationIssue[] = [];
  const expectedTotal = options.expectedTotal ?? EXPECTED_TOTAL_CATEGORIES;
  const liveSet = new Set(options.liveGeneratorIds);

  // 1. Exact counts & family totals
  const familyBreakdown = CATALOG_FAMILIES.map((f) => {
    const items = categories.filter((c) => c.family === f.id);
    const existing = items.filter((c) => c.status === 'existing').length;
    const toImprove = items.filter((c) => c.status === 'to_improve').length;
    const toDevelop = items.filter((c) => c.status === 'to_develop').length;
    if (items.length !== f.targetCount) {
      issues.push({
        severity: 'error',
        code: 'FAMILY_COUNT_MISMATCH',
        message: `Famille ${f.id}: ${items.length} catégories au lieu de ${f.targetCount}.`,
      });
    }
    return {
      familyId: f.id,
      name: f.name,
      target: f.targetCount,
      actual: items.length,
      existing,
      toImprove,
      toDevelop,
    };
  });

  if (categories.length !== expectedTotal) {
    issues.push({
      severity: 'error',
      code: 'TOTAL_COUNT_MISMATCH',
      message: `Total catalogue: ${categories.length} au lieu de ${expectedTotal}.`,
    });
  }

  // 2. Duplicates: IDs, FR/EN slugs, FR/EN names, FR/EN descriptions
  const duplicateIds = findDuplicates(categories.map((c) => c.id));
  const duplicateSlugsFr = findDuplicates(categories.map((c) => c.slug));
  const duplicateSlugsEn = findDuplicates(categories.map((c) => c.slug_en));
  const duplicateNamesFr = findDuplicates(categories.map((c) => c.name.trim().toLowerCase()));
  const duplicateNamesEn = findDuplicates(categories.map((c) => c.name_en.trim().toLowerCase()));
  const duplicateDescriptionsFr = findDuplicates(categories.map((c) => c.description.trim().toLowerCase()));
  const duplicateDescriptionsEn = findDuplicates(categories.map((c) => c.description_en.trim().toLowerCase()));

  const dupChecks: Array<[string, string[]]> = [
    ['DUPLICATE_ID', duplicateIds],
    ['DUPLICATE_SLUG_FR', duplicateSlugsFr],
    ['DUPLICATE_SLUG_EN', duplicateSlugsEn],
    ['DUPLICATE_NAME_FR', duplicateNamesFr],
    ['DUPLICATE_NAME_EN', duplicateNamesEn],
    ['DUPLICATE_DESC_FR', duplicateDescriptionsFr],
    ['DUPLICATE_DESC_EN', duplicateDescriptionsEn],
  ];
  for (const [code, list] of dupChecks) {
    for (const item of list.slice(0, 20)) {
      issues.push({ severity: 'error', code, message: `${code}: ${item}` });
    }
  }

  // 3. Slug syntax & reserved route collisions
  const invalidSlugs: string[] = [];
  const missingDescriptions: string[] = [];
  const missingHistoricalBasis: string[] = [];
  const linkedGenerators = new Set<string>();

  for (const cat of categories) {
    if (!SLUG_RE.test(cat.slug) || RESERVED_SLUGS.has(cat.slug)) {
      invalidSlugs.push(`fr:${cat.slug}`);
      issues.push({ severity: 'error', code: 'INVALID_SLUG_FR', message: `Slug FR invalide ou réservé: ${cat.slug}`, categoryId: cat.id });
    }
    if (!SLUG_RE.test(cat.slug_en) || RESERVED_SLUGS.has(cat.slug_en)) {
      invalidSlugs.push(`en:${cat.slug_en}`);
      issues.push({ severity: 'error', code: 'INVALID_SLUG_EN', message: `Slug EN invalide ou réservé: ${cat.slug_en}`, categoryId: cat.id });
    }

    // 4. Descriptions length & presence
    if (!cat.description || cat.description.trim().length < 55 || cat.description.trim().length > 260) {
      missingDescriptions.push(`fr:${cat.id}(${cat.description?.length || 0})`);
      issues.push({ severity: 'error', code: 'DESC_LENGTH_FR', message: `Description FR hors plage [55,260] (${cat.description?.length || 0})`, categoryId: cat.id });
    }
    if (!cat.description_en || cat.description_en.trim().length < 55 || cat.description_en.trim().length > 260) {
      missingDescriptions.push(`en:${cat.id}(${cat.description_en?.length || 0})`);
      issues.push({ severity: 'error', code: 'DESC_LENGTH_EN', message: `Description EN hors plage [55,260] (${cat.description_en?.length || 0})`, categoryId: cat.id });
    }

    // 5. Family / subfamily integrity
    const fam = CATALOG_FAMILIES_BY_ID[cat.family];
    if (!fam) {
      issues.push({ severity: 'error', code: 'INVALID_FAMILY', message: `Famille inconnue: ${cat.family}`, categoryId: cat.id });
    } else if (!fam.subfamilies.some((sf) => sf.id === cat.subfamily)) {
      issues.push({ severity: 'error', code: 'INVALID_SUBFAMILY', message: `Sous-famille inconnue: ${cat.subfamily} dans ${cat.family}`, categoryId: cat.id });
    }

    // 6. Generator link integrity
    if (cat.status === 'existing' || cat.status === 'to_improve') {
      if (!cat.linkedGeneratorId || !liveSet.has(cat.linkedGeneratorId)) {
        issues.push({ severity: 'error', code: 'BAD_LINKED_GENERATOR', message: `Générateur lié invalide: ${cat.linkedGeneratorId}`, categoryId: cat.id });
      } else {
        if (linkedGenerators.has(cat.linkedGeneratorId)) {
          issues.push({ severity: 'error', code: 'DUPLICATE_LINKED_GENERATOR', message: `Générateur lié en double: ${cat.linkedGeneratorId}`, categoryId: cat.id });
        }
        linkedGenerators.add(cat.linkedGeneratorId);
      }
    } else if (cat.nearestGeneratorId && !liveSet.has(cat.nearestGeneratorId)) {
      issues.push({ severity: 'error', code: 'BAD_NEAREST_GENERATOR', message: `Générateur proche invalide: ${cat.nearestGeneratorId}`, categoryId: cat.id });
    }

    // 7. Historical basis required on mythology (#02) & history (#19)
    if (
      (cat.family === 'mythology' || cat.family === 'history-civilizations') &&
      cat.historicalBasis !== 'documented' &&
      cat.historicalBasis !== 'fictional_inspired'
    ) {
      missingHistoricalBasis.push(cat.id);
      issues.push({ severity: 'error', code: 'MISSING_HISTORICAL_BASIS', message: `historicalBasis requis (documented ou fictional_inspired) sur ${cat.family}`, categoryId: cat.id });
    }

    // 8. Minimum metadata richness
    if (cat.generator_ideas.length < 3 || cat.generator_ideas_en.length < 3) {
      issues.push({ severity: 'error', code: 'MISSING_IDEAS', message: `Moins de 3 idées de générateurs`, categoryId: cat.id });
    }
    if (cat.tags.length < 3) {
      issues.push({ severity: 'error', code: 'MISSING_TAGS', message: `Moins de 3 tags`, categoryId: cat.id });
    }
    if (cat.translationStatus !== 'fr-en-only' && cat.translationStatus !== 'partial' && cat.translationStatus !== 'full') {
      issues.push({ severity: 'error', code: 'INVALID_TRANSLATION_STATUS', message: `Statut traduction invalide`, categoryId: cat.id });
    }
  }

  // 9. Every live generator must be linked exactly once
  const unlinkedLiveGenerators = [...liveSet].filter((id) => !linkedGenerators.has(id));
  if (unlinkedLiveGenerators.length > 0) {
    issues.push({
      severity: 'error',
      code: 'UNLINKED_LIVE_GENERATORS',
      message: `${unlinkedLiveGenerators.length} générateurs actifs non reliés: ${unlinkedLiveGenerators.slice(0, 10).join(', ')}`,
    });
  }

  // 10. Semantic near-duplicate warning check (same subfamily, high token Jaccard >= 0.78 on name)
  let semanticOverlapWarnings = 0;
  const bySub = new Map<string, CatalogCategory[]>();
  for (const cat of categories) {
    const key = `${cat.family}:${cat.subfamily}`;
    const arr = bySub.get(key) || [];
    arr.push(cat);
    bySub.set(key, arr);
  }
  for (const items of bySub.values()) {
    const tokenized = items.map((c) => ({ c, toks: normalizeTokens(c.name) }));
    for (let i = 0; i < tokenized.length; i++) {
      if (tokenized[i].toks.size < 2) continue;
      for (let j = i + 1; j < tokenized.length; j++) {
        if (tokenized[j].toks.size < 2) continue;
        let inter = 0;
        for (const t of tokenized[i].toks) {
          if (tokenized[j].toks.has(t)) inter++;
        }
        const union = tokenized[i].toks.size + tokenized[j].toks.size - inter;
        if (union > 0 && inter / union >= 0.78) {
          semanticOverlapWarnings++;
          issues.push({
            severity: 'warning',
            code: 'SEMANTIC_OVERLAP',
            message: `Proximité sémantique détectée: "${tokenized[i].c.name}" vs "${tokenized[j].c.name}"`,
          });
        }
      }
    }
  }

  // Honest translation coverage summary across locales
  const missingTranslationsByLocale: Record<string, number> = { fr: 0, en: 0 };
  for (const loc of options.allLocaleCodes || []) {
    if (loc === 'fr' || loc === 'en') missingTranslationsByLocale[loc] = 0;
    else missingTranslationsByLocale[loc] = categories.length;
  }

  const existingCount = categories.filter((c) => c.status === 'existing').length;
  const toImproveCount = categories.filter((c) => c.status === 'to_improve').length;
  const toDevelopCount = categories.filter((c) => c.status === 'to_develop').length;

  const hasErrors = issues.some((i) => i.severity === 'error');

  return {
    valid: !hasErrors,
    familyCount: CATALOG_FAMILIES.length,
    subfamilyCount: CATALOG_FAMILIES.reduce((s, f) => s + f.subfamilies.length, 0),
    totalCategories: categories.length,
    existingCount,
    toImproveCount,
    toDevelopCount,
    linkedUniqueGenerators: linkedGenerators.size,
    totalLiveGenerators: liveSet.size,
    unlinkedLiveGenerators,
    duplicateIds,
    duplicateSlugsFr,
    duplicateSlugsEn,
    duplicateNamesFr,
    duplicateNamesEn,
    duplicateDescriptionsFr,
    duplicateDescriptionsEn,
    invalidSlugs,
    missingDescriptions,
    semanticOverlapWarnings,
    missingHistoricalBasis,
    missingTranslationsByLocale,
    familyBreakdown,
    issues,
  };
}
