import type {
  EngineTrace,
  PhonotacticSpec,
  QualityAxisScores,
  QualityReport,
  ScoringWeights,
} from './types';
import { segmentNameSyllables } from './pronunciation';
import { validatePhoneticNaturalness } from './phonetics';

const SCRIPT_CHECKS: RegExp[] = [
  /[A-Za-z]/,
  /[\u0400-\u04FF]/,
  /[\u0600-\u06FF]/,
  /[\u0590-\u05FF]/,
  /[\u0900-\u097F]/,
  /[\u0980-\u09FF]/,
  /[\u0E00-\u0E7F]/,
  /[\u3040-\u30FF\u3400-\u9FFF]/,
  /[\uAC00-\uD7AF]/,
  /[\u0370-\u03FF]/,
];

function hasIncoherentMixedScriptLocal(value: string): boolean {
  let matched = 0;
  for (const re of SCRIPT_CHECKS) {
    if (re.test(value)) matched++;
    if (matched >= 2) return true;
  }
  return false;
}

/**
 * Default scoring weights (match user specification):
 * Originality 20% | Thematic coherence 20% | Phonetic quality 15% |
 * Pronunciation 15% | Memorability 10% | Semantic coherence 10% | Diversity 10%
 */
export const DEFAULT_SCORING_WEIGHTS: ScoringWeights = {
  originality: 0.20,
  thematicCoherence: 0.20,
  phoneticQuality: 0.15,
  pronunciation: 0.15,
  memorability: 0.10,
  semanticCoherence: 0.10,
  diversity: 0.10,
};

export const FAMILY_SCORING_WEIGHTS: Record<string, ScoringWeights> = {
  // Corporate & Branding calibration: Memorability 25%, Pronunciation 20%, Originality 20%, Simplicity/Diversity 15%, Commercial/Thematic 10%, Linguistic/Semantic 10%
  business_brand: {
    originality: 0.20,
    thematicCoherence: 0.10,
    phoneticQuality: 0.10,
    pronunciation: 0.20,
    memorability: 0.25,
    semanticCoherence: 0.05,
    diversity: 0.10,
  },
  technology: {
    originality: 0.20,
    thematicCoherence: 0.12,
    phoneticQuality: 0.12,
    pronunciation: 0.20,
    memorability: 0.22,
    semanticCoherence: 0.06,
    diversity: 0.08,
  },
  // Fantasy calibration: Naturalness/Pronunciation 20%, Thematic 20%, Originality 20%, Phonetics 15%, Memorability 15%, Semantic 10%
  fantasy: {
    originality: 0.20,
    thematicCoherence: 0.20,
    phoneticQuality: 0.15,
    pronunciation: 0.20,
    memorability: 0.15,
    semanticCoherence: 0.10,
    diversity: 0.00,
  },
  dark_fantasy: {
    originality: 0.20,
    thematicCoherence: 0.22,
    phoneticQuality: 0.16,
    pronunciation: 0.18,
    memorability: 0.14,
    semanticCoherence: 0.10,
    diversity: 0.00,
  },
  high_fantasy: {
    originality: 0.18,
    thematicCoherence: 0.20,
    phoneticQuality: 0.20,
    pronunciation: 0.20,
    memorability: 0.12,
    semanticCoherence: 0.10,
    diversity: 0.00,
  },
  scifi: {
    originality: 0.22,
    thematicCoherence: 0.18,
    phoneticQuality: 0.15,
    pronunciation: 0.17,
    memorability: 0.18,
    semanticCoherence: 0.06,
    diversity: 0.04,
  },
  gaming: {
    originality: 0.18,
    thematicCoherence: 0.16,
    phoneticQuality: 0.14,
    pronunciation: 0.18,
    memorability: 0.20,
    semanticCoherence: 0.06,
    diversity: 0.08,
  },
  places_geography: {
    originality: 0.16,
    thematicCoherence: 0.22,
    phoneticQuality: 0.16,
    pronunciation: 0.16,
    memorability: 0.14,
    semanticCoherence: 0.10,
    diversity: 0.06,
  },
};

const NON_LATIN_RE = /[\u0400-\u04FF\u0600-\u06FF\u0590-\u05FF\u0900-\u097F\u0980-\u09FF\u0E00-\u0E7F\u3040-\u30FF\u3400-\u9FFF\uAC00-\uD7AF\u0370-\u03FF]/;
const LATIN_VOWEL_RE = /[aeiouyàâäéèêëîïôöùûüÿ]/i;

const GENERIC_CLICHE_EXACT = new Set([
  'aaaa', 'test', 'name', 'temp', 'foo', 'bar', 'default', 'sample', 'untitled',
  'novaone', 'techpro', 'smartapp', 'dragonking', 'darklord', 'firebird', 'icequeen',
]);

function clamp(v: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(v)));
}

function hasRepeatedSyllable(syllables: string[]): boolean {
  for (let i = 0; i < syllables.length - 1; i++) {
    const a = syllables[i].toLowerCase();
    const b = syllables[i + 1].toLowerCase();
    if (a.length >= 2 && a === b) return true;
  }
  return false;
}

/**
 * Evaluates a single candidate name against hard rejection rules and 7 weighted quality axes.
 */
export function evaluateCandidateQuality(params: {
  trace: EngineTrace;
  profile: PhonotacticSpec;
  weights?: ScoringWeights;
  length?: 'short' | 'medium' | 'long';
  existingInBatch?: string[];
  recentNames?: string[];
  targetConcepts?: string[];
  allowMultiWord?: boolean;
}): QualityReport {
  const {
    trace,
    profile,
    weights = DEFAULT_SCORING_WEIGHTS,
    length = 'medium',
    existingInBatch = [],
    recentNames = [],
    targetConcepts = [],
    allowMultiWord = true,
  } = params;

  const raw = trace.name.trim();
  const low = raw.toLowerCase();
  const lettersOnly = low.replace(/[^a-zàâäéèêëîïôöùûüÿ]/gi, '');
  const isNonLatin = NON_LATIN_RE.test(raw);
  const rejectionReasons: string[] = [];
  const warnings: string[] = [];

  // ── 1. HARD REJECTION RULES ──────────────────────────────────────────
  if (raw.length < 2) rejectionReasons.push('too_short');
  if (raw.length > (allowMultiWord ? 48 : 26)) rejectionReasons.push('too_long');
  if (/[{}]|\bundefined\b|\bnull\b|\bNaN\b/i.test(raw)) rejectionReasons.push('unresolved_token');
  if (/(.)\1\1/i.test(raw)) rejectionReasons.push('triple_repeated_char');
  if (hasIncoherentMixedScriptLocal(raw)) rejectionReasons.push('incoherent_mixed_script');
  if (GENERIC_CLICHE_EXACT.has(lettersOnly)) rejectionReasons.push('generic_cliche');

  if (!isNonLatin && lettersOnly.length > 0) {
    // Reject awkward consonant walls (4+ consonants in a row inside a single word)
    const words = raw.split(/[\s\-’']+/).filter(Boolean);
    for (const w of words) {
      const wl = w.toLowerCase().replace(/[^a-z]/g, '');
      if (wl.length >= 4 && !LATIN_VOWEL_RE.test(wl)) {
        rejectionReasons.push('no_vowel_word');
        break;
      }
      if (/[^aeiouy]{4,}/i.test(wl)) {
        rejectionReasons.push('consonant_wall');
        break;
      }
      if (/^yx|mbr$|shumbr|nr$/i.test(wl)) {
        rejectionReasons.push('awkward_cluster');
        break;
      }
      if (words.length === 1 && length !== 'long' && wl.length > 11) {
        rejectionReasons.push('word_too_long');
        break;
      }
      if (/[aeiouy]{4,}/i.test(wl)) {
        rejectionReasons.push('vowel_wall');
        break;
      }
      // Profile-specific forbidden cluster check (skip single-letter prohibitions on roots from documented words)
      if (trace.methodUsed === 'linguistic' || trace.methodUsed === 'procedural') {
        for (const bad of profile.forbiddenClusters) {
          if (bad.length >= 2 && wl.includes(bad)) {
            rejectionReasons.push(`forbidden_cluster:${bad}`);
            break;
          }
        }
      }
    }
  }

  const syllables = segmentNameSyllables(raw);
  if (!isNonLatin && hasRepeatedSyllable(syllables)) {
    rejectionReasons.push('repeated_syllable');
  }

  // Deep curated phonetic & orthographic transition check (catches Clarlum, Brontomont, Kei'Heul, Viadiin, Saard, Kikedru)
  const phoneticCheck = validatePhoneticNaturalness(raw, profile, {
    isSingleWordPreferred: profile.id === 'corporate' || profile.id === 'scifi',
  });
  if (phoneticCheck.rejected) {
    rejectionReasons.push(...phoneticCheck.rejectionReasons);
  }
  warnings.push(...phoneticCheck.warnings);

  const rawWords = raw.split(/\s+/).filter(Boolean);

  // Reject literal corporate verb-glue patterns inside corporate/tech profiles (e.g. Solvonect, Veloconect, Axinect, Cornect)
  if (profile.id === 'corporate' && rawWords.length === 1 && lettersOnly.length >= 7 && /(?:onect|inect|vnect|rnect|osolv|oflow|ocraft|oconn|otech)/i.test(lettersOnly)) {
    rejectionReasons.push('awkward_brand_glue');
  }

  // Exact or near-duplicate rejection against current batch or recent history
  if (existingInBatch.some((x) => x.toLowerCase() === low)) {
    rejectionReasons.push('duplicate_in_batch');
  }
  if (recentNames.some((x) => x.toLowerCase() === low)) {
    rejectionReasons.push('duplicate_in_recent_history');
  }

  // Check for awkward repeated 2-word head ("The The ...")
  for (let i = 0; i < rawWords.length - 1; i++) {
    if (rawWords[i].toLowerCase() === rawWords[i + 1].toLowerCase()) {
      rejectionReasons.push('repeated_word');
      break;
    }
  }

  // ── 2. 7-AXIS WEIGHTED SCORING ───────────────────────────────────────
  // A. Originality (20% default)
  let originality = 76;
  if (trace.methodUsed === 'etymological') originality += 10;
  else if (trace.methodUsed === 'procedural') originality += 9;
  else if (trace.methodUsed === 'linguistic') originality += 8;
  else if (trace.methodUsed === 'semantic') originality += 7;
  if (raw.length >= 5 && raw.length <= 14) originality += 4;
  if (trace.parts.length >= 2 && new Set(trace.parts.map((p) => p.token.toLowerCase())).size === trace.parts.length) {
    originality += 5;
  }
  // Penalize overly cliché endings if heavily repeated in batch
  if (existingInBatch.length >= 4 && !isNonLatin && lettersOnly.length >= 3) {
    const ending = lettersOnly.slice(-2);
    const sameEndCount = existingInBatch.filter((x) => x.toLowerCase().replace(/[^a-z]/g, '').endsWith(ending)).length;
    originality -= Math.min(28, sameEndCount * 7);
  }

  // B. Thematic Coherence (20% default)
  let thematicCoherence = 68;
  if (trace.linguisticProfile === profile.id) thematicCoherence += 14;
  if (trace.subcategory) thematicCoherence += 6;
  if (targetConcepts.length > 0) {
    const overlap = trace.concepts.filter((c) => targetConcepts.includes(c)).length;
    thematicCoherence += Math.min(12, overlap * 5);
  }
  if (!isNonLatin && profile.preferredEndings.some((e) => lettersOnly.endsWith(e.toLowerCase()))) {
    thematicCoherence += 5;
  }

  // C. Phonetic Quality (blends vowel balance + curated transition score)
  let phoneticQuality = Math.round(phoneticCheck.score * 0.72 + 22);
  if (!isNonLatin && lettersOnly.length >= 3) {
    const vowels = (lettersOnly.match(/[aeiouyàâäéèêëîïôöùûüÿ]/gi) || []).length;
    const ratio = vowels / lettersOnly.length;
    if (ratio >= 0.32 && ratio <= 0.52) phoneticQuality += 6;
    else if (ratio >= 0.25 && ratio <= 0.60) phoneticQuality += 1;
    else {
      phoneticQuality -= 18;
      warnings.push('imbalanced_vowel_ratio');
    }
    if (/[^aeiouy]{4}/i.test(lettersOnly)) phoneticQuality -= 14;
    if (/[aeiouy]{3}/i.test(lettersOnly)) phoneticQuality -= 10;
  }

  // D. Pronunciation / Naturalness
  let pronunciation = Math.round(phoneticCheck.score * 0.6 + 32);
  if (!isNonLatin) {
    const wordSyllables = rawWords.map((w) => segmentNameSyllables(w).length);
    const maxWordSyl = Math.max(1, ...wordSyllables);
    if (maxWordSyl >= 2 && maxWordSyl <= 3) pronunciation += 10;
    else if (maxWordSyl === 4) pronunciation += 3;
    else if (maxWordSyl === 1 && lettersOnly.length <= 6) pronunciation += 5;
    else if (maxWordSyl >= 5) pronunciation -= 16;
    if (rawWords.some((w) => /['’]/.test(w))) pronunciation -= 6;
    if (rawWords.some((w) => /q(?!u)/i.test(w))) pronunciation -= 8;
  }

  // E. Memorability (10% default)
  let memorability = 72;
  const charLen = rawWords.length === 1 ? lettersOnly.length : raw.length;
  if (length === 'short') {
    if (charLen >= 3 && charLen <= 7) memorability += 22;
    else if (charLen <= 9) memorability += 6;
    else memorability -= 16;
  } else if (length === 'medium') {
    if (charLen >= 5 && charLen <= 9) memorability += 20;
    else if (charLen <= 11) memorability += 8;
    else memorability -= 14;
  } else {
    if (charLen >= 8 && charLen <= 22) memorability += 18;
    else memorability += 2;
  }
  if (rawWords.length <= 2) memorability += 4;

  // F. Semantic Coherence (10% default)
  let semanticCoherence = 68;
  const meaningfulParts = trace.parts.filter((p) => p.meaningFr || p.meaningEn).length;
  if (meaningfulParts >= 2) semanticCoherence += 20;
  else if (meaningfulParts === 1) semanticCoherence += 12;
  else semanticCoherence += 4;
  if (trace.originBasis === 'documented') semanticCoherence += 6;
  if (trace.concepts.length >= 2) semanticCoherence += 6;

  // G. Diversity (10% default)
  let diversity = 88;
  if (existingInBatch.length > 0 && !isNonLatin && lettersOnly.length >= 2) {
    const onset = lettersOnly.slice(0, 2);
    const sameOnsetCount = existingInBatch.filter((x) =>
      x.toLowerCase().replace(/[^a-z]/g, '').startsWith(onset)
    ).length;
    diversity -= Math.min(45, sameOnsetCount * 12);
    const sameLenCount = existingInBatch.filter((x) => Math.abs(x.length - raw.length) === 0).length;
    if (sameLenCount >= 4) diversity -= 8;
  }

  const simplicity = clamp(
    rawWords.length === 1
      ? (lettersOnly.length <= 7 ? 96 : lettersOnly.length <= 9 ? 86 : lettersOnly.length <= 11 ? 70 : 50)
      : (rawWords.length === 2 ? 78 : 58)
  );
  const commercialRelevance = clamp(
    profile.id === 'corporate'
      ? Math.round((memorability * 0.4 + pronunciation * 0.4 + simplicity * 0.2))
      : Math.round((thematicCoherence * 0.6 + memorability * 0.4))
  );
  const linguisticCoherence = clamp(phoneticCheck.score);
  const naturalness = clamp(Math.round(phoneticCheck.score * 0.6 + pronunciation * 0.4));

  const axes: QualityAxisScores = {
    originality: clamp(originality),
    thematicCoherence: clamp(thematicCoherence),
    phoneticQuality: clamp(phoneticQuality),
    pronunciation: clamp(pronunciation),
    memorability: clamp(memorability),
    semanticCoherence: clamp(semanticCoherence),
    diversity: clamp(diversity),
    naturalness,
    simplicity,
    commercialRelevance,
    linguisticCoherence,
  };

  const wSum =
    weights.originality +
    weights.thematicCoherence +
    weights.phoneticQuality +
    weights.pronunciation +
    weights.memorability +
    weights.semanticCoherence +
    weights.diversity || 1;

  const weighted =
    (axes.originality * weights.originality +
      axes.thematicCoherence * weights.thematicCoherence +
      axes.phoneticQuality * weights.phoneticQuality +
      axes.pronunciation * weights.pronunciation +
      axes.memorability * weights.memorability +
      axes.semanticCoherence * weights.semanticCoherence +
      axes.diversity * weights.diversity) /
    wSum;

  const uniqueReasons = Array.from(new Set(rejectionReasons));
  const totalScore = uniqueReasons.length > 0 ? Math.min(40, clamp(weighted)) : clamp(weighted);

  return {
    totalScore,
    axes,
    rejected: uniqueReasons.length > 0,
    rejectionReasons: uniqueReasons,
    warnings: Array.from(new Set(warnings)),
    phoneticScore: phoneticCheck.score,
    phoneticSkeleton: phoneticCheck.skeleton,
    scoreBasis: 'algorithmic_estimate_not_human',
  };
}
