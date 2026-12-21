import type { EngineCandidate, HomogeneityMetrics } from './types';
import { getPhoneticSkeleton } from './phonetics';

function normalizedAlpha(s: string): string {
  return s.toLowerCase().replace(/[^a-zàâäéèêëîïôöùûüÿ]/g, '');
}

function shannonEntropy(counts: Map<string, number>): number {
  const total = Array.from(counts.values()).reduce((a, b) => a + b, 0);
  if (total === 0) return 0;
  let h = 0;
  for (const c of counts.values()) {
    const p = c / total;
    if (p > 0) h -= p * Math.log2(p);
  }
  return +h.toFixed(2);
}

function getStructureKey(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 3) return 'phrase_3plus';
  if (words.length === 2) {
    if (/^(de|du|des|le|la|les|of|the)$/i.test(words[0])) return 'article_word';
    return 'two_word';
  }
  if (name.includes('-')) return 'hyphenated';
  if (/[’']/.test(name)) return 'apostrophe';
  if (name.length <= 6) return 'single_short';
  if (name.length <= 10) return 'single_medium';
  return 'single_long';
}

/**
 * Selects a high-quality, non-repetitive, structurally diverse subset of candidates.
 * Penalizes repeated 2-char onsets, 2-char endings, shared construction methods,
 * and shared morphological structures inside the batch.
 */
export function selectDiverseEngineCandidates(
  candidates: EngineCandidate[],
  targetCount: number,
  options?: { qualityWindow?: number }
): EngineCandidate[] {
  const qualityWindow = options?.qualityWindow ?? 14;
  const pool = candidates
    .filter((c) => !c.quality.rejected)
    .sort((a, b) => b.quality.totalScore - a.quality.totalScore);

  const selected: EngineCandidate[] = [];
  const usedNames = new Set<string>();
  const skeletonCounts = new Map<string, number>();
  const onsetCounts = new Map<string, number>();
  const endingCounts = new Map<string, number>();
  const methodCounts = new Map<string, number>();
  const structCounts = new Map<string, number>();
  const rootCounts = new Map<string, number>();

  while (selected.length < targetCount && pool.length > 0) {
    const bestScore = pool[0].quality.totalScore;
    let bestIdx = 0;
    let bestAdjusted = -Infinity;

    // Inspect top slice within quality window
    const limit = Math.min(pool.length, 64);
    for (let i = 0; i < limit; i++) {
      const c = pool[i];
      if (bestScore - c.quality.totalScore > qualityWindow && selected.length > 0) break;

      const low = c.trace.name.toLowerCase();
      if (usedNames.has(low)) continue;

      const alpha = normalizedAlpha(c.trace.name);
      const onset = alpha.slice(0, 2);
      const ending = alpha.slice(-2);
      const struct = getStructureKey(c.trace.name);
      const method = c.trace.methodUsed;
      const skel = c.quality.phoneticSkeleton || getPhoneticSkeleton(c.trace.name);

      let penalty = 0;
      // Strong phonetic near-homophone penalty (catches Valkor/Valkar, Solis/Solys)
      if (skel.length >= 2) penalty += (skeletonCounts.get(skel) || 0) * 14.0;
      if (onset) penalty += (onsetCounts.get(onset) || 0) * 7.5;
      if (ending) penalty += (endingCounts.get(ending) || 0) * 6.0;
      penalty += (methodCounts.get(method) || 0) * 2.4;
      penalty += (structCounts.get(struct) || 0) * 2.0;

      for (const p of c.trace.parts) {
        if (p.role === 'root' || p.role === 'prefix') {
          const rk = p.token.toLowerCase();
          if (rk.length >= 2) penalty += (rootCounts.get(rk) || 0) * 7.0;
        }
      }

      const adjusted = c.quality.totalScore - penalty;
      if (adjusted > bestAdjusted) {
        bestAdjusted = adjusted;
        bestIdx = i;
      }
    }

    const [chosen] = pool.splice(bestIdx, 1);
    const low = chosen.trace.name.toLowerCase();
    if (usedNames.has(low)) continue;

    usedNames.add(low);
    selected.push(chosen);

    const alpha = normalizedAlpha(chosen.trace.name);
    const onset = alpha.slice(0, 2);
    const ending = alpha.slice(-2);
    const struct = getStructureKey(chosen.trace.name);
    const method = chosen.trace.methodUsed;
    const skel = chosen.quality.phoneticSkeleton || getPhoneticSkeleton(chosen.trace.name);

    if (skel.length >= 2) skeletonCounts.set(skel, (skeletonCounts.get(skel) || 0) + 1);
    if (onset) onsetCounts.set(onset, (onsetCounts.get(onset) || 0) + 1);
    if (ending) endingCounts.set(ending, (endingCounts.get(ending) || 0) + 1);
    methodCounts.set(method, (methodCounts.get(method) || 0) + 1);
    structCounts.set(struct, (structCounts.get(struct) || 0) + 1);
    for (const p of chosen.trace.parts) {
      if (p.role === 'root' || p.role === 'prefix') {
        const rk = p.token.toLowerCase();
        if (rk.length >= 2) rootCounts.set(rk, (rootCounts.get(rk) || 0) + 1);
      }
    }
  }

  return selected;
}

/**
 * Measures batch diversity & detects overly homogeneous outputs.
 */
export function analyzeBatchHomogeneity(candidates: EngineCandidate[]): HomogeneityMetrics {
  const total = candidates.length;
  if (total === 0) {
    return {
      total: 0,
      uniqueCount: 0,
      uniqueRatio: 0,
      onsetEntropy: 0,
      endingEntropy: 0,
      maxOnsetShare: 0,
      maxEndingShare: 0,
      methodCount: 0,
      structureCount: 0,
      lengthStdDev: 0,
      isTooHomogeneous: false,
      flags: ['empty_batch'],
    };
  }

  const uniq = new Set<string>();
  const skeletons = new Set<string>();
  const onsets = new Map<string, number>();
  const endings = new Map<string, number>();
  const methods = new Set<string>();
  const structs = new Set<string>();
  const lengths: number[] = [];

  for (const c of candidates) {
    const name = c.trace.name;
    uniq.add(name.toLowerCase());
    skeletons.add(c.quality.phoneticSkeleton || getPhoneticSkeleton(name));
    methods.add(c.trace.methodUsed);
    structs.add(getStructureKey(name));
    lengths.push(name.length);
    const alpha = normalizedAlpha(name);
    if (alpha.length >= 2) {
      const o = alpha.slice(0, 2);
      const e = alpha.slice(-2);
      onsets.set(o, (onsets.get(o) || 0) + 1);
      endings.set(e, (endings.get(e) || 0) + 1);
    }
  }

  const maxOnset = onsets.size > 0 ? Math.max(...onsets.values()) : 0;
  const maxEnding = endings.size > 0 ? Math.max(...endings.values()) : 0;
  const maxOnsetShare = +(maxOnset / total).toFixed(3);
  const maxEndingShare = +(maxEnding / total).toFixed(3);
  const meanLen = lengths.reduce((a, b) => a + b, 0) / total;
  const variance = lengths.reduce((s, l) => s + (l - meanLen) ** 2, 0) / total;
  const lengthStdDev = +Math.sqrt(variance).toFixed(2);
  const uniqueRatio = +(uniq.size / total).toFixed(3);
  const skeletonUniqueRatio = +(skeletons.size / total).toFixed(3);

  const flags: string[] = [];
  if (uniqueRatio < 0.92 && total >= 6) flags.push('low_uniqueness');
  if (skeletonUniqueRatio < 0.85 && total >= 6) flags.push('phonetic_repetition');
  if (maxOnsetShare > 0.34 && total >= 8) flags.push('concentrated_onsets');
  if (maxEndingShare > 0.34 && total >= 8) flags.push('concentrated_endings');
  if (methods.size < 2 && total >= 8) flags.push('single_method_batch');
  if (lengthStdDev < 0.8 && total >= 8) flags.push('uniform_length');

  return {
    total,
    uniqueCount: uniq.size,
    uniqueRatio,
    skeletonUniqueRatio,
    onsetEntropy: shannonEntropy(onsets),
    endingEntropy: shannonEntropy(endings),
    maxOnsetShare,
    maxEndingShare,
    methodCount: methods.size,
    structureCount: structs.size,
    lengthStdDev,
    isTooHomogeneous: flags.length >= 2,
    flags,
  };
}
