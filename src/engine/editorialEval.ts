import type { RejectedSample } from './types';
import { generateNextGenNames, getCategoryEngineProfile } from './index';
import { segmentNameSyllables } from './pronunciation';

export const HUMAN_EDITORIAL_CRITERIA = [
  { id: 'naturalness', labelFr: 'Naturalité', labelEn: 'Naturalness' },
  { id: 'pronunciation', labelFr: 'Prononciation', labelEn: 'Pronunciation' },
  { id: 'aesthetics', labelFr: 'Esthétique', labelEn: 'Aesthetics' },
  { id: 'memorability', labelFr: 'Mémorabilité', labelEn: 'Memorability' },
  { id: 'category_fit', labelFr: 'Cohérence catégorie', labelEn: 'Category Fit' },
  { id: 'originality', labelFr: 'Originalité', labelEn: 'Originality' },
  { id: 'no_awkwardness', labelFr: 'Absence de maladresse', labelEn: 'No Awkwardness' },
  { id: 'cultural_coherence', labelFr: 'Cohérence culturelle', labelEn: 'Cultural Coherence' },
] as const;

export type HumanCriterionId = (typeof HUMAN_EDITORIAL_CRITERIA)[number]['id'];

export interface HumanEditorialSheetEntry {
  name: string;
  generatorId: string;
  subcategoryId?: string;
  reviewStatus: 'awaiting_human_review';
  ratings: Record<HumanCriterionId, null>;
  notes: string;
}

export interface AutomatedCorpusMetrics {
  generatorId: string;
  subcategoryId?: string;
  scoreBasis: 'algorithmic_estimate_not_human';
  sampleCount: number;
  attemptsCount: number;
  rejectedCount: number;
  regeneratedCount: number;
  rejectionRate: number;
  avgTotalScore: number;
  avgPhoneticScore: number;
  uniqueRatio: number;
  skeletonUniqueRatio: number;
  onsetEntropy: number;
  endingEntropy: number;
  syllableDistribution: Record<number, number>;
  elapsedMs: number;
  msPerName: number;
  topRejectionReasons: Array<{ reason: string; count: number }>;
  sampleAccepted: string[];
  sampleRejected: RejectedSample[];
}

export interface EditorialEvaluationReport {
  generatedAt: string;
  disclaimer: string;
  corpora: AutomatedCorpusMetrics[];
  humanReviewSheet: HumanEditorialSheetEntry[];
}

function createSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const FLAGSHIP_EVAL_TARGETS: Array<{ generatorId: string; subcategoryId?: string; seed: number }> = [
  { generatorId: 'dragon', subcategoryId: 'fire', seed: 101 },
  { generatorId: 'dragon', subcategoryId: 'eastern', seed: 102 },
  { generatorId: 'dragon', subcategoryId: 'divine', seed: 103 },
  { generatorId: 'wizard', subcategoryId: 'ancient', seed: 201 },
  { generatorId: 'wizard', subcategoryId: 'necromancer', seed: 202 },
  { generatorId: 'vampire', subcategoryId: 'royal', seed: 301 },
  { generatorId: 'vampire', subcategoryId: 'gothic', seed: 302 },
  { generatorId: 'elf', subcategoryId: 'moon', seed: 401 },
  { generatorId: 'abyssal_leviathan', subcategoryId: 'infernal', seed: 501 },
  { generatorId: 'kingdom', subcategoryId: 'desert', seed: 601 },
  { generatorId: 'mythic_creature', subcategoryId: 'sea_monsters', seed: 701 },
  { generatorId: 'sci-fi', subcategoryId: 'technologies', seed: 801 },
  { generatorId: 'brand', subcategoryId: 'luxury', seed: 901 },
  { generatorId: 'brand', subcategoryId: 'tech', seed: 902 },
  { generatorId: 'startup', subcategoryId: 'fintech', seed: 1001 },
];

/**
 * Generates reproducible editorial corpora pairing automated heuristic diagnostics
 * with an unrated human review sheet so algorithmic scores are never conflated
 * with human linguistic validation.
 */
export function runEditorialEvaluation(
  targets = FLAGSHIP_EVAL_TARGETS,
  quantity = 12
): EditorialEvaluationReport {
  const corpora: AutomatedCorpusMetrics[] = [];
  const humanReviewSheet: HumanEditorialSheetEntry[] = [];

  for (const target of targets) {
    const start = performance.now();
    const res = generateNextGenNames({
      generatorId: target.generatorId,
      subcategoryId: target.subcategoryId,
      method: 'auto',
      length: 'medium',
      format: 'title',
      genLanguage: 'fr',
      interfaceLanguage: 'fr',
      quantity,
      rng: createSeededRng(target.seed),
    });
    const elapsedMs = performance.now() - start;

    const sylDist: Record<number, number> = {};
    let totalScoreSum = 0;
    let phoneticScoreSum = 0;

    for (const item of res.items) {
      totalScoreSum += item.quality.totalScore;
      phoneticScoreSum += item.quality.phoneticScore ?? item.quality.axes.phoneticQuality;
      const core = item.name.split(/\s+/)[0] || item.name;
      const sc = segmentNameSyllables(core).length;
      sylDist[sc] = (sylDist[sc] || 0) + 1;
    }

    const reasonCounts = new Map<string, number>();
    for (const r of res.rejectedSamples || []) {
      for (const code of r.reasons) {
        const key = code.split(':')[0];
        reasonCounts.set(key, (reasonCounts.get(key) || 0) + 1);
      }
    }
    const topRejectionReasons = Array.from(reasonCounts.entries())
      .map(([reason, count]) => ({ reason, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    const n = res.items.length || 1;
    corpora.push({
      generatorId: target.generatorId,
      subcategoryId: target.subcategoryId,
      scoreBasis: 'algorithmic_estimate_not_human',
      sampleCount: res.items.length,
      attemptsCount: res.attemptsCount,
      rejectedCount: res.rejectedCount,
      regeneratedCount: res.regeneratedCount || 0,
      rejectionRate: res.attemptsCount > 0 ? Number((res.rejectedCount / res.attemptsCount).toFixed(3)) : 0,
      avgTotalScore: Number((totalScoreSum / n).toFixed(1)),
      avgPhoneticScore: Number((phoneticScoreSum / n).toFixed(1)),
      uniqueRatio: res.metrics.uniqueRatio,
      skeletonUniqueRatio: res.metrics.skeletonUniqueRatio ?? res.metrics.uniqueRatio,
      onsetEntropy: res.metrics.onsetEntropy,
      endingEntropy: res.metrics.endingEntropy,
      syllableDistribution: sylDist,
      elapsedMs: Number(elapsedMs.toFixed(2)),
      msPerName: Number((elapsedMs / n).toFixed(2)),
      topRejectionReasons,
      sampleAccepted: res.items.map((x) => x.name),
      sampleRejected: (res.rejectedSamples || []).slice(0, 5),
    });

    // Populate human editorial review sheet (strictly null / awaiting review)
    const cat = getCategoryEngineProfile(target.generatorId);
    for (const item of res.items.slice(0, 3)) {
      humanReviewSheet.push({
        name: item.name,
        generatorId: cat.categoryId,
        subcategoryId: target.subcategoryId,
        reviewStatus: 'awaiting_human_review',
        ratings: {
          naturalness: null,
          pronunciation: null,
          aesthetics: null,
          memorability: null,
          category_fit: null,
          originality: null,
          no_awkwardness: null,
          cultural_coherence: null,
        },
        notes: '',
      });
    }
  }

  return {
    generatedAt: new Date().toISOString(),
    disclaimer:
      'Les scores automatisés sont des estimations heuristiques algorithmiques (non une validation humaine). La grille éditoriale à 8 critères reste explicitement en attente de revue humaine.',
    corpora,
    humanReviewSheet,
  };
}

export interface CorpusComparisonDelta {
  key: string;
  generatorId: string;
  subcategoryId?: string;
  scoreDelta: number;
  phoneticDelta: number;
  rejectionRateDelta: number;
  skeletonUniqueRatioDelta: number;
  baselineAvgScore: number;
  currentAvgScore: number;
  baselineRejectionRate: number;
  currentRejectionRate: number;
  newlyAccepted: string[];
  noLongerAccepted: string[];
  currentRejected: RejectedSample[];
  suspectedFalsePositives: Array<{ name: string; reasons: string[]; note: string }>;
}

export interface ComparativeEditorialReport {
  baselineGeneratedAt: string;
  currentGeneratedAt: string;
  scoreBasis: 'algorithmic_estimate_not_human';
  matchedCorpora: number;
  avgScoreDelta: number;
  avgPhoneticDelta: number;
  avgRejectionRateDelta: number;
  avgSkeletonUniqueDelta: number;
  suspectedFalsePositiveCount: number;
  deltas: CorpusComparisonDelta[];
}

function isSuspectedFalsePositive(sample: RejectedSample): string | null {
  const cleanWord = sample.name.trim();
  const hasRealWordMulti = cleanWord.includes(' ') && cleanWord.split(/\s+/).length >= 2;
  if (
    hasRealWordMulti &&
    sample.reasons.some((r) => r.startsWith('harsh_cluster') || r.startsWith('forbidden_cluster'))
  ) {
    return 'Expression multi-mots potentiellement rejetée à cause d’un bigramme lexical naturel dans un titre ou une épithète.';
  }
  if (
    sample.score >= 70 &&
    sample.reasons.length === 1 &&
    sample.reasons[0].startsWith('low_uniqueness')
  ) {
    return 'Nom phonétiquement sain (score ≥ 70) écarté uniquement par le filtre d’unicité interne.';
  }
  if (
    /^[A-Z][a-z]{3,8}$/.test(cleanWord) &&
    sample.reasons.length === 1 &&
    sample.reasons[0].startsWith('duplicate_skeleton')
  ) {
    return 'Nom court lisible écarté par collision de squelette consonantique.';
  }
  return null;
}

/**
 * Compares a saved baseline EditorialEvaluationReport (e.g. Phase 2) with a current run
 * (e.g. Phase 3) to report reproducible deltas, accepted/rejected shifts, and suspected
 * phonetic false positives without conflating algorithmic metrics with human approval.
 */
export function compareEditorialReports(
  baseline: EditorialEvaluationReport,
  current: EditorialEvaluationReport
): ComparativeEditorialReport {
  const baseMap = new Map<string, AutomatedCorpusMetrics>();
  for (const c of baseline.corpora) {
    baseMap.set(`${c.generatorId}:${c.subcategoryId || ''}`, c);
  }

  const deltas: CorpusComparisonDelta[] = [];
  let sumScore = 0;
  let sumPhon = 0;
  let sumRej = 0;
  let sumSkel = 0;
  let fpTotal = 0;

  for (const cur of current.corpora) {
    const key = `${cur.generatorId}:${cur.subcategoryId || ''}`;
    const base = baseMap.get(key);
    if (!base) continue;

    const baseSet = new Set(base.sampleAccepted.map((x) => x.toLowerCase()));
    const curSet = new Set(cur.sampleAccepted.map((x) => x.toLowerCase()));
    const newlyAccepted = cur.sampleAccepted.filter((x) => !baseSet.has(x.toLowerCase()));
    const noLongerAccepted = base.sampleAccepted.filter((x) => !curSet.has(x.toLowerCase()));

    const suspectedFalsePositives: Array<{ name: string; reasons: string[]; note: string }> = [];
    for (const r of cur.sampleRejected) {
      const note = isSuspectedFalsePositive(r);
      if (note) {
        suspectedFalsePositives.push({ name: r.name, reasons: r.reasons, note });
      }
    }
    fpTotal += suspectedFalsePositives.length;

    const scoreDelta = Number((cur.avgTotalScore - base.avgTotalScore).toFixed(2));
    const phoneticDelta = Number((cur.avgPhoneticScore - base.avgPhoneticScore).toFixed(2));
    const rejectionRateDelta = Number((cur.rejectionRate - base.rejectionRate).toFixed(3));
    const skeletonUniqueRatioDelta = Number((cur.skeletonUniqueRatio - base.skeletonUniqueRatio).toFixed(3));

    sumScore += scoreDelta;
    sumPhon += phoneticDelta;
    sumRej += rejectionRateDelta;
    sumSkel += skeletonUniqueRatioDelta;

    deltas.push({
      key,
      generatorId: cur.generatorId,
      subcategoryId: cur.subcategoryId,
      scoreDelta,
      phoneticDelta,
      rejectionRateDelta,
      skeletonUniqueRatioDelta,
      baselineAvgScore: base.avgTotalScore,
      currentAvgScore: cur.avgTotalScore,
      baselineRejectionRate: base.rejectionRate,
      currentRejectionRate: cur.rejectionRate,
      newlyAccepted: newlyAccepted.slice(0, 6),
      noLongerAccepted: noLongerAccepted.slice(0, 6),
      currentRejected: cur.sampleRejected.slice(0, 5),
      suspectedFalsePositives,
    });
  }

  const count = deltas.length || 1;
  return {
    baselineGeneratedAt: baseline.generatedAt,
    currentGeneratedAt: current.generatedAt,
    scoreBasis: 'algorithmic_estimate_not_human',
    matchedCorpora: deltas.length,
    avgScoreDelta: Number((sumScore / count).toFixed(2)),
    avgPhoneticDelta: Number((sumPhon / count).toFixed(2)),
    avgRejectionRateDelta: Number((sumRej / count).toFixed(3)),
    avgSkeletonUniqueDelta: Number((sumSkel / count).toFixed(3)),
    suspectedFalsePositiveCount: fpTotal,
    deltas,
  };
}
