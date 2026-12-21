/**
 * True syllable segmentation & pronunciation formatter.
 * Replaces the legacy naive split-in-half formatter ([au-REL]) with an
 * onset-nucleus-coda aware syllabifier for Latin scripts and clean token spacing for others.
 */

const LATIN_VOWEL_RE = /[aeiouyàâäéèêëîïôöùûüÿāēīōūæœ]/i;
const DIGRAPH_ONSETS = new Set([
  'bl', 'br', 'ch', 'cl', 'cr', 'dr', 'fl', 'fr', 'gh', 'gl', 'gr', 'kh', 'kn',
  'kr', 'ph', 'pl', 'pr', 'qu', 'rh', 'sc', 'sh', 'sk', 'sl', 'sm', 'sn', 'sp',
  'st', 'sv', 'sw', 'th', 'tr', 'tw', 'vl', 'vr', 'wh', 'wr', 'zh',
]);
const NON_LATIN_SCRIPT_RE = /[\u0400-\u04FF\u0600-\u06FF\u0590-\u05FF\u0900-\u097F\u0980-\u09FF\u0E00-\u0E7F\u3040-\u30FF\u3400-\u9FFF\uAC00-\uD7AF\u0370-\u03FF]/;

function isVowel(ch: string): boolean {
  return LATIN_VOWEL_RE.test(ch);
}

/**
 * Splits a single Latin word into natural orthographic syllables using
 * Maximal Onset Principle.
 */
export function splitWordIntoSyllables(word: string): string[] {
  const clean = word.trim();
  if (clean.length <= 2) return clean ? [clean] : [];
  if (NON_LATIN_SCRIPT_RE.test(clean)) return [clean];

  // Collect vowel cluster nuclei indices [start, endExclusive]
  const nuclei: Array<[number, number]> = [];
  let i = 0;
  while (i < clean.length) {
    if (isVowel(clean[i])) {
      const start = i;
      while (i < clean.length && isVowel(clean[i])) i++;
      // Split rare 3+ vowel runs so diphthongs stay at max 2 vowels
      if (i - start > 2) {
        nuclei.push([start, start + 2]);
        nuclei.push([start + 2, i]);
      } else {
        // Common hiatus pairs split cleanly (e.g. "i-o" in some endings is kept short if word is small)
        const pair = clean.slice(start, i).toLowerCase();
        if (pair === 'io' && clean.length >= 6 && start > 0 && i === clean.length - 1) {
          nuclei.push([start, start + 1]);
          nuclei.push([start + 1, i]);
        } else {
          nuclei.push([start, i]);
        }
      }
    } else {
      i++;
    }
  }

  if (nuclei.length <= 1) return [clean];

  // Place syllable boundaries between consecutive vowel nuclei
  const splits: number[] = [0];
  for (let n = 0; n < nuclei.length - 1; n++) {
    const cStart = nuclei[n][1];
    const cEnd = nuclei[n + 1][0];
    const clusterLen = cEnd - cStart;
    if (clusterLen <= 0) {
      splits.push(cEnd);
    } else if (clusterLen === 1) {
      // Single consonant goes to next onset: V-CV
      splits.push(cStart);
    } else if (clusterLen === 2) {
      const cluster = clean.slice(cStart, cEnd).toLowerCase();
      if (DIGRAPH_ONSETS.has(cluster)) {
        splits.push(cStart);
      } else {
        splits.push(cStart + 1);
      }
    } else {
      // 3+ consonants: keep valid 2-char onset on right if possible
      const rightTwo = clean.slice(cEnd - 2, cEnd).toLowerCase();
      splits.push(DIGRAPH_ONSETS.has(rightTwo) ? cEnd - 2 : cEnd - 1);
    }
  }
  splits.push(clean.length);

  const syllables: string[] = [];
  for (let s = 0; s < splits.length - 1; s++) {
    const part = clean.slice(splits[s], splits[s + 1]);
    if (part) syllables.push(part);
  }

  // Merge lone silent final consonant fragment if one somehow formed
  if (syllables.length > 1 && !syllables[syllables.length - 1].split('').some(isVowel)) {
    const last = syllables.pop()!;
    syllables[syllables.length - 1] += last;
  }

  return syllables;
}

/**
 * Splits a full multi-word name into syllable tokens across words.
 */
export function segmentNameSyllables(name: string): string[] {
  const words = name.trim().split(/[\s\-’']+/).filter(Boolean);
  const out: string[] = [];
  for (const w of words) {
    out.push(...splitWordIntoSyllables(w));
  }
  return out;
}

/**
 * Produces a readable pronunciation guide with light stress marking on the
 * primary syllable (penultimate heuristic for 3+ syllables, initial for 2 syllables).
 */
export function formatPronunciationGuide(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return '';
  if (NON_LATIN_SCRIPT_RE.test(trimmed)) {
    return `[${trimmed}]`;
  }

  const wordGuides = trimmed.split(/\s+/).filter(Boolean).map((word) => {
    const segments = word.split(/([-’'])/);
    const out: string[] = [];
    for (const seg of segments) {
      if (!seg) continue;
      if (seg === '-' || seg === "'" || seg === '’') {
        out.push('·');
        continue;
      }
      const syls = splitWordIntoSyllables(seg);
      if (syls.length <= 1) {
        out.push(seg.toLowerCase());
      } else {
        // Skip stressing tiny French/English grammatical particles
        const lower = seg.toLowerCase();
        if (['de', 'du', 'des', 'le', 'la', 'les', 'of', 'the', 'von', 'van'].includes(lower)) {
          out.push(lower);
          continue;
        }
        const stressIdx = syls.length >= 3 ? syls.length - 2 : 0;
        out.push(
          syls
            .map((s, idx) => (idx === stressIdx ? s.toUpperCase() : s.toLowerCase()))
            .join('-')
        );
      }
    }
    return out.join('');
  });

  return `[${wordGuides.join(' ')}]`;
}
