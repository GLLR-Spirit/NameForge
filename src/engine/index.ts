import type {
  ContextualParamSchema,
  EngineBatchOptions,
  EngineBatchResult,
  EngineCandidate,
  GenerationMethod,
  LinguisticProfileId,
  N4Archetype,
  RejectedSample,
  SemanticConcept,
  StyleModifierId,
} from './types';
import { LINGUISTIC_PROFILES, LINGUISTIC_PROFILE_LIST } from './linguisticProfiles';
import { STYLE_MODIFIERS, STYLE_MODIFIER_LIST, resolveStyleModifier } from './styles';
import { CONTEXTUAL_PARAM_SCHEMAS, resolveContextualEffects } from './contextualParams';
import { ENGINE_CATEGORY_CATALOG, getCategoryEngineProfile, getSubcategoryProfiles, getAllFlagshipSubcategoryCount } from './familyProfiles';
import { runGenerationMethod, type MethodContext } from './methods';
import { evaluateCandidateQuality, DEFAULT_SCORING_WEIGHTS, FAMILY_SCORING_WEIGHTS } from './qualityEngine';
import { selectDiverseEngineCandidates, analyzeBatchHomogeneity } from './diversifier';
import { buildTraceableExplanation } from './explainer';
import { formatPronunciationGuide, segmentNameSyllables } from './pronunciation';
import { validatePhoneticNaturalness, getPhoneticSkeleton } from './phonetics';
import { validateEngineCatalog } from './validator';

export * from './types';
export {
  LINGUISTIC_PROFILES,
  LINGUISTIC_PROFILE_LIST,
  STYLE_MODIFIERS,
  STYLE_MODIFIER_LIST,
  resolveStyleModifier,
  CONTEXTUAL_PARAM_SCHEMAS,
  ENGINE_CATEGORY_CATALOG,
  getCategoryEngineProfile,
  getSubcategoryProfiles,
  getAllFlagshipSubcategoryCount,
  DEFAULT_SCORING_WEIGHTS,
  FAMILY_SCORING_WEIGHTS,
  formatPronunciationGuide,
  segmentNameSyllables,
  validatePhoneticNaturalness,
  getPhoneticSkeleton,
  evaluateCandidateQuality,
  analyzeBatchHomogeneity,
  validateEngineCatalog,
};

export function getContextualParamSchemaForGenerator(generatorId: string): ContextualParamSchema {
  const cat = getCategoryEngineProfile(generatorId);
  return CONTEXTUAL_PARAM_SCHEMAS[cat.contextualDomain];
}

export function getN4ArchetypesForSubcategory(generatorId: string, subcategoryId?: string): N4Archetype[] {
  const cat = getCategoryEngineProfile(generatorId);
  if (subcategoryId) {
    const sub = cat.subcategories.find((s) => s.id === subcategoryId);
    if (sub?.generationProfile.n4Archetypes?.length) {
      return sub.generationProfile.n4Archetypes;
    }
  }
  return cat.defaultProfile.n4Archetypes || [];
}

/**
 * Primary Next-Gen Name Generation Entry Point.
 * Runs multi-method generation, configurable 7-axis quality scoring, hard rejection,
 * diversity ranking, automatic homogeneity recovery, and traceable explanations.
 * Fully deterministic when given a seeded `rng`.
 */
export function generateNextGenNames(options: EngineBatchOptions): EngineBatchResult {
  const {
    generatorId,
    subcategoryId,
    n4ArchetypeId,
    styleModifier,
    method = 'auto',
    length = 'medium',
    format = 'title',
    genLanguage = 'fr',
    interfaceLanguage = 'fr',
    contextualParams,
    quantity = 9,
    rng,
    recentNames = [],
  } = options;

  const categoryProfile = getCategoryEngineProfile(generatorId);
  const subcategory = subcategoryId
    ? categoryProfile.subcategories.find((s) => s.id === subcategoryId)
    : undefined;
  const activeGenProfile = subcategory ? subcategory.generationProfile : categoryProfile.defaultProfile;
  const activeN4Archetype = n4ArchetypeId
    ? (activeGenProfile.n4Archetypes || []).find((a) => a.id === n4ArchetypeId)
    : undefined;

  const schema = CONTEXTUAL_PARAM_SCHEMAS[categoryProfile.contextualDomain];
  const ctxEffects = resolveContextualEffects(schema, contextualParams);

  const effectiveStyleId: StyleModifierId =
    styleModifier && styleModifier !== 'default'
      ? resolveStyleModifier(styleModifier)
      : (ctxEffects.styleHint as StyleModifierId) || activeGenProfile.defaultStyle || 'classic';

  const effectiveLinguisticProfileId: LinguisticProfileId =
    (ctxEffects.profileHint as LinguisticProfileId) || activeGenProfile.linguisticProfile;

  const linguisticSpec = LINGUISTIC_PROFILES[effectiveLinguisticProfileId];

  const mergedConcepts = Array.from(
    new Set([
      ...activeGenProfile.concepts,
      ...(ctxEffects.conceptBoosts as SemanticConcept[]),
      ...STYLE_MODIFIERS[effectiveStyleId].conceptBoosts,
    ])
  ) as SemanticConcept[];

  const descriptorsFr = [...(ctxEffects.descriptorsFr || []), ...(activeGenProfile.descriptorsFr || [])];
  const descriptorsEn = [...(ctxEffects.descriptorsEn || []), ...(activeGenProfile.descriptorsEn || [])];
  const epithetsFr = activeGenProfile.epithetsFr || [];
  const epithetsEn = activeGenProfile.epithetsEn || [];

  const allowMultiWord = format !== 'minimal';
  const effectiveMethod: GenerationMethod = method === 'auto' ? 'hybrid' : method;

  const methodCtx: MethodContext = {
    profile: {
      ...activeGenProfile,
      allowEpithets: allowMultiWord && activeGenProfile.allowEpithets,
    },
    subcategory,
    n4Archetype: activeN4Archetype,
    linguisticProfileId: effectiveLinguisticProfileId,
    styleId: effectiveStyleId,
    concepts: mergedConcepts,
    length,
    genLanguage,
    descriptorsFr,
    descriptorsEn,
    epithetsFr,
    epithetsEn,
    contextualLabelsFr: ctxEffects.selectedLabelsFr,
    contextualLabelsEn: ctxEffects.selectedLabelsEn,
    rng,
  };

  const accepted: EngineCandidate[] = [];
  const acceptedNames: string[] = [];
  const rejectedSamples: RejectedSample[] = [];
  const seenRejected = new Set<string>();
  let rejectedCount = 0;
  let attemptsCount = 0;
  let regeneratedCount = 0;

  const qualityFloor = activeGenProfile.minQualityScore - 4;
  const targetPool = Math.max(quantity * 5, 45);
  const maxAttempts = targetPool * 4;

  const recordRejection = (name: string, methodUsed: GenerationMethod, reasons: string[], score: number) => {
    rejectedCount++;
    const key = name.toLowerCase();
    if (rejectedSamples.length < 25 && !seenRejected.has(key)) {
      seenRejected.add(key);
      rejectedSamples.push({ name, methodUsed, reasons, score });
    }
  };

  while (accepted.length < targetPool && attemptsCount < maxAttempts) {
    attemptsCount++;
    const trace = runGenerationMethod(effectiveMethod, methodCtx);

    // Format adaptation
    if (format === 'minimal' && trace.name.includes(' ')) {
      trace.name = trace.name.split(/\s+/)[0];
    }

    const quality = evaluateCandidateQuality({
      trace,
      profile: linguisticSpec,
      weights: categoryProfile.scoringWeights,
      length,
      existingInBatch: acceptedNames,
      recentNames,
      targetConcepts: mergedConcepts,
      allowMultiWord,
    });

    if (quality.rejected || quality.totalScore < qualityFloor) {
      const reasons = quality.rejected
        ? quality.rejectionReasons
        : [`below_quality_floor:${quality.totalScore}<${qualityFloor}`];
      recordRejection(trace.name, trace.methodUsed, reasons, quality.totalScore);
      continue;
    }

    accepted.push({ trace, quality });
    acceptedNames.push(trace.name);
  }

  let selected = selectDiverseEngineCandidates(accepted, quantity);
  let metrics = analyzeBatchHomogeneity(selected);

  // Automatic quality & anti-homogeneity regeneration pass
  if ((metrics.isTooHomogeneous || selected.length < quantity) && effectiveMethod === 'hybrid') {
    const recoveryMethods: GenerationMethod[] = ['etymological', 'semantic', 'procedural', 'linguistic'];
    const extraPasses = Math.max(quantity * 4, 24);
    for (let r = 0; r < extraPasses; r++) {
      regeneratedCount++;
      attemptsCount++;
      const m = recoveryMethods[r % recoveryMethods.length];
      const trace = runGenerationMethod(m, methodCtx);
      if (format === 'minimal' && trace.name.includes(' ')) {
        trace.name = trace.name.split(/\s+/)[0];
      }
      const quality = evaluateCandidateQuality({
        trace,
        profile: linguisticSpec,
        weights: categoryProfile.scoringWeights,
        length,
        existingInBatch: acceptedNames,
        recentNames,
        targetConcepts: mergedConcepts,
        allowMultiWord,
      });
      if (!quality.rejected && quality.totalScore >= qualityFloor - 4) {
        accepted.push({ trace, quality });
        acceptedNames.push(trace.name);
      } else {
        const reasons = quality.rejected
          ? quality.rejectionReasons
          : [`below_recovery_floor:${quality.totalScore}<${qualityFloor - 4}`];
        recordRejection(trace.name, trace.methodUsed, reasons, quality.totalScore);
      }
    }
    selected = selectDiverseEngineCandidates(accepted, quantity, { qualityWindow: 24 });
    metrics = analyzeBatchHomogeneity(selected);
  }

  // Last-resort safeguard so batch size is never unexpectedly short on ultra-strict styles
  if (selected.length < quantity) {
    const fallbackAttempts = quantity * 4;
    for (let r = 0; r < fallbackAttempts && selected.length < quantity; r++) {
      regeneratedCount++;
      attemptsCount++;
      const trace = runGenerationMethod(r % 2 === 0 ? 'semantic' : 'etymological', methodCtx);
      if (format === 'minimal' && trace.name.includes(' ')) {
        trace.name = trace.name.split(/\s+/)[0];
      }
      const quality = evaluateCandidateQuality({
        trace,
        profile: linguisticSpec,
        weights: categoryProfile.scoringWeights,
        length,
        existingInBatch: acceptedNames,
        recentNames,
        targetConcepts: mergedConcepts,
        allowMultiWord,
      });
      if (!quality.rejected && !acceptedNames.some((n) => n.toLowerCase() === trace.name.toLowerCase())) {
        accepted.push({ trace, quality });
        acceptedNames.push(trace.name);
      }
    }
    selected = selectDiverseEngineCandidates(accepted, quantity, { qualityWindow: 30 });
    metrics = analyzeBatchHomogeneity(selected);
  }

  const categoryLabel = interfaceLanguage.startsWith('fr') ? categoryProfile.labelFr : categoryProfile.labelEn;

  const items = selected.map((cand) => ({
    name: cand.trace.name,
    explanation: buildTraceableExplanation({
      trace: cand.trace,
      quality: cand.quality,
      categoryLabel,
      interfaceLanguage,
    }),
    quality: cand.quality,
    trace: cand.trace,
  }));

  return {
    items,
    metrics,
    rejectedCount,
    attemptsCount,
    regeneratedCount,
    rejectedSamples,
  };
}
