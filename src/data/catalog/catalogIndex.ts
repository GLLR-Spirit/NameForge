import { CatalogCategory, CatalogFamilyId, CatalogFilterOptions } from './catalogTypes';

function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

const PRIORITY_RANK = { high: 0, medium: 1, low: 2 } as const;
const STATUS_RANK = { existing: 0, to_improve: 1, to_develop: 2 } as const;

export function getCategoryDisplayName(cat: CatalogCategory, lang: string): string {
  return lang === 'en' ? cat.name_en : cat.name;
}

export function getCategoryDisplayDescription(cat: CatalogCategory, lang: string): string {
  return lang === 'en' ? cat.description_en : cat.description;
}

export function getCategoryDisplaySlug(cat: CatalogCategory, lang: string): string {
  return lang === 'en' ? cat.slug_en : cat.slug;
}

export function getCategoryNameTypes(cat: CatalogCategory, lang: string): string[] {
  return lang === 'en' ? cat.name_types_en : cat.name_types;
}

export function getCategoryIdeas(cat: CatalogCategory, lang: string): string[] {
  return lang === 'en' ? cat.generator_ideas_en : cat.generator_ideas;
}

export function getCategoryAudience(cat: CatalogCategory, lang: string): string {
  return lang === 'en' ? cat.audience_en : cat.audience;
}

export function scoreCategoryMatch(cat: CatalogCategory, normalizedQuery: string): number {
  if (!normalizedQuery) return 0;
  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
  const nameFr = normalize(cat.name);
  const nameEn = normalize(cat.name_en);
  const descFr = normalize(cat.description);
  const descEn = normalize(cat.description_en);
  const tags = normalize(cat.tags.join(' '));
  const kw = normalize(cat.seo_keywords.join(' '));
  const linked = cat.linkedGeneratorId ? normalize(cat.linkedGeneratorId.replace(/[_-]/g, ' ')) : '';

  let score = 0;
  if (nameFr === normalizedQuery || nameEn === normalizedQuery) score += 120;
  else if (nameFr.startsWith(normalizedQuery) || nameEn.startsWith(normalizedQuery)) score += 70;
  else if (nameFr.includes(normalizedQuery) || nameEn.includes(normalizedQuery)) score += 45;

  for (const tok of tokens) {
    let tokenMatched = false;
    if (nameFr.includes(tok) || nameEn.includes(tok)) {
      score += 24;
      tokenMatched = true;
    }
    if (linked && linked.includes(tok)) {
      score += 20;
      tokenMatched = true;
    }
    if (kw.includes(tok)) {
      score += 12;
      tokenMatched = true;
    }
    if (tags.includes(tok)) {
      score += 10;
      tokenMatched = true;
    }
    if (descFr.includes(tok) || descEn.includes(tok)) {
      score += 6;
      tokenMatched = true;
    }
    if (!tokenMatched) return 0;
  }

  // Slight boost to live generators so users immediately find working tools
  if (cat.status === 'existing') score += 8;
  else if (cat.status === 'to_improve') score += 4;
  return score;
}

export function filterAndSortCatalog(
  categories: readonly CatalogCategory[],
  options: CatalogFilterOptions = {}
): CatalogCategory[] {
  const {
    query = '',
    family = 'all',
    subfamily = 'all',
    status = 'all',
    priority = 'all',
    nameType = 'all',
    historicalBasis = 'all',
    sortBy = 'relevance',
    language = 'fr',
  } = options;

  const normQ = normalize(query);
  const normType = nameType !== 'all' ? normalize(nameType) : '';

  const scored: Array<{ cat: CatalogCategory; score: number }> = [];

  for (const cat of categories) {
    if (family !== 'all' && cat.family !== family) continue;
    if (subfamily !== 'all' && cat.subfamily !== subfamily) continue;
    if (status !== 'all' && cat.status !== status) continue;
    if (priority !== 'all' && cat.priority !== priority) continue;
    if (historicalBasis !== 'all' && cat.historicalBasis !== historicalBasis) continue;
    if (normType) {
      const types = [...cat.name_types, ...cat.name_types_en].map(normalize);
      if (!types.some((t) => t.includes(normType))) continue;
    }
    if (normQ) {
      const sc = scoreCategoryMatch(cat, normQ);
      if (sc <= 0) continue;
      scored.push({ cat, score: sc });
    } else {
      scored.push({ cat, score: 0 });
    }
  }

  scored.sort((a, b) => {
    if (sortBy === 'relevance' && normQ) {
      if (b.score !== a.score) return b.score - a.score;
    }
    if (sortBy === 'status' || (sortBy === 'relevance' && !normQ)) {
      const st = STATUS_RANK[a.cat.status] - STATUS_RANK[b.cat.status];
      if (st !== 0) return st;
      const pr = PRIORITY_RANK[a.cat.priority] - PRIORITY_RANK[b.cat.priority];
      if (pr !== 0) return pr;
    }
    if (sortBy === 'priority') {
      const pr = PRIORITY_RANK[a.cat.priority] - PRIORITY_RANK[b.cat.priority];
      if (pr !== 0) return pr;
    }
    const na = language === 'en' ? a.cat.name_en : a.cat.name;
    const nb = language === 'en' ? b.cat.name_en : b.cat.name;
    return na.localeCompare(nb, language === 'en' ? 'en' : 'fr');
  });

  return scored.map((s) => s.cat);
}

export function getSimilarCategories(
  target: CatalogCategory,
  pool: readonly CatalogCategory[],
  limit = 6
): CatalogCategory[] {
  const tagSet = new Set(target.tags);
  return pool
    .filter((c) => c.id !== target.id && (c.subfamily === target.subfamily || c.family === target.family))
    .map((c) => {
      let score = c.subfamily === target.subfamily ? 10 : 3;
      for (const t of c.tags) {
        if (tagSet.has(t)) score += 2;
      }
      if (c.status === 'existing') score += 3;
      else if (c.status === 'to_improve') score += 1;
      return { c, score };
    })
    .sort((a, b) => b.score - a.score || a.c.name.localeCompare(b.c.name, 'fr'))
    .slice(0, limit)
    .map((x) => x.c);
}

export function collectDistinctNameTypes(
  categories: readonly CatalogCategory[],
  lang: string
): string[] {
  const set = new Set<string>();
  for (const cat of categories) {
    const arr = lang === 'en' ? cat.name_types_en : cat.name_types;
    for (const item of arr) set.add(item);
  }
  return [...set].sort((a, b) => a.localeCompare(b, lang === 'en' ? 'en' : 'fr'));
}

export function computeFamilyStats(
  categories: readonly CatalogCategory[],
  familyId: CatalogFamilyId
) {
  const items = categories.filter((c) => c.family === familyId);
  return {
    total: items.length,
    existing: items.filter((c) => c.status === 'existing').length,
    toImprove: items.filter((c) => c.status === 'to_improve').length,
    toDevelop: items.filter((c) => c.status === 'to_develop').length,
  };
}
