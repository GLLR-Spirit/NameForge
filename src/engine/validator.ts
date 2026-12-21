import { ALL_GENERATORS_LIST } from '../data/generators';
import { ENGINE_CATEGORY_CATALOG } from './familyProfiles';
import { LINGUISTIC_PROFILES } from './linguisticProfiles';
import { selectLexicalRoots, getRootOriginDetailCounts } from './lexicalRoots';
import type { RootOriginDetail } from './types';

export interface CatalogValidationReport {
  valid: boolean;
  totalLiveGenerators: number;
  coveredCategories: number;
  specializedCategories: number;
  genericCategories: number;
  missingCategoryIds: string[];
  totalSubcategories: number;
  totalN4Archetypes: number;
  duplicateSubcategoryIds: string[];
  scoringWeightAnomalies: string[];
  weakRootPoolProfiles: string[];
  identicalSubcategoryPairs: string[];
  familyDistribution: Record<string, number>;
  originDetailCounts: Record<RootOriginDetail, number>;
}

/**
 * Validates the entire N1->N2->N3->N4 engine catalog for missing profiles,
 * duplicate IDs, root-pool starvation, scoring anomalies, and algorithm homogeneity.
 */
export function validateEngineCatalog(): CatalogValidationReport {
  const missingCategoryIds: string[] = [];
  const duplicateSubcategoryIds: string[] = [];
  const scoringWeightAnomalies: string[] = [];
  const identicalSubcategoryPairs: string[] = [];
  const familyDistribution: Record<string, number> = {};
  let totalSubcategories = 0;
  let totalN4Archetypes = 0;
  let specializedCategories = 0;
  let genericCategories = 0;

  for (const gen of ALL_GENERATORS_LIST) {
    const profile = ENGINE_CATEGORY_CATALOG[gen.id];
    if (!profile) {
      missingCategoryIds.push(gen.id);
      continue;
    }
    familyDistribution[profile.familyId] = (familyDistribution[profile.familyId] || 0) + 1;
    if (profile.subcategories.length > 0) specializedCategories++;
    else genericCategories++;

    const w = profile.scoringWeights;
    const sum =
      w.originality +
      w.thematicCoherence +
      w.phoneticQuality +
      w.pronunciation +
      w.memorability +
      w.semanticCoherence +
      w.diversity;
    if (Math.abs(sum - 1) > 0.02) {
      scoringWeightAnomalies.push(`${gen.id}: sum=${sum.toFixed(3)}`);
    }

    const seenSubIds = new Set<string>();
    const signatures = new Map<string, string>();
    for (const sub of profile.subcategories) {
      totalSubcategories++;
      totalN4Archetypes += sub.generationProfile.n4Archetypes?.length || 0;
      const fullId = `${gen.id}:${sub.id}`;
      if (seenSubIds.has(sub.id)) {
        duplicateSubcategoryIds.push(fullId);
      }
      seenSubIds.add(sub.id);

      const sig = JSON.stringify({
        lp: sub.generationProfile.linguisticProfile,
        c: [...sub.generationProfile.concepts].sort(),
        h: sub.generationProfile.hardnessBias ?? 0,
        e: [...(sub.generationProfile.preferredEndings || [])].sort(),
      });
      if (signatures.has(sig)) {
        identicalSubcategoryPairs.push(`${gen.id}: ${signatures.get(sig)} == ${sub.id}`);
      } else {
        signatures.set(sig, sub.id);
      }
    }
  }

  const weakRootPoolProfiles: string[] = [];
  for (const lp of Object.values(LINGUISTIC_PROFILES)) {
    const roots = selectLexicalRoots({ profile: lp.id, concepts: lp.defaultConcepts });
    if (roots.length < 6) {
      weakRootPoolProfiles.push(`${lp.id}: ${roots.length} roots`);
    }
  }

  return {
    valid:
      missingCategoryIds.length === 0 &&
      duplicateSubcategoryIds.length === 0 &&
      scoringWeightAnomalies.length === 0 &&
      identicalSubcategoryPairs.length === 0 &&
      weakRootPoolProfiles.length === 0,
    totalLiveGenerators: ALL_GENERATORS_LIST.length,
    coveredCategories: Object.keys(ENGINE_CATEGORY_CATALOG).length,
    specializedCategories,
    genericCategories,
    missingCategoryIds,
    totalSubcategories,
    totalN4Archetypes,
    duplicateSubcategoryIds,
    scoringWeightAnomalies,
    weakRootPoolProfiles,
    identicalSubcategoryPairs,
    familyDistribution,
    originDetailCounts: getRootOriginDetailCounts(),
  };
}
