import type {
  CompositionPart,
  EngineTrace,
  GenerationMethod,
  GenerationProfile,
  LexicalRoot,
  LinguisticProfileId,
  N4Archetype,
  OriginBasis,
  PhonotacticSpec,
  SemanticConcept,
  StyleModifierId,
  StyleModifierSpec,
  SubcategoryProfile,
} from './types';
import { LINGUISTIC_PROFILES } from './linguisticProfiles';
import { selectLexicalRoots } from './lexicalRoots';
import { STYLE_MODIFIERS } from './styles';

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u', 'y', 'à', 'â', 'é', 'è', 'ê', 'î', 'ô', 'ù']);
const HARD_CONSONANTS = /[kgxzqbdvt]/i;
const SOFT_CONSONANTS = /[lmnrsfwvy]/i;

function pickWeighted<T>(items: Array<{ item: T; weight: number }>, rng: () => number): T {
  const valid = items.filter((x) => x.weight > 0);
  if (valid.length === 0) return items[0].item;
  const total = valid.reduce((s, x) => s + x.weight, 0);
  let r = rng() * total;
  for (const x of valid) {
    r -= x.weight;
    if (r <= 0) return x.item;
  }
  return valid[valid.length - 1].item;
}

function pick<T>(arr: T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function capitalize(word: string): string {
  if (!word) return word;
  return word.charAt(0).toUpperCase() + word.slice(1);
}

const HARSH_SEAMS = new Set([
  'rl', 'lr', 'dl', 'tl', 'dm', 'bm', 'km', 'gm', 'pm', 'tm', 'tn', 'dn',
  'bn', 'kn', 'gn', 'sr', 'zr', 'bp', 'pb', 'dt', 'td', 'kg', 'gk', 'bv',
  'vb', 'fv', 'vf', 'pf', 'fp', 'pz', 'bz', 'gz', 'kz', 'tz', 'dz', 'sz',
  'zs', 'xz', 'zx', 'wv', 'vw', 'cm', 'cn', 'cp', 'cb', 'cg', 'cd', 'cf',
]);

function smoothJoin(left: string, right: string): string {
  if (!left) return right;
  if (!right) return left;
  const l = left.toLowerCase();
  const r = right.toLowerCase();
  const lastChar = l[l.length - 1];
  const firstChar = r[0];

  // Collapse identical seam letters (prevents Viadiin, Saard, doubled consonant clashes)
  if (lastChar === firstChar) {
    return left + right.slice(1);
  }
  const seam = lastChar + firstChar;
  const linker = /[aou]/.test(l) ? 'o' : 'e';
  // Resolve harsh cross-syllable consonant collisions (e.g. Clar + Lum -> Clarelum avoided / smoothed)
  if (HARSH_SEAMS.has(seam)) {
    return left + linker + right;
  }
  // Avoid awkward 3-consonant clash at the morpheme seam by inserting a linking vowel
  const leftEndIsCons = !VOWELS.has(lastChar);
  const rightStartIsCons = !VOWELS.has(firstChar);
  const leftTwoCons = l.length >= 2 && !VOWELS.has(l[l.length - 2]) && leftEndIsCons;
  const rightTwoCons = r.length >= 2 && !VOWELS.has(r[1]) && rightStartIsCons;
  if ((leftTwoCons && rightStartIsCons) || (leftEndIsCons && rightTwoCons)) {
    return left + linker + right;
  }
  // Avoid awkward 3-vowel run or harsh hiatus across seam
  const leftTwoVow = l.length >= 2 && VOWELS.has(l[l.length - 2]) && VOWELS.has(lastChar);
  if (leftTwoVow && VOWELS.has(firstChar)) {
    return left.slice(0, -1) + right;
  }
  if (['aa', 'ii', 'uu', 'yy', 'uo', 'iu'].includes(seam)) {
    return left + right.slice(1);
  }
  return left + right;
}

function targetSyllableCount(
  spec: PhonotacticSpec,
  style: StyleModifierSpec,
  profile: GenerationProfile,
  length: 'short' | 'medium' | 'long',
  rng: () => number
): number {
  const lenMin = length === 'short' ? 2 : length === 'long' ? 2 : 2;
  const lenMax = length === 'short' ? 2 : length === 'long' ? 3 : 3;
  const shift = (profile.syllableShift || 0) * 0.35 + style.syllableShift * 0.3;
  const max = Math.max(lenMin, Math.min(lenMax, Math.round((spec.minSyllables + lenMax) / 2 + shift * 0.5)));
  if (lenMin === max) return lenMin;
  return rng() < (shift > 0.3 ? 0.6 : 0.38) ? max : lenMin;
}

function adjustedOnsetWeight(
  token: string,
  base: number,
  style: StyleModifierSpec,
  hardnessBias: number
): number {
  let w = base;
  const low = token.toLowerCase();
  if (style.favorOnsets?.includes(low)) w *= 1.85;
  if (style.dampenOnsets?.includes(low)) w *= 0.35;
  const effHardness = hardnessBias + style.hardnessShift * 0.7;
  if (effHardness > 0.35 && HARD_CONSONANTS.test(low)) w *= 1.45;
  if (effHardness < -0.35 && SOFT_CONSONANTS.test(low)) w *= 1.5;
  if (effHardness < -0.4 && HARD_CONSONANTS.test(low)) w *= 0.55;
  return Math.max(0.2, w);
}

function pickNucleusForHarmony(spec: PhonotacticSpec, priorVowels: string[], rng: () => number): string {
  const items = spec.nuclei.map((n) => {
    let w = n.weight;
    if (spec.useVowelHarmony && priorVowels.length > 0) {
      const last = priorVowels[priorVowels.length - 1];
      if (spec.frontVowels?.includes(last) && spec.frontVowels.some((fv) => n.token.includes(fv))) w *= 1.9;
      if (spec.backVowels?.includes(last) && spec.backVowels.some((bv) => n.token.includes(bv))) w *= 1.9;
    }
    return { item: n.token, weight: w };
  });
  return pickWeighted(items, rng);
}

function buildSyllable(
  spec: PhonotacticSpec,
  style: StyleModifierSpec,
  hardnessBias: number,
  priorVowels: string[],
  isFinal: boolean,
  rng: () => number
): string {
  // Prefer open CV syllables medially so names stay airy, crisp, and pronounceable
  const pattern = !isFinal
    ? (rng() < 0.72 ? 'CV' : pickWeighted(spec.patterns.map((p) => ({ item: p.pattern, weight: p.weight })), rng))
    : pickWeighted(spec.patterns.map((p) => ({ item: p.pattern, weight: p.weight })), rng);
  const onsetItems = spec.onsets
    .filter((o) => isFinal || o.token.length <= 2)
    .map((o) => ({
      item: o.token,
      weight: adjustedOnsetWeight(o.token, o.weight, style, hardnessBias),
    }));
  const codaItems = spec.codas.map((c) => ({
    item: c.token,
    weight: !isFinal && c.token === '' ? c.weight * 2.0 : isFinal && c.token === '' ? c.weight * 1.1 : c.weight,
  }));

  if (pattern === 'V') return pickNucleusForHarmony(spec, priorVowels, rng);
  if (pattern === 'VC') return pickNucleusForHarmony(spec, priorVowels, rng) + pickWeighted(codaItems, rng);
  if (pattern === 'CV') return pickWeighted(onsetItems, rng) + pickNucleusForHarmony(spec, priorVowels, rng);
  return pickWeighted(onsetItems, rng) + pickNucleusForHarmony(spec, priorVowels, rng) + pickWeighted(codaItems, rng);
}

function sanitizePhonotactics(raw: string, spec: PhonotacticSpec): string {
  let word = raw.toLowerCase();
  // Remove triple identical letters
  word = word.replace(/(.)\1{2,}/g, '$1$1');
  // Collapse unnatural doubled vowels (e.g. Viadiin -> Viadin, Saard -> Sard)
  word = word.replace(/([aiuy])\1+/g, '$1');
  // Avoid invalid initial clusters starting with doubled consonants
  word = word.replace(/^([bcdfghjklmnpqrstvwxz])\1/, '$1');
  // Map Japanese Hepburn exceptions naturally instead of injecting 'a' (ti->tai)
  if (spec.id === 'japanese') {
    word = word
      .replace(/si/g, 'shi')
      .replace(/ti/g, 'chi')
      .replace(/tu/g, 'tsu')
      .replace(/hu/g, 'fu');
  }
  // Ensure forbidden bigrams get gently resolved
  for (const bad of spec.forbiddenClusters) {
    if (bad.length >= 2 && word.includes(bad)) {
      word = word.replace(bad, bad[0] + 'a' + bad[bad.length - 1]);
    }
  }
  return capitalize(word);
}

function dedupeConcepts(list: SemanticConcept[]): SemanticConcept[] {
  return Array.from(new Set(list)).slice(0, 4);
}

export interface MethodContext {
  profile: GenerationProfile;
  subcategory?: SubcategoryProfile;
  n4Archetype?: N4Archetype;
  linguisticProfileId: LinguisticProfileId;
  styleId: StyleModifierId;
  concepts: SemanticConcept[];
  length: 'short' | 'medium' | 'long';
  genLanguage: string;
  descriptorsFr: string[];
  descriptorsEn: string[];
  epithetsFr: string[];
  epithetsEn: string[];
  contextualLabelsFr: string[];
  contextualLabelsEn: string[];
  rng: () => number;
}

/**
 * METHOD 1 — Linguistic Phonotactics
 * Constructs cohesive invented names strictly from weighted syllable rules,
 * vowel harmony, consonant hardness bias, and preferred endings.
 */
export function runLinguisticMethod(ctx: MethodContext): EngineTrace {
  const spec = LINGUISTIC_PROFILES[ctx.linguisticProfileId];
  const style = STYLE_MODIFIERS[ctx.styleId];
  const hardnessBias = ctx.profile.hardnessBias ?? 0;
  const sylCount = targetSyllableCount(spec, style, ctx.profile, ctx.length, ctx.rng);

  const parts: CompositionPart[] = [];
  const priorVowels: string[] = [];
  let word = '';

  for (let i = 0; i < sylCount; i++) {
    const isFinal = i === sylCount - 1;
    let syl = '';
    if (isFinal && ctx.rng() < 0.55) {
      const endPool = [
        ...(ctx.profile.preferredEndings || []),
        ...(style.preferredEndings || []),
        ...spec.preferredEndings,
      ];
      syl = pick(endPool, ctx.rng);
    } else {
      syl = buildSyllable(spec, style, hardnessBias, priorVowels, isFinal, ctx.rng);
    }
    const vMatch = syl.match(/[aeiouy]/);
    if (vMatch) priorVowels.push(vMatch[0]);

    const allowSep = spec.id === 'demonic' || spec.id === 'dark_fantasy';
    const useSep = allowSep && !isFinal && sylCount >= 2 && spec.separatorChance >= 0.04 && ctx.rng() < spec.separatorChance * 0.45;
    word = useSep && word ? `${word}'${syl}` : smoothJoin(word, syl);
    parts.push({
      token: syl,
      role: isFinal ? 'suffix' : 'syllable',
      basis: 'creative_fictional',
      sourceLabelFr: spec.labelFr,
      sourceLabelEn: spec.labelEn,
    });
  }

  const finalName = word.includes("'")
    ? word.split("'").map((p) => sanitizePhonotactics(p, spec)).join("'")
    : sanitizePhonotactics(word, spec);

  return {
    name: finalName,
    methodUsed: 'linguistic',
    linguisticProfile: ctx.linguisticProfileId,
    styleApplied: ctx.styleId,
    subcategory: ctx.subcategory,
    concepts: dedupeConcepts([...ctx.concepts, ...spec.defaultConcepts]),
    parts,
    originBasis: 'creative_fictional',
    originNoteFr: spec.inspirationFr,
    originNoteEn: spec.inspirationEn,
    contextualLabelsFr: ctx.contextualLabelsFr,
    contextualLabelsEn: ctx.contextualLabelsEn,
  };
}

/**
 * METHOD 2 — Semantic Concept Pairing
 * Pairs two roots chosen explicitly to satisfy the category/subcategory/style semantic concepts.
 */
export function runSemanticMethod(ctx: MethodContext): EngineTrace {
  const spec = LINGUISTIC_PROFILES[ctx.linguisticProfileId];
  const style = STYLE_MODIFIERS[ctx.styleId];
  const hardnessBias = (ctx.profile.hardnessBias ?? 0) + style.hardnessShift * 0.5;
  const effConcepts = dedupeConcepts([...ctx.concepts, ...style.conceptBoosts]);

  const prefixRoots = selectLexicalRoots({
    profile: ctx.linguisticProfileId,
    concepts: effConcepts,
    position: 'prefix',
    hardnessBias,
    preferredRoots: ctx.profile.preferredRoots,
  });
  const suffixRoots = selectLexicalRoots({
    profile: ctx.linguisticProfileId,
    concepts: effConcepts,
    position: 'suffix',
    hardnessBias,
    preferredRoots: ctx.profile.preferredRoots,
  });

  const shortPrefixes = prefixRoots.filter((r) => r.root.length <= (ctx.length === 'long' ? 6 : 5));
  const leftPool = shortPrefixes.length >= 6 ? shortPrefixes : prefixRoots;
  const left: LexicalRoot = pick(leftPool.slice(0, 14), ctx.rng);
  const diffSuffixes = suffixRoots.filter((r) => r.root.toLowerCase() !== left.root.toLowerCase() && left.root.length + r.root.length <= (ctx.length === 'long' ? 12 : 10));
  const right: LexicalRoot = pick((diffSuffixes.length > 0 ? diffSuffixes : suffixRoots.filter((r) => r.root.toLowerCase() !== left.root.toLowerCase())).slice(0, 12), ctx.rng);

  const rawJoined =
    ctx.length === 'long' && ctx.linguisticProfileId === 'eastern_myth'
      ? `${capitalize(left.root)}-${capitalize(right.root)}`
      : sanitizePhonotactics(smoothJoin(left.root, right.root), spec);

  const combinedBasis: OriginBasis =
    left.basis === 'documented' && right.basis === 'documented' ? 'documented' : 'creative_fictional';

  return {
    name: rawJoined,
    methodUsed: 'semantic',
    linguisticProfile: ctx.linguisticProfileId,
    styleApplied: ctx.styleId,
    subcategory: ctx.subcategory,
    concepts: dedupeConcepts([...left.concepts, ...right.concepts, ...effConcepts]),
    parts: [
      {
        token: capitalize(left.root),
        role: 'root',
        meaningFr: left.meaningFr,
        meaningEn: left.meaningEn,
        basis: left.basis,
        originDetail: left.originDetail,
        sourceLabelFr: left.sourceLabelFr,
        sourceLabelEn: left.sourceLabelEn,
      },
      {
        token: right.root.toLowerCase(),
        role: 'suffix',
        meaningFr: right.meaningFr,
        meaningEn: right.meaningEn,
        basis: right.basis,
        originDetail: right.originDetail,
        sourceLabelFr: right.sourceLabelFr,
        sourceLabelEn: right.sourceLabelEn,
      },
    ],
    originBasis: combinedBasis,
    originDetail:
      left.originDetail === 'documented_linguistic' && right.originDetail === 'documented_linguistic'
        ? 'documented_linguistic'
        : left.basis === 'documented' || right.basis === 'documented'
          ? 'phonetic_adaptation'
          : 'creative_fictional',
    originNoteFr:
      combinedBasis === 'documented'
        ? `Combinaison créative de racines attestées : ${left.sourceLabelFr} + ${right.sourceLabelFr}`
        : `Synthèse sémantique créative associant ${left.sourceLabelFr} et ${right.sourceLabelFr}`,
    originNoteEn:
      combinedBasis === 'documented'
        ? `Creative blend of attested roots: ${left.sourceLabelEn} + ${right.sourceLabelEn}`
        : `Creative semantic blend linking ${left.sourceLabelEn} and ${right.sourceLabelEn}`,
    contextualLabelsFr: ctx.contextualLabelsFr,
    contextualLabelsEn: ctx.contextualLabelsEn,
  };
}

/**
 * METHOD 3 — Etymological Synthesis
 * Prioritizes genuinely documented roots (Latin, Greek, Old Norse, Celtic, etc.)
 * combined with clean endings, keeping origin attribution strictly transparent.
 */
export function runEtymologicalMethod(ctx: MethodContext): EngineTrace {
  const spec = LINGUISTIC_PROFILES[ctx.linguisticProfileId];
  const style = STYLE_MODIFIERS[ctx.styleId];
  const hardnessBias = (ctx.profile.hardnessBias ?? 0) + style.hardnessShift * 0.4;
  const effConcepts = dedupeConcepts([...ctx.concepts, ...style.conceptBoosts]);

  const docRoots = selectLexicalRoots({
    profile: ctx.linguisticProfileId,
    concepts: effConcepts,
    position: 'prefix',
    hardnessBias,
    preferDocumented: true,
    preferredRoots: ctx.profile.preferredRoots,
  }).filter((r) => r.basis === 'documented');

  const docSuffixes = selectLexicalRoots({
    profile: ctx.linguisticProfileId,
    concepts: effConcepts,
    position: 'suffix',
    hardnessBias,
    preferDocumented: true,
  });

  const rootA = docRoots.length > 0 ? pick(docRoots.slice(0, 12), ctx.rng) : selectLexicalRoots({ profile: ctx.linguisticProfileId, concepts: effConcepts, position: 'prefix' })[0];
  const sufCandidates = docSuffixes.filter((s) => s.root.toLowerCase() !== rootA.root.toLowerCase());
  const rootB = pick(sufCandidates.slice(0, 10), ctx.rng);

  // Sometimes append an attested-looking bridge vowel for classic Latin/Greek cadence
  const rawName = sanitizePhonotactics(smoothJoin(rootA.root, rootB.root), spec);
  const allDoc = rootA.basis === 'documented' && rootB.basis === 'documented';

  return {
    name: rawName,
    methodUsed: 'etymological',
    linguisticProfile: ctx.linguisticProfileId,
    styleApplied: ctx.styleId,
    subcategory: ctx.subcategory,
    concepts: dedupeConcepts([...rootA.concepts, ...rootB.concepts]),
    parts: [
      {
        token: capitalize(rootA.root),
        role: 'root',
        meaningFr: rootA.meaningFr,
        meaningEn: rootA.meaningEn,
        basis: rootA.basis,
        originDetail: rootA.originDetail,
        sourceLabelFr: rootA.sourceLabelFr,
        sourceLabelEn: rootA.sourceLabelEn,
      },
      {
        token: rootB.root.toLowerCase(),
        role: 'suffix',
        meaningFr: rootB.meaningFr,
        meaningEn: rootB.meaningEn,
        basis: rootB.basis,
        originDetail: rootB.originDetail,
        sourceLabelFr: rootB.sourceLabelFr,
        sourceLabelEn: rootB.sourceLabelEn,
      },
    ],
    originBasis: allDoc ? 'documented' : 'creative_fictional',
    originDetail: allDoc ? 'documented_linguistic' : 'phonetic_adaptation',
    originNoteFr: `Racines de départ : ${rootA.sourceLabelFr} (« ${rootA.meaningFr} ») + ${rootB.sourceLabelFr} (« ${rootB.meaningFr} »). La forme composée est une création originale.`,
    originNoteEn: `Source roots: ${rootA.sourceLabelEn} ("${rootA.meaningEn}") + ${rootB.sourceLabelEn} ("${rootB.meaningEn}"). The composed name is an original coinage.`,
    contextualLabelsFr: ctx.contextualLabelsFr,
    contextualLabelsEn: ctx.contextualLabelsEn,
  };
}

/**
 * METHOD 4 — Compositional Structures
 * Uses explicit multi-part templates: core name + epithet, descriptor + core,
 * two-root compounds, or dynastic titles respecting language (FR / EN).
 */
export function runCompositionalMethod(ctx: MethodContext): EngineTrace {
  const style = STYLE_MODIFIERS[ctx.styleId];
  const isFr = ctx.genLanguage === 'fr' || ctx.genLanguage === 'auto';
  const pattern = ctx.n4Archetype?.pattern;
  const baseCtx: MethodContext = pattern === 'compact_mark'
    ? { ...ctx, length: 'short', profile: { ...ctx.profile, allowEpithets: false, syllableShift: -1.1 } }
    : ctx;
  const baseTrace = ctx.rng() < 0.55 ? runSemanticMethod(baseCtx) : runLinguisticMethod(baseCtx);

  if (pattern === 'compact_mark' || pattern === 'single_core') {
    return {
      ...baseTrace,
      name: baseTrace.name.split(/\s+/)[0] || baseTrace.name,
      methodUsed: 'compositional',
      templateId: pattern,
    };
  }

  const allowEpithet =
    (pattern === 'core_epithet' || (ctx.profile.allowEpithets && ctx.length !== 'short' && style.epithetChanceDelta > -0.5)) &&
    (ctx.epithetsFr.length > 0 || ctx.epithetsEn.length > 0);
  const allowDescriptor =
    (pattern === 'descriptor_core' || ctx.length !== 'short') &&
    (ctx.descriptorsFr.length > 0 || ctx.descriptorsEn.length > 0);

  const useEpithet =
    pattern === 'core_epithet'
      ? allowEpithet
      : pattern === 'descriptor_core' || pattern === 'compound_pair'
        ? false
        : allowEpithet && ctx.rng() < Math.min(0.85, Math.max(0.18, 0.42 + style.epithetChanceDelta));
  const useDescriptor =
    pattern === 'descriptor_core'
      ? allowDescriptor
      : pattern === 'compound_pair'
        ? false
        : !useEpithet && allowDescriptor && ctx.rng() < 0.55;

  const parts: CompositionPart[] = [...baseTrace.parts];
  let finalName = baseTrace.name;
  let templateId = 'core_only';

  if (useEpithet) {
    const pool = isFr
      ? (ctx.epithetsFr.length ? ctx.epithetsFr : ctx.epithetsEn)
      : (ctx.epithetsEn.length ? ctx.epithetsEn : ctx.epithetsFr);
    if (pool.length > 0) {
      const ep = pick(pool, ctx.rng);
      finalName = `${baseTrace.name} ${ep}`;
      templateId = 'core_epithet';
      parts.push({
        token: ep,
        role: 'epithet',
        meaningFr: isFr ? `épithète « ${ep} »` : undefined,
        meaningEn: !isFr ? `epithet "${ep}"` : undefined,
        basis: 'creative_fictional',
      });
    }
  } else if (useDescriptor) {
    const pool = isFr
      ? (ctx.descriptorsFr.length ? ctx.descriptorsFr : ctx.descriptorsEn)
      : (ctx.descriptorsEn.length ? ctx.descriptorsEn : ctx.descriptorsFr);
    if (pool.length > 0) {
      const desc = pick(pool, ctx.rng);
      const connector = isFr
        ? /^[aeiouyéèêîôh]/i.test(baseTrace.name) ? "d’" : 'de '
        : 'of ';
      finalName = `${desc} ${connector}${baseTrace.name}`;
      templateId = 'descriptor_core';
      parts.unshift(
        { token: desc, role: 'descriptor', basis: 'creative_fictional' },
        { token: connector.trim(), role: 'connector', basis: 'creative_fictional' }
      );
    }
  } else if ((pattern === 'compound_pair' || ctx.length === 'long') && !baseTrace.name.includes(' ')) {
    // Clean second compound root without forced repetitive articles
    const second = runLinguisticMethod({ ...ctx, length: 'short' });
    if (second.name.toLowerCase() !== baseTrace.name.toLowerCase()) {
      finalName = `${baseTrace.name} ${second.name}`;
      templateId = pattern === 'compound_pair' ? 'compound_pair' : 'core_compound';
      parts.push({ token: second.name, role: 'root', basis: 'creative_fictional' });
    }
  }

  return {
    ...baseTrace,
    name: finalName,
    methodUsed: 'compositional',
    parts,
    templateId,
  };
}

/**
 * METHOD 5 — Weighted Procedural Generator
 * High-entropy pattern builder mixing primary & secondary linguistic profiles
 * with controlled consonant/vowel alternation for maximal anti-homogeneity.
 */
export function runProceduralMethod(ctx: MethodContext): EngineTrace {
  const secondary = ctx.profile.secondaryProfiles?.length
    ? pick(ctx.profile.secondaryProfiles, ctx.rng)
    : ctx.linguisticProfileId;
  const specA = LINGUISTIC_PROFILES[ctx.linguisticProfileId];
  const specB = LINGUISTIC_PROFILES[secondary];
  const style = STYLE_MODIFIERS[ctx.styleId];
  const hardnessBias = ctx.profile.hardnessBias ?? 0;
  const count = targetSyllableCount(specA, style, ctx.profile, ctx.length, ctx.rng);

  let word = '';
  const priorVowels: string[] = [];
  const parts: CompositionPart[] = [];

  const strictCulturalPrimary = specA.id === 'eastern_myth' || specA.id === 'japanese';
  for (let i = 0; i < count; i++) {
    // Keep eastern_myth & japanese procedurally pure to avoid off-profile leaks (e.g. Chato/Hashe)
    const activeSpec = !strictCulturalPrimary && i % 2 === 1 && ctx.rng() < 0.4 ? specB : specA;
    const isFinal = i === count - 1;
    let syl = buildSyllable(activeSpec, style, hardnessBias, priorVowels, isFinal, ctx.rng);
    if (isFinal && ctx.rng() < 0.4) {
      syl = pick(activeSpec.preferredEndings, ctx.rng);
    }
    if (specA.forbiddenClusters.some((bad) => bad.length >= 2 && syl.toLowerCase().includes(bad))) {
      syl = isFinal ? pick(specA.preferredEndings, ctx.rng) : buildSyllable(specA, style, hardnessBias, priorVowels, isFinal, ctx.rng);
    }
    const vm = syl.match(/[aeiouy]/);
    if (vm) priorVowels.push(vm[0]);
    word = smoothJoin(word, syl);
    parts.push({
      token: syl,
      role: isFinal ? 'suffix' : 'syllable',
      basis: 'creative_fictional',
      originDetail: 'creative_fictional',
      sourceLabelFr: activeSpec.labelFr,
      sourceLabelEn: activeSpec.labelEn,
    });
  }

  const finalName = sanitizePhonotactics(word, specA);
  return {
    name: finalName,
    methodUsed: 'procedural',
    linguisticProfile: ctx.linguisticProfileId,
    styleApplied: ctx.styleId,
    subcategory: ctx.subcategory,
    concepts: dedupeConcepts([...ctx.concepts, ...specA.defaultConcepts]),
    parts,
    originBasis: 'creative_fictional',
    originNoteFr: `Création procédurale phonotactique (${specA.labelFr}${secondary !== ctx.linguisticProfileId ? ` × ${specB.labelFr}` : ''})`,
    originNoteEn: `Phonotactic procedural coinage (${specA.labelEn}${secondary !== ctx.linguisticProfileId ? ` × ${specB.labelEn}` : ''})`,
    contextualLabelsFr: ctx.contextualLabelsFr,
    contextualLabelsEn: ctx.contextualLabelsEn,
  };
}

/**
 * METHOD 6 — Intelligent Hybrid Selector
 * Combines category profile method weights with active style modifier weights
 * to dynamically choose the best construction algorithm for each candidate.
 */
export function selectHybridMethod(
  profile: GenerationProfile,
  style: StyleModifierSpec,
  rng: () => number
): Exclude<GenerationMethod, 'hybrid'> {
  const candidates: Exclude<GenerationMethod, 'hybrid'>[] = [
    'linguistic',
    'semantic',
    'etymological',
    'compositional',
    'procedural',
  ];
  const weighted = candidates.map((m) => {
    const baseW = profile.methodWeights[m] ?? 0.15;
    const styleW = style.methodWeights[m] ?? 0.2;
    return { item: m, weight: Math.max(0.02, baseW * 0.65 + styleW * 0.35) };
  });
  return pickWeighted(weighted, rng);
}

export function runGenerationMethod(
  method: GenerationMethod,
  ctx: MethodContext
): EngineTrace {
  const style = STYLE_MODIFIERS[ctx.styleId];
  const arch = ctx.n4Archetype;
  const effCtx: MethodContext = arch
    ? {
        ...ctx,
        length: arch.pattern === 'compact_mark' ? 'short' : ctx.length,
        profile: {
          ...ctx.profile,
          syllableShift: (ctx.profile.syllableShift ?? 0) + (arch.syllableShift ?? 0),
          hardnessBias: Math.max(-1, Math.min(1, (ctx.profile.hardnessBias ?? 0) + (arch.hardnessShift ?? 0))),
          allowEpithets: arch.pattern === 'compact_mark' || arch.pattern === 'single_core' ? false : ctx.profile.allowEpithets,
        },
      }
    : ctx;

  // Enforce structural multi-word archetypes reliably via compositional mode
  let effective: Exclude<GenerationMethod, 'hybrid'>;
  if (arch && (arch.pattern === 'core_epithet' || arch.pattern === 'descriptor_core' || arch.pattern === 'compound_pair')) {
    effective = 'compositional';
  } else if (arch?.methodBias && arch.methodBias !== 'hybrid') {
    effective = method === 'hybrid' ? arch.methodBias : method;
  } else {
    effective = method === 'hybrid' ? selectHybridMethod(effCtx.profile, style, effCtx.rng) : method;
  }

  let trace: EngineTrace;
  switch (effective) {
    case 'linguistic':
      trace = runLinguisticMethod(effCtx);
      break;
    case 'semantic':
      trace = runSemanticMethod(effCtx);
      break;
    case 'etymological':
      trace = runEtymologicalMethod(effCtx);
      break;
    case 'compositional':
      trace = runCompositionalMethod(effCtx);
      break;
    case 'procedural':
    default:
      trace = runProceduralMethod(effCtx);
      break;
  }

  if (!arch) return trace;
  return {
    ...trace,
    n4ArchetypeId: arch.id,
    n4ArchetypeLabelFr: arch.labelFr,
    n4ArchetypeLabelEn: arch.labelEn,
  };
}
