import { GeneratorId } from '../../src/types';
import { CatalogFamilyId, CatalogPriority, HistoricalBasis } from '../../src/data/catalog/catalogTypes';

/**
 * Compact curated seed record for a `to_develop` category.
 * Compiled by scripts/build-catalog.ts into full, validated CatalogCategory objects.
 */
export interface CategorySeed {
  sub: string;
  fr: string;
  en: string;
  /** Short unique French premise/imagery clause (distinct per entry, no filler) */
  pFr: string;
  /** Short unique English premise/imagery clause (distinct per entry, no filler) */
  pEn: string;
  /** Name type code(s) e.g. 'person', 'place', 'title', 'org', 'item', 'creature', 'brand', 'handle', 'term' */
  t: NameTypeCode;
  prio?: CatalogPriority;
  hist?: HistoricalBasis;
  near?: GeneratorId;
}

export type NameTypeCode =
  | 'person'
  | 'creature'
  | 'place'
  | 'realm'
  | 'org'
  | 'item'
  | 'spell'
  | 'title'
  | 'brand'
  | 'handle'
  | 'species'
  | 'vessel'
  | 'concept'
  | 'dish'
  | 'event';

export type FamilySeedBlock = Partial<Record<CatalogFamilyId, CategorySeed[]>>;

export function s(
  sub: string,
  fr: string,
  en: string,
  pFr: string,
  pEn: string,
  t: NameTypeCode,
  prio: CatalogPriority = 'medium',
  hist: HistoricalBasis = 'pure_fiction',
  near?: GeneratorId
): CategorySeed {
  return { sub, fr, en, pFr, pEn, t, prio, hist, near };
}
