import type { CatalogCategory } from '../../data/catalog/catalogTypes';
import { FAMILY_PROFILES_40 } from './familyProfiles40';
import { getNativeLanguagePack, normalizeCatalogLocale } from './nativeLanguages';
import { FACETS_BY_ID, compileCategoryRule, hash32 } from './ruleCompiler';
import type {
  CatalogGeneratedItem,
  CatalogGenerationBatch,
  CatalogGenerationOptions,
  CatalogLengthPreset,
  CatalogToneStyle,
  EntityArchetype,
  NativeLanguagePack,
  OfficialLocale16,
} from './types';

/**
 * Category-owned global uniqueness registry per locale.
 * Prevents two different generators from ever emitting the exact same normalized name,
 * while keeping seeded reproducibility intact for the owning generator.
 */
const globalClaimedByLocale = new Map<OfficialLocale16, Map<string, string>>();

function getLocaleClaimMap(locale: OfficialLocale16): Map<string, string> {
  let map = globalClaimedByLocale.get(locale);
  if (!map) {
    map = new Map<string, string>();
    globalClaimedByLocale.set(locale, map);
  }
  return map;
}

export function resetGlobalNameRegistry(): void {
  globalClaimedByLocale.clear();
}

/** Fast deterministic seeded PRNG (Mulberry32). */
function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length) % arr.length];
}

function buildCoinedStem(pack: NativeLanguagePack, rng: () => number, length: CatalogLengthPreset): string {
  const syllCount = length === 'short' ? 2 : length === 'long' ? 3 : rng() < 0.45 ? 2 : 3;
  let out = '';
  for (let i = 0; i < syllCount; i++) {
    const o = pick(pack.syllableOnsets, rng);
    if (pack.scriptFamily === 'CJK' || pack.scriptFamily === 'Hangul') {
      out += i === 0 ? o : pick(pack.syllableNuclei, rng);
    } else if (pack.scriptFamily === 'Arabic') {
      out += o + (i === syllCount - 1 ? pick(pack.syllableCodas, rng) : '');
    } else if (pack.scriptFamily === 'Devanagari') {
      out += o + (i === syllCount - 1 ? pick(pack.syllableCodas, rng) : '');
    } else {
      const n = pick(pack.syllableNuclei, rng);
      const c = i === syllCount - 1 ? pick(pack.syllableCodas, rng) : rng() < 0.25 ? pick(pack.syllableCodas, rng) : '';
      out += i === 0 ? o + n + c : o.toLowerCase() + n + c;
    }
  }
  if (pack.scriptFamily === 'Latin' || pack.scriptFamily === 'Cyrillic') {
    out = out.charAt(0).toUpperCase() + out.slice(1).toLowerCase();
  }
  return out;
}

function getDisclosure(locale: OfficialLocale16, basis: 'creative_fictional' | 'inspired_fictional'): string {
  const map: Record<OfficialLocale16, { c: string; i: string }> = {
    en: {
      c: 'Original fictional creation generated using native naming conventions.',
      i: 'Creative creation inspired by the theme/tradition — not an attested historical record.',
    },
    fr: {
      c: 'Création originale fictive générée selon les conventions de cette langue.',
      i: 'Création inspirée de la tradition/thématique — non attestée comme forme historique réelle.',
    },
    es: {
      c: 'Creación original ficticia generada con convenciones propias del idioma.',
      i: 'Creación inspirada en la tradición/temática — no es un registro histórico documentado.',
    },
    de: {
      c: 'Originelle fiktive Schöpfung nach natürlichen Namensregeln der Sprache.',
      i: 'Kreative Neuschöpfung, inspiriert von der Tradition — kein historischer Beleg.',
    },
    pt: {
      c: 'Criação original fictícia gerada com convenções próprias do idioma.',
      i: 'Criação inspirada na tradição/temática — não é um registo histórico comprovado.',
    },
    ja: {
      c: '日本語の自然な命名習慣に基づいて生成されたオリジナル創作名です。',
      i: '伝統・着想をもとにした創作名であり、実在の歴史的記録ではありません。',
    },
    'zh-CN': {
      c: '基于简体中文构词与命名习惯生成的原创虚构名称。',
      i: '受相关文化与主题启发的创意命名，并非史实记载。',
    },
    ko: {
      c: '한국어 조어와 작명 관습에 기반해 생성된 창작 이름입니다.',
      i: '전통·주제에서 영감을 받은 창작명이며 실제 역사 기록이 아닙니다.',
    },
    ar: {
      c: 'ابتكار إبداعي أصيل وفق تراكيب وقواعد التسمية العربية الطبيعية.',
      i: 'صياغة إبداعية مستلهمة من الموضوع وليست توثيقاً تاريخياً.',
    },
    ru: {
      c: 'Оригинальное вымышленное имя по естественным правилам русского словообразования.',
      i: 'Творческая стилизация по мотивам традиции — не является историческим фактом.',
    },
    it: {
      c: 'Creazione originale fittizia generata secondo le convenzioni della lingua.',
      i: 'Creazione ispirata alla tradizione/tematica — non è un dato storico attestato.',
    },
    hi: {
      c: 'हिन्दी की स्वाभाविक नाम-रचना परंपरा पर आधारित मौलिक काल्पनिक नाम।',
      i: 'परंपरा और विषय से प्रेरित रचनात्मक नाम — यह ऐतिहासिक प्रमाण नहीं है।',
    },
    tr: {
      c: 'Türkçe adlandırma kurallarına göre üretilmiş özgün kurgu ad.',
      i: 'Gelenek ve temadan esinlenmiş yaratıcı ad; tarihî belge değildir.',
    },
    pl: {
      c: 'Oryginalna nazwa fikcyjna stworzona według naturalnych zasad języka polskiego.',
      i: 'Twórcza inspiracja tradycją lub tematyką — nie jest poświadczonym faktem historycznym.',
    },
    nl: {
      c: 'Originele fictieve creatie volgens natuurlijke Nederlandse naamconventies.',
      i: 'Creatieve inspiratie op de traditie/thematiek — geen historisch document.',
    },
    id: {
      c: 'Kreasi fiktif orisinal berdasarkan kaidah penamaan alami bahasa Indonesia.',
      i: 'Kreasi yang terinspirasi tradisi/tema — bukan catatan sejarah otentik.',
    },
  };
  const entry = map[locale] || map.en;
  return basis === 'inspired_fictional' ? entry.i : entry.c;
}

function classifyMethod(tpl: string, usedCoinage: boolean): CatalogGeneratedItem['method'] {
  if (usedCoinage) return 'coined_hybrid';
  if (tpl.includes('{first}') || tpl.includes('{fam}')) return 'persona';
  if (tpl.includes('{of}') || tpl.includes('の') || tpl.includes('之') || tpl.includes('의')) return 'possessive';
  if (tpl.includes('{epithet}')) return 'epithet';
  return 'compound';
}

function sanitizeKey(name: string): string {
  return name.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
}

function isValidCandidate(
  candidate: string,
  pack: NativeLanguagePack,
  lengthPreset: CatalogLengthPreset,
  minBonus: number,
  maxBonus: number
): { ok: boolean; reason: 'script' | 'constraint' | null } {
  if (!candidate) return { ok: false, reason: 'constraint' };
  const [rawMin, rawMax] = pack.lengthBounds[lengthPreset];
  const minLen = Math.max(2, rawMin - (minBonus > 0 ? 0 : 0));
  const maxLen = rawMax + maxBonus;
  if (candidate.length < minLen || candidate.length > maxLen) {
    return { ok: false, reason: 'constraint' };
  }
  if (candidate.includes('{') || candidate.includes('}')) {
    return { ok: false, reason: 'constraint' };
  }
  for (const bad of pack.forbiddenSubstrings) {
    if (bad && candidate.includes(bad)) {
      return { ok: false, reason: 'constraint' };
    }
  }
  if (pack.scriptValidationRegex && !pack.scriptValidationRegex.test(candidate)) {
    return { ok: false, reason: 'script' };
  }
  // Guard against stray Latin placeholders leaking into non-Latin scripts
  if (pack.scriptFamily !== 'Latin' && /[A-Za-z]{2,}/.test(candidate)) {
    return { ok: false, reason: 'script' };
  }
  return { ok: true, reason: null };
}

function renderTemplate(
  tpl: string,
  tokens: Record<string, string>,
  pack: NativeLanguagePack
): string {
  let out = tpl.replace(/\{([a-zA-Z]+)\}/g, (_match, key: string) => {
    return tokens[key] ?? '';
  });
  // Clean doubled identical characters in CJK compounds (e.g. 火火獣 -> 火獣)
  if (pack.scriptFamily === 'CJK') {
    out = out.replace(/([\u3400-\u9fff])\1+/g, '$1');
  }
  out = pack.postProcess(out);
  return out;
}

/**
 * Generates authentic, deterministic, duplicate-free names for ANY of the 3,500
 * NameForge catalog categories across ALL 16 official languages.
 */
export function generateForCatalogCategory(
  category: CatalogCategory,
  options: CatalogGenerationOptions
): CatalogGenerationBatch {
  const locale = normalizeCatalogLocale(options.locale);
  const pack = getNativeLanguagePack(locale);
  const rule = compileCategoryRule(category);
  const fam = FAMILY_PROFILES_40[category.family];

  const quantity = Math.max(1, Math.min(36, options.quantity ?? 12));
  const length: CatalogLengthPreset = options.length ?? 'medium';
  const style: CatalogToneStyle = options.style ?? rule.tone;
  const userSeed = options.seed ?? 1337;
  // Combine category salt + locale hash + style/length/keyword + user seed for complete isolation
  const combinedSeed =
    (rule.seedSalt ^
      hash32(`${locale}|${style}|${length}|${(options.keyword || '').trim().toLowerCase()}`) ^
      Math.imul(userSeed >>> 0, 2654435761)) >>>
    0;

  const rng = createRng(combinedSeed);

  // Merge localized lexical pools from the category's matched facets + family suffix bias
  const roots: string[] = [];
  const mods: string[] = [];
  const prefixes: string[] = [];
  const suffixes: string[] = [];
  const primaryFacetIds = rule.facetIds;

  for (let i = 0; i < primaryFacetIds.length; i++) {
    const facet = FACETS_BY_ID[primaryFacetIds[i]];
    if (!facet) continue;
    const lex = facet.locales[locale];
    if (!lex) continue;
    // Higher weight (repeated once) for the #1 most specific matched facet
    const weight = i === 0 ? 2 : 1;
    for (let w = 0; w < weight; w++) {
      roots.push(...lex.roots);
      mods.push(...lex.mods);
      prefixes.push(...lex.prefixes);
      suffixes.push(...lex.suffixes);
    }
  }

  // Add family-specific suffix bias so sibling categories across families feel unmistakably distinct
  const famBias = fam.familySuffixBias[locale];
  if (famBias && famBias.length > 0) {
    suffixes.push(...famBias);
  }

  const archLex = pack.archetypes[rule.archetype] ?? pack.archetypes.concept;
  const secArchLex = pack.archetypes[rule.secondaryArchetype] ?? pack.archetypes.concept;
  const tonePool = pack.toneMods[style] ?? pack.toneMods.balanced;
  const allSuffixes = [...suffixes, ...archLex.suffixes];
  const allPrefixes = [...prefixes, ...archLex.prefixes];

  // Filter out empty or identical fallbacks
  const safeRoots = roots.length > 0 ? roots : archLex.nouns;
  const safeMods = mods.length > 0 ? mods : tonePool;

  const keywordClean = (options.keyword || '').trim();
  const keywordFitsScript =
    keywordClean.length >= 2 &&
    (pack.scriptFamily === 'Latin' ||
      (pack.scriptValidationRegex ? pack.scriptValidationRegex.test(keywordClean) : true));

  const seen = new Set<string>((options.exclude || []).map(sanitizeKey));
  const preventGlobalDuplicates = options.preventGlobalDuplicates !== false;
  const globalClaims = preventGlobalDuplicates ? getLocaleClaimMap(locale) : null;
  const headUsage = new Map<string, number>();

  const isClaimedByOther = (key: string): boolean => {
    if (!globalClaims) return false;
    const owner = globalClaims.get(key);
    return Boolean(owner && owner !== category.id);
  };

  const claimKey = (key: string): void => {
    if (globalClaims && !globalClaims.has(key)) {
      globalClaims.set(key, category.id);
    }
  };

  const nonModernPersonaFamilies = new Set([
    'fantasy-high',
    'mythology',
    'fantastic-creatures',
    'dragons',
    'anime-manga',
    'scifi-punk',
    'space-cosmos',
    'rpg-tabletop',
    'horror-gothic',
    'magic-arcane',
    'kingdoms-polities',
    'warriors-combat',
    'peoples-races',
    'pirates-oceans',
    'clans-organizations',
  ]);
  const preferCoinedPersona = nonModernPersonaFamilies.has(category.family);

  const items: CatalogGeneratedItem[] = [];
  let attempts = 0;
  let duplicatesRejected = 0;
  let scriptRejected = 0;
  let constraintRejected = 0;
  const maxAttempts = quantity * 28;

  const originBasis: 'creative_fictional' | 'inspired_fictional' = rule.requiresOriginDisclosure
    ? 'inspired_fictional'
    : 'creative_fictional';

  // Deterministic per-category offset so sibling categories walk lexical pools out of phase
  const catOffset = (rule.seedSalt >>> 3) & 0xffff;
  const safePick = <T,>(arr: readonly T[], saltShift = 0): T => {
    if (rng() < 0.72) {
      return arr[Math.floor(rng() * arr.length) % arr.length];
    }
    return arr[(catOffset + attempts * (3 + saltShift) + Math.floor(rng() * arr.length)) % arr.length];
  };

  while (items.length < quantity && attempts < maxAttempts) {
    attempts++;

    // Blend primary archetype (75%) and secondary archetype (25%) for richer variety
    const useSecondary = attempts > 2 && rng() < 0.25;
    const activeArch: EntityArchetype = useSecondary ? rule.secondaryArchetype : rule.archetype;
    const activeLex = useSecondary ? secArchLex : archLex;
    const tplSet = pack.templates[activeArch][length];
    const tplIndex = (Math.floor(rng() * tplSet.length) + rule.templateOffset + attempts) % tplSet.length;
    const tpl = tplSet[tplIndex];

    const useCoinage =
      (rule.allowCoinage || duplicatesRejected > 2 || attempts > quantity * 6) &&
      attempts > 1 &&
      pack.scriptFamily !== 'Devanagari' &&
      (tpl.includes('{root}{suf}') || tpl.includes('{pre}{root}') || duplicatesRejected > 3) &&
      rng() < (duplicatesRejected > 3 ? 0.55 : 0.34);

    let rootToken = useCoinage ? buildCoinedStem(pack, rng, length) : safePick(safeRoots, 1);
    if (keywordFitsScript && rng() < 0.35 && !useCoinage) {
      rootToken = keywordClean;
    }

    let root2 = safePick(safeRoots, 2);
    if (root2 === rootToken && safeRoots.length > 1) {
      root2 = safeRoots[(safeRoots.indexOf(rootToken) + 1 + Math.floor(rng() * (safeRoots.length - 1))) % safeRoots.length];
    }

    // Strongly honor the selected style/tone so switching Style noticeably transforms output
    const modToken = rng() < 0.65 ? safePick(tonePool, 3) : safePick(safeMods, 3);
    const toneToken = safePick(tonePool, 5);
    const nounToken = safePick(activeLex.nouns, 7);
    const epToken = safePick(activeLex.epithets, 11);
    const preToken = safePick(allPrefixes, 13);
    const sufToken = safePick(allSuffixes, 17);
    const firstToken =
      preferCoinedPersona || duplicatesRejected > 1
        ? pack.scriptFamily === 'Devanagari'
          ? safePick(safeRoots, 19)
          : buildCoinedStem(pack, rng, length === 'long' ? 'medium' : 'short')
        : safePick(pack.personFirst, 19);
    const famToken =
      preferCoinedPersona && rng() < 0.7
        ? pack.scriptFamily === 'CJK' || pack.scriptFamily === 'Hangul'
          ? `${safePick(safeRoots, 23)}`
          : pack.postProcess(`${safePick(allPrefixes, 23)}${safePick(allSuffixes, 29)}`)
        : safePick(pack.personFamily, 23);

    const candidate = renderTemplate(
      tpl,
      {
        root: rootToken,
        root2,
        mod: modToken,
        tone: toneToken,
        noun: nounToken,
        epithet: epToken,
        pre: preToken,
        suf: sufToken,
        first: firstToken,
        fam: famToken,
        of: pack.connectors.of,
        and: pack.connectors.and,
        the: pack.connectors.the,
        from: pack.connectors.from,
      },
      pack
    );

    const check = isValidCandidate(candidate, pack, length, rule.minLengthBonus, rule.maxLengthBonus);
    if (!check.ok) {
      if (check.reason === 'script') scriptRejected++;
      else constraintRejected++;
      continue;
    }

    const key = sanitizeKey(candidate);
    if (seen.has(key) || isClaimedByOther(key)) {
      duplicatesRejected++;
      continue;
    }

    // Soft diversity guard: prevent one leading token from dominating a batch
    const headKey = sanitizeKey(candidate.split(/[\s·\-]/)[0]).slice(0, 4);
    const maxHeadRepeats = attempts < quantity * 10 ? 2 : 4;
    if (headKey && (headUsage.get(headKey) || 0) >= maxHeadRepeats) {
      continue;
    }

    // Avoid repeating the same word anywhere in a multi-word name
    const words = candidate.split(/[\s·\-:]+/).map((w) => sanitizeKey(w)).filter((w) => w.length >= 2);
    if (words.length >= 2) {
      const wSet = new Set(words);
      if (wSet.size < words.length) {
        constraintRejected++;
        continue;
      }
    }

    seen.add(key);
    claimKey(key);
    headUsage.set(headKey, (headUsage.get(headKey) || 0) + 1);

    items.push({
      name: candidate,
      categoryId: category.id,
      locale,
      archetype: activeArch,
      templateId: `${activeArch}:${length}:${tplIndex}`,
      facetsUsed: rule.facetIds,
      originBasis,
      conventionNote: pack.conventionNote,
      method: classifyMethod(tpl, useCoinage),
    });
  }

  // Last-resort guaranteed fill using unique native coined stems & compounds so batches NEVER collide or underfill
  let fallbackStep = 0;
  const maxFallbackSteps = 180;
  while (items.length < quantity && fallbackStep < maxFallbackSteps) {
    fallbackStep++;
    const a = safeRoots[(fallbackStep * 3 + rule.seedSalt) % safeRoots.length];
    const b = archLex.nouns[(fallbackStep * 5 + (rule.seedSalt >>> 4)) % archLex.nouns.length];
    const c = tonePool[(fallbackStep * 7 + (rule.seedSalt >>> 8)) % tonePool.length];
    const coined =
      pack.scriptFamily === 'Devanagari'
        ? safeRoots[(fallbackStep * 11 + rule.seedSalt) % safeRoots.length]
        : buildCoinedStem(pack, rng, length === 'long' ? 'medium' : 'short');
    const raw =
      fallbackStep % 4 === 0
        ? pack.postProcess(pack.joinRoots(coined, b))
        : fallbackStep % 4 === 1
        ? pack.postProcess(pack.joinRoots(c, coined))
        : fallbackStep % 4 === 2
        ? pack.postProcess(pack.joinRoots(a, pack.joinRoots(coined, b)))
        : pack.postProcess(pack.joinRoots(coined, a));
    const key = sanitizeKey(raw);
    if (!seen.has(key) && !isClaimedByOther(key) && isValidCandidate(raw, pack, length, 1, 14).ok) {
      seen.add(key);
      claimKey(key);
      items.push({
        name: raw,
        categoryId: category.id,
        locale,
        archetype: rule.archetype,
        templateId: `${rule.archetype}:fallback:${fallbackStep % 4}`,
        facetsUsed: rule.facetIds,
        originBasis,
        conventionNote: pack.conventionNote,
        method: 'coined_hybrid',
      });
    }
  }

  return {
    categoryId: category.id,
    locale,
    seed: userSeed,
    ruleFingerprint: rule.ruleFingerprint,
    items,
    attempts,
    duplicatesRejected,
    scriptRejected,
    constraintRejected,
    originDisclosure: getDisclosure(locale, originBasis),
  };
}
