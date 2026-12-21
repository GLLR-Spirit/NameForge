import type { LinguisticProfileId, PhonotacticSpec } from './types';

/**
 * Hand-curated phonotactic & orthographic transition validator.
 *
 * IMPORTANT TRANSPARENCY NOTE:
 * These transition weights and rules are explicitly authored phonological
 * constraints (Maximal Onset, sonority sequencing, hiatus & echo rules,
 * profile-specific apostrophe & consonant policies). They are NOT claimed to
 * be trained on an external unlicensed corpus or to substitute for human
 * linguistic review.
 */

export interface PhoneticValidationResult {
  /** 0-100 estimated phonetic & orthographic naturalness score. */
  score: number;
  /** True when the candidate violates a fundamental pronounceability/naturalness rule. */
  rejected: boolean;
  /** Machine-readable rejection reason codes (empty if accepted). */
  rejectionReasons: string[];
  /** Non-fatal polish warnings reducing the score. */
  warnings: string[];
  /** Simplified phonetic skeleton used for near-homophone diversification. */
  skeleton: string;
}

const VOWELS_RE = /[aeiouyàâäéèêëîïôöùûüÿ]/i;
const NON_LATIN_RE = /[\u0400-\u04FF\u0600-\u06FF\u0590-\u05FF\u0900-\u097F\u0980-\u09FF\u0E00-\u0E7F\u3040-\u30FF\u3400-\u9FFF\uAC00-\uD7AF\u0370-\u03FF]/;

/** Profiles where internal apostrophes are stylistically forbidden (e.g. Kei'Heul in Eastern Myth). */
const NO_APOSTROPHE_PROFILES = new Set<LinguisticProfileId>([
  'eastern_myth',
  'japanese',
  'corporate',
  'scifi',
  'nordic',
  'medieval',
  'royal',
  'celestial',
  'high_fantasy',
  'nature_ancient',
  'historical',
  'fantasy',
  'gaming',
]);

/** Harsh cross-syllable consonant collisions that feel glued/clumsy aloud. */
const HARSH_INTERNAL_BIGRAMS = [
  'rl', 'lr', 'dl', 'tl', 'dm', 'bm', 'km', 'gm', 'pm', 'tm', 'tn', 'dn',
  'bn', 'kn', 'gn', 'sr', 'zr', 'vr', 'bp', 'pb', 'dt', 'td', 'kg', 'gk',
  'bv', 'vb', 'fv', 'vf', 'pf', 'fp', 'pz', 'bz', 'gz', 'kz', 'tz', 'dz',
  'sz', 'zs', 'xz', 'zx', 'xv', 'vx', 'nm', 'vm', 'mv', 'xf', 'xg', 'xk',
  'xm', 'xn', 'xp', 'xr', 'qj', 'jq', 'qh', 'hq', 'jx', 'xj', 'wv', 'vw',
  'hf', 'fh', 'hv', 'vh', 'hb', 'bh', 'hm', 'mh', 'hn', 'nh', 'hr', 'rh',
  'cm', 'cn', 'cp', 'cb', 'cg', 'ct', 'cd', 'cf', 'cv', 'cw', 'cz', 'cx',
];

/** Unnatural vowel hiatus pairs inside non-Nordic/non-Eastern Latinized words (catches Viadiin, Saard). */
const AWKWARD_DOUBLE_VOWELS = ['aa', 'ii', 'uu', 'yy', 'uo', 'iu', 'ue', 'ao', 'eo', 'oe'];

/** Combinations specifically allowed inside certain profiles so legitimate forms survive. */
const PROFILE_ALLOWED_BIGRAMS: Partial<Record<LinguisticProfileId, string[]>> = {
  eastern_myth: ['zh', 'ao', 'ua', 'uo', 'ei', 'ai', 'ng', 'hn', 'sh', 'ch'],
  japanese: ['sh', 'ch', 'ts', 'ry', 'ky', 'ei', 'ai', 'nm', 'nb', 'np'],
  nordic: ['hr', 'kj', 'bj', 'sv', 'dn', 'rn', 'rd', 'lf', 'gn', 'gm', 'kn'],
  celtic: ['rh', 'gw', 'll', 'nn', 'gh', 'ch', 'th', 'ei', 'ai', 'oa', 'dl'],
  high_fantasy: ['ae', 'ea', 'ia', 'io', 'ei', 'll', 'nn', 'th', 'ph', 'gn'],
  celestial: ['ae', 'ia', 'io', 'ei', 'ph', 'th'],
  historical: ['ae', 'au', 'ct', 'ph', 'th', 'io', 'ia', 'gn', 'gm', 'dn'],
  scifi: ['cy', 'hy', 'sy', 'ct', 'xt', 'io', 'ia', 'gn', 'kn'],
  dark_fantasy: ['kh', 'kr', 'gr', 'dr', 'vr', 'th', 'sh', 'rn', 'rd', 'gn'],
  demonic: ['kh', 'zh', 'kr', 'gr', 'dr', 'th', 'sh', 'az', 'oz', 'vr'],
  fantasy: ['ae', 'au', 'ia', 'th', 'br', 'tr', 'dr', 'gr', 'cr', 'ct', 'gn', 'gm'],
  royal: ['au', 'ea', 'ia', 'io', 'nt', 'nd', 'ct', 'qu', 'gn'],
  corporate: ['ea', 'ia', 'io', 'pr', 'pl', 'cl', 'br', 'fl', 'tr', 'ct', 'gn'],
  medieval: ['ch', 'th', 'br', 'cl', 'st', 'gr', 'rd', 'rn', 'nt', 'ld', 'dl', 'gn', 'gm'],
  arcane_mystic: ['ae', 'eu', 'io', 'ph', 'th', 'sh', 'rh', 'gn', 'gm'],
  gaming: ['kr', 'dr', 'st', 'bl', 'fl', 'sh', 'cy', 'ny', 'ct'],
  nature_ancient: ['oa', 'ea', 'ia', 'br', 'fl', 'gl', 'th', 'ss', 'll', 'dl'],
};

/** Awkward word-initial clusters. */
const BAD_ONSETS = /^(?:yx|xz|zx|vl|vr|sr|zr|nr|rl|lr|dl|tl|dn|bn|gm|km|bm|dm|tb|td|dt|kg|gk|pf|fp|mz|nz|lz|rz|hz|sz|cz|bz|gz|kz|pz|dz|fz|vz|hh|ll|rr|nn|mm|ss|tt|dd|bb|gg|kk|pp|cc|ff|vv|zz|xx|qq|jj|ww|yy)/i;

/** Awkward word-final clusters or dry truncated stems. */
const BAD_ENDINGS = /(?:mbr|ndr|ngr|skr|str|ptr|krt|brt|drt|grt|nkr|tkr|pkr|shk|chk|zhk|nr|rl|lr|dl|tl|bn|dn|gn|km|gm|bm|dm|tm|pm|fm|vm|zm|xm|qk|jq|xq|zq|bv|vb|pb|bp|dt|td|kg|gk|fv|vf|hf|fh|hv|vh|ij|oj|uj|aj|ej|iw|ow|uw|aw|ew|ii|aa|uu|yy)$/i;

/** Unnatural repeated-rime patterns like Brontomont (-ont/-ont) or Kikedru (ki-ke). */
function hasAwkwardEcho(wordLower: string): { echoed: boolean; kind?: string } {
  if (wordLower.length >= 6) {
    // Check 3-char rime/fragment repeated with 0-3 chars between (e.g. brontomont -> "ont")
    for (let len = 3; len <= 4; len++) {
      for (let i = 0; i <= wordLower.length - len * 2; i++) {
        const sub = wordLower.slice(i, i + len);
        if (!VOWELS_RE.test(sub)) continue;
        const nextIdx = wordLower.indexOf(sub, i + len);
        if (nextIdx !== -1 && nextIdx - (i + len) <= 3) {
          return { echoed: true, kind: `repeated_rime:${sub}` };
        }
      }
    }
  }
  // Check staccato identical-consonant CV stutter at word start (e.g. "kike", "koka", "dada", "gogo")
  if (wordLower.length >= 5) {
    const c1 = wordLower[0];
    const v1 = wordLower[1];
    const c2 = wordLower[2];
    const v2 = wordLower[3];
    if (!VOWELS_RE.test(c1) && VOWELS_RE.test(v1) && c1 === c2 && VOWELS_RE.test(v2)) {
      return { echoed: true, kind: `staccato_onset:${wordLower.slice(0, 4)}` };
    }
  }
  return { echoed: false };
}

/**
 * Generates a simplified phonetic skeleton for near-homophone diversity checks.
 * E.g. "Valkor" & "Valkar" -> "vlkr"; "Solis" & "Solys" -> "sls".
 */
export function getPhoneticSkeleton(name: string): string {
  let s = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  s = s.replace(/[^a-z\s]/g, '');
  s = s
    .replace(/ph/g, 'f')
    .replace(/ch/g, 'k')
    .replace(/sh/g, 's')
    .replace(/th/g, 't')
    .replace(/qu/g, 'k')
    .replace(/ck/g, 'k')
    .replace(/x/g, 'ks')
    .replace(/[cq]/g, 'k')
    .replace(/z/g, 's')
    .replace(/y/g, 'i')
    .replace(/w/g, 'v');
  // Keep initial letter + consonant skeleton so vowels don't hide near-duplicates
  const first = s.slice(0, 1);
  const rest = s.slice(1).replace(/[aeiou\s]/g, '');
  return (first + rest).replace(/(.)\1+/g, '$1').slice(0, 8);
}

/**
 * Checks whether a Latin word passes hand-curated phonotactic & orthographic
 * naturalness rules tailored to its linguistic profile.
 */
export function validatePhoneticNaturalness(
  name: string,
  profile: PhonotacticSpec,
  options?: { isSingleWordPreferred?: boolean }
): PhoneticValidationResult {
  const trimmed = name.trim();
  const skeleton = getPhoneticSkeleton(trimmed);

  if (!trimmed) {
    return { score: 0, rejected: true, rejectionReasons: ['empty'], warnings: [], skeleton };
  }
  if (NON_LATIN_RE.test(trimmed)) {
    return { score: 85, rejected: false, rejectionReasons: [], warnings: [], skeleton };
  }

  const rejectionReasons: string[] = [];
  const warnings: string[] = [];
  let score = 88;

  const allowed = new Set(PROFILE_ALLOWED_BIGRAMS[profile.id] || []);

  // Apostrophe policy check (blocks Kei'Heul in Eastern Myth, corporate, etc.)
  const hasInternalApostrophe = /[A-Za-zÀ-ÿ]['’][A-Za-zÀ-ÿ]/.test(trimmed);
  if (hasInternalApostrophe) {
    // Allow legitimate French elisions like l'Ombre, d'Or, l'Ancien, d'Argent
    const isFrenchElision = /(?:^|\s)[ld]['’][a-zàâäéèêëîïôöùûüÿ]/i.test(trimmed);
    const cleanedNoFrench = trimmed.replace(/(?:^|\s)[ld]['’]/gi, ' ');
    const hasSpeculativeApostrophe = /[A-Za-zÀ-ÿ]['’][A-Za-zÀ-ÿ]/.test(cleanedNoFrench);
    if (hasSpeculativeApostrophe) {
      if (NO_APOSTROPHE_PROFILES.has(profile.id)) {
        rejectionReasons.push('unjustified_apostrophe');
      } else if (profile.separatorChance < 0.08) {
        rejectionReasons.push('unjustified_apostrophe');
      } else {
        score -= 8;
        warnings.push('speculative_apostrophe');
      }
    } else if (!isFrenchElision) {
      warnings.push('unusual_apostrophe');
      score -= 6;
    }
  }

  const words = trimmed.split(/[\s\-’']+/).filter(Boolean);
  const FUNCTION_TOKENS = new Set(['the', 'and', 'for', 'des', 'les', 'aux', 'sur', 'par', 'sans', 'dans', 'sous', 'with', 'von', 'van', 'del', 'der', 'die', 'das']);
  for (let wi = 0; wi < words.length; wi++) {
    const rawWord = words[wi];
    const wl = rawWord.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (!wl || wl.length <= 2) continue;

    // Skip short grammatical particles; also treat trailing French/English epithet words lightly
    if (FUNCTION_TOKENS.has(wl)) continue;
    const isEpithetModifier = words.length >= 2 && wi >= 1;

    if (BAD_ONSETS.test(wl)) {
      rejectionReasons.push(`awkward_onset:${wl.slice(0, 2)}`);
    }

    if (BAD_ENDINGS.test(wl)) {
      rejectionReasons.push(`awkward_ending:${wl.slice(-3)}`);
    }

    // Doubled vowels & clumsy hiatus check (catches Viadiin, Saard)
    for (const vv of AWKWARD_DOUBLE_VOWELS) {
      if (wl.includes(vv) && !allowed.has(vv)) {
        if (vv === 'aa' || vv === 'ii' || vv === 'uu' || vv === 'yy') {
          rejectionReasons.push(`awkward_double_vowel:${vv}`);
        } else {
          score -= 10;
          warnings.push(`vowel_hiatus:${vv}`);
        }
      }
    }

    // Cross-syllable consonant clash check (catches Clarlum "rl" on coined primary stems)
    for (const bg of HARSH_INTERNAL_BIGRAMS) {
      if (wl.includes(bg) && !allowed.has(bg)) {
        const idx = wl.indexOf(bg);
        if (idx > 0 && idx + 2 < wl.length) {
          if (isEpithetModifier && ['rl', 'lr', 'dl', 'tl', 'gm', 'gn'].includes(bg)) {
            continue;
          }
          score -= 14;
          warnings.push(`harsh_transition:${bg}`);
          if (['rl', 'lr', 'dl', 'tl', 'dm', 'bm', 'km', 'gm', 'bp', 'pb', 'dt', 'td', 'kg', 'gk', 'xz', 'zx', 'xv', 'vx', 'nm', 'vm', 'mv', 'qj', 'jq', 'qh', 'jx', 'xj', 'wv', 'vw', 'sr', 'zr'].includes(bg)) {
            rejectionReasons.push(`harsh_transition:${bg}`);
          }
        } else {
          score -= 8;
          warnings.push(`rough_edge:${bg}`);
        }
      }
    }

    // Echo & staccato check (catches Brontomont "-ont/-ont" & Kikedru "kike")
    const echo = hasAwkwardEcho(wl);
    if (echo.echoed) {
      rejectionReasons.push(echo.kind || 'awkward_echo');
    }

    // Profile-specific consonant/vowel checks (allows valid pinyin initials like Xue, Xiao, Xing)
    if (profile.id === 'eastern_myth') {
      const hasInvalidEastern = /[bvdrg]r|[qz]/.test(wl) && !wl.includes('zh');
      const hasMidOrFinalX = wl.slice(1).includes('x');
      if (hasInvalidEastern || hasMidOrFinalX) {
        score -= 10;
        warnings.push('off_profile_eastern_consonant');
      }
    }
    if (profile.id === 'corporate' && /[xzq]/.test(wl.slice(0, 1)) && wl.length > 6) {
      score -= 6;
      warnings.push('dense_brand_onset');
    }
    if (options?.isSingleWordPreferred && words.length === 1 && wl.length > 10) {
      score -= 12;
      warnings.push('long_single_word');
    }

    // Three-consonant sequence check (allow natural ones like str, ntr, nth, sch, rch, lch, mph, nch, rth)
    const threeCons = wl.match(/[^aeiouy]{3}/g) || [];
    for (const tri of threeCons) {
      if (!/^(?:str|ntr|nth|sch|rch|lch|mph|nch|rth|ngr|nkl|scr|spr|thr|shr|chr|phl|phr|ndr|rst|lst|nst|rsh|ght|lph|rph|rmp|lmn|rns|rnd|rds|rts|nts|lds|lks|rks)$/.test(tri)) {
        score -= 16;
        warnings.push(`heavy_cluster:${tri}`);
        if (/[^aeiouy]{4}/.test(wl) || /^(?:x|z|q|j|w)/.test(tri)) {
          rejectionReasons.push(`heavy_cluster:${tri}`);
        }
      }
    }

    // Dry Latin stub check for epic/dragon profiles (e.g. "Regum" is dry for a dragon)
    if (words.length === 1 && wl.length <= 5 && /(?:um|us)$/.test(wl) && ['fantasy', 'dark_fantasy', 'demonic', 'historical'].includes(profile.id)) {
      score -= 8;
      warnings.push('short_dry_latin_stub');
    }
  }

  // Softness/flow bonus for well-balanced CV alternation
  const alphaOnly = trimmed.toLowerCase().replace(/[^a-zàâäéèêëîïôöùûüÿ]/g, '');
  if (alphaOnly.length >= 4) {
    let transitions = 0;
    for (let i = 0; i < alphaOnly.length - 1; i++) {
      if (VOWELS_RE.test(alphaOnly[i]) !== VOWELS_RE.test(alphaOnly[i + 1])) transitions++;
    }
    const altRatio = transitions / (alphaOnly.length - 1);
    if (altRatio >= 0.65 && altRatio <= 0.92) score += 8;
    else if (altRatio < 0.45) score -= 12;
  }

  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const uniqueReasons = Array.from(new Set(rejectionReasons));
  return {
    score: clamped,
    rejected: uniqueReasons.length > 0 || clamped < 58,
    rejectionReasons: uniqueReasons,
    warnings: Array.from(new Set(warnings)),
    skeleton,
  };
}
