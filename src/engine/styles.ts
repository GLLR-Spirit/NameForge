import type { StyleModifierId, StyleModifierSpec } from './types';

/**
 * 15 behavioral style modifiers.
 * Every modifier genuinely alters phonotactic consonant hardness, vowel selection,
 * target syllable count, method probability weights, semantic concept boosts,
 * and epithet usage — never just cosmetic labels.
 */
export const STYLE_MODIFIERS: Record<StyleModifierId, StyleModifierSpec> = {
  classic: {
    id: 'classic',
    labelFr: 'Classique',
    labelEn: 'Classic',
    descriptionFr: 'Équilibre naturel entre racines éprouvées et lisibilité immédiate.',
    descriptionEn: 'Natural balance between proven roots and immediate readability.',
    hardnessShift: 0,
    syllableShift: 0,
    conceptBoosts: ['honor', 'clarity', 'trust'],
    methodWeights: { semantic: 0.25, etymological: 0.25, compositional: 0.25, linguistic: 0.15, procedural: 0.1 },
    epithetChanceDelta: 0.0,
  },
  elegant: {
    id: 'elegant',
    labelFr: 'Élégant',
    labelEn: 'Elegant',
    descriptionFr: 'Liquides mélodiques, finales aériennes et rythme fluide.',
    descriptionEn: 'Melodic liquids, airy endings, and flowing rhythm.',
    hardnessShift: -1,
    syllableShift: 0.5,
    conceptBoosts: ['light', 'harmony', 'royalty', 'clarity'],
    methodWeights: { linguistic: 0.3, etymological: 0.25, semantic: 0.25, compositional: 0.15, procedural: 0.05 },
    preferredEndings: ['iel', 'ora', 'elle', 'ia', 'ea', 'ine', 'al', 'en', 'a'],
    favorOnsets: ['l', 's', 'v', 'm', 'f', 'c', 'el', 'al'],
    dampenOnsets: ['g', 'k', 'gr', 'kr', 'x', 'z', 'kh'],
    epithetChanceDelta: -0.05,
  },
  ancient: {
    id: 'ancient',
    labelFr: 'Ancien',
    labelEn: 'Ancient',
    descriptionFr: 'Racines archaïques, cadence solennelle et consonnes patinées.',
    descriptionEn: 'Archaic roots, solemn cadence, and weathered consonants.',
    hardnessShift: 0.5,
    syllableShift: 1,
    conceptBoosts: ['eternity', 'wisdom', 'earth', 'arcane'],
    methodWeights: { etymological: 0.4, compositional: 0.25, semantic: 0.2, linguistic: 0.1, procedural: 0.05 },
    preferredEndings: ['oth', 'us', 'or', 'ion', 'ax', 'arn', 'eth', 'um', 'eld'],
    favorOnsets: ['th', 'ar', 'al', 'or', 'm', 'r', 'v'],
    epithetChanceDelta: 0.22,
  },
  dark: {
    id: 'dark',
    labelFr: 'Sombre',
    labelEn: 'Dark',
    descriptionFr: 'Fricatives tendues, voyelles graves et imaginaires d’ombre ou de cendre.',
    descriptionEn: 'Tense fricatives, low vowels, and imagery of shadow or ash.',
    hardnessShift: 1,
    syllableShift: 0,
    conceptBoosts: ['darkness', 'shadow', 'death', 'corruption', 'blood'],
    methodWeights: { semantic: 0.3, linguistic: 0.25, compositional: 0.2, etymological: 0.15, procedural: 0.1 },
    preferredEndings: ['oth', 'rak', 'nox', 'orn', 'ath', 'vyr', 'ek', 'ash', 'mord'],
    favorOnsets: ['m', 'v', 'k', 'gr', 'kr', 'dr', 'z', 'n', 'kh'],
    dampenOnsets: ['l', 'f', 'fl', 'cl', 'p'],
    epithetChanceDelta: 0.15,
  },
  mysterious: {
    id: 'mysterious',
    labelFr: 'Mystérieux',
    labelEn: 'Mysterious',
    descriptionFr: 'Sifflantes voilées, diphtongues suspendues et lexique cryptique.',
    descriptionEn: 'Veiled sibilants, suspended diphthongs, and cryptic lexicon.',
    hardnessShift: -0.3,
    syllableShift: 0.3,
    conceptBoosts: ['mystery', 'shadow', 'arcane', 'star'],
    methodWeights: { linguistic: 0.3, semantic: 0.25, procedural: 0.2, etymological: 0.15, compositional: 0.1 },
    preferredEndings: ['is', 'yx', 'eth', 'en', 'ir', 'os', 'ae', 'veil'],
    favorOnsets: ['s', 'sh', 'v', 'z', 'n', 'ph', 'th'],
    epithetChanceDelta: 0.12,
  },
  powerful: {
    id: 'powerful',
    labelFr: 'Puissant',
    labelEn: 'Powerful',
    descriptionFr: 'Consonnes occlusives percutantes, attaques franches et finales massives.',
    descriptionEn: 'Percussive stop consonants, bold onsets, and commanding endings.',
    hardnessShift: 1,
    syllableShift: 0,
    conceptBoosts: ['power', 'fire', 'storm', 'blade', 'metal'],
    methodWeights: { compositional: 0.3, semantic: 0.25, linguistic: 0.2, etymological: 0.15, procedural: 0.1 },
    preferredEndings: ['or', 'ar', 'rax', 'tor', 'gar', 'dorn', 'on', 'ax', 'rok'],
    favorOnsets: ['k', 't', 'd', 'b', 'g', 'dr', 'kr', 'gr', 'br', 'tr'],
    epithetChanceDelta: 0.18,
  },
  noble: {
    id: 'noble',
    labelFr: 'Noble',
    labelEn: 'Noble',
    descriptionFr: 'Architecture dynastique, voyelles ouvertes et titres de lignée.',
    descriptionEn: 'Dynastic architecture, open vowels, and lineage titles.',
    hardnessShift: -0.4,
    syllableShift: 0.7,
    conceptBoosts: ['royalty', 'honor', 'light', 'eternity', 'shield'],
    methodWeights: { etymological: 0.3, compositional: 0.35, semantic: 0.2, linguistic: 0.1, procedural: 0.05 },
    preferredEndings: ['mont', 'ia', 'ius', 'or', 'ian', 'court', 'dor', 'el', 'elle'],
    favorOnsets: ['v', 'l', 'm', 'r', 'c', 'au', 'el', 'val'],
    epithetChanceDelta: 0.25,
  },
  mystical: {
    id: 'mystical',
    labelFr: 'Mystique',
    labelEn: 'Mystical',
    descriptionFr: 'Alternance d’éthers vocaliques, racines sacrées et harmonie sonore.',
    descriptionEn: 'Ethereal vowel interplay, sacred roots, and tonal harmony.',
    hardnessShift: -0.8,
    syllableShift: 0.5,
    conceptBoosts: ['arcane', 'divine', 'star', 'harmony', 'wisdom'],
    methodWeights: { linguistic: 0.3, semantic: 0.3, etymological: 0.2, compositional: 0.1, procedural: 0.1 },
    preferredEndings: ['iel', 'ael', 'ion', 'ora', 'eth', 'is', 'uma', 'ara', 'yn'],
    favorOnsets: ['s', 'l', 'el', 'ph', 'th', 'm', 'z', 'ae'],
    epithetChanceDelta: 0.1,
  },
  epic: {
    id: 'epic',
    labelFr: 'Épique',
    labelEn: 'Epic',
    descriptionFr: 'Ampleur rythmique, composés héroïques et épithètes de légende.',
    descriptionEn: 'Sweeping rhythm, heroic compounds, and legendary epithets.',
    hardnessShift: 0.4,
    syllableShift: 1,
    conceptBoosts: ['power', 'honor', 'sky', 'eternity', 'storm'],
    methodWeights: { compositional: 0.4, semantic: 0.25, etymological: 0.2, linguistic: 0.1, procedural: 0.05 },
    preferredEndings: ['or', 'ion', 'ath', 'gar', 'fall', 'song', 'born', 'helm', 'mir'],
    epithetChanceDelta: 0.35,
  },
  minimalist: {
    id: 'minimalist',
    labelFr: 'Minimaliste',
    labelEn: 'Minimalist',
    descriptionFr: 'Formes courtes, nettes et percutantes sans épithète ni fioriture.',
    descriptionEn: 'Short, crisp, punchy forms with zero epithets or clutter.',
    hardnessShift: -0.2,
    syllableShift: -1,
    conceptBoosts: ['clarity', 'speed', 'innovation', 'trust'],
    methodWeights: { procedural: 0.35, linguistic: 0.3, semantic: 0.2, etymological: 0.1, compositional: 0.05 },
    preferredEndings: ['a', 'o', 'i', 'is', 'en', 'ex', 'ix', 'on', 'ly'],
    epithetChanceDelta: -1.0,
  },
  futuristic: {
    id: 'futuristic',
    labelFr: 'Futuriste',
    labelEn: 'Futuristic',
    descriptionFr: 'Voyelles nettes, clusters technologiques et morphologie néo-scientifique.',
    descriptionEn: 'Crisp vowels, technological clusters, and neo-scientific morphology.',
    hardnessShift: 0.2,
    syllableShift: -0.3,
    conceptBoosts: ['innovation', 'star', 'speed', 'clarity', 'metal'],
    methodWeights: { procedural: 0.3, linguistic: 0.3, semantic: 0.25, etymological: 0.1, compositional: 0.05 },
    preferredEndings: ['ix', 'ex', 'ax', 'on', 'os', 'ia', 'is', 'yn', 'um'],
    favorOnsets: ['v', 'x', 'z', 'k', 'n', 'syn', 'cy', 'q'],
    epithetChanceDelta: -0.2,
  },
  medieval: {
    id: 'medieval',
    labelFr: 'Médiéval',
    labelEn: 'Medieval',
    descriptionFr: 'Résonances féodales, toponymes ancrés et composés de métier ou de fief.',
    descriptionEn: 'Feudal resonances, grounded toponyms, and craft or fief compounds.',
    hardnessShift: 0.3,
    syllableShift: 0.2,
    conceptBoosts: ['honor', 'hearth', 'shield', 'craft', 'earth'],
    methodWeights: { compositional: 0.35, etymological: 0.3, semantic: 0.2, linguistic: 0.1, procedural: 0.05 },
    preferredEndings: ['mont', 'ford', 'burg', 'gard', 'helm', 'ric', 'ton', 'wold', 'ham'],
    favorOnsets: ['b', 'c', 'd', 'g', 'h', 'r', 'w', 'br', 'st'],
    epithetChanceDelta: 0.18,
  },
  mythological: {
    id: 'mythological',
    labelFr: 'Mythologique',
    labelEn: 'Mythological',
    descriptionFr: 'Stature antique, finales théophores ou classiques et filiation cosmique.',
    descriptionEn: 'Antique stature, theophoric or classical endings, and cosmic lineage.',
    hardnessShift: 0.1,
    syllableShift: 0.8,
    conceptBoosts: ['divine', 'eternity', 'storm', 'sea', 'sky', 'fire'],
    methodWeights: { etymological: 0.35, semantic: 0.25, compositional: 0.25, linguistic: 0.1, procedural: 0.05 },
    preferredEndings: ['os', 'us', 'is', 'ion', 'ael', 'ia', 'or', 'on', 'eus', 'ara'],
    epithetChanceDelta: 0.24,
  },
  realistic: {
    id: 'realistic',
    labelFr: 'Réaliste',
    labelEn: 'Realistic',
    descriptionFr: 'Sonorités naturelles, sobriété orthographique et crédibilité immédiate.',
    descriptionEn: 'Natural sounds, orthographic restraint, and immediate plausibility.',
    hardnessShift: -0.2,
    syllableShift: -0.2,
    conceptBoosts: ['trust', 'clarity', 'hearth', 'earth', 'craft'],
    methodWeights: { etymological: 0.3, compositional: 0.3, semantic: 0.2, linguistic: 0.15, procedural: 0.05 },
    preferredEndings: ['an', 'en', 'er', 'on', 'in', 'a', 'e', 'el', 'ar', 'et'],
    dampenOnsets: ['x', 'z', 'kh', 'zh', 'q'],
    epithetChanceDelta: -0.35,
  },
  exotic: {
    id: 'exotic',
    labelFr: 'Exotique',
    labelEn: 'Exotic',
    descriptionFr: 'Diphtongues rares, textures inhabituelles et contrastes consonantiques maîtrisés.',
    descriptionEn: 'Rare diphthongs, unusual textures, and controlled consonant contrasts.',
    hardnessShift: 0.1,
    syllableShift: 0.4,
    conceptBoosts: ['mystery', 'freedom', 'wild', 'star', 'fire'],
    methodWeights: { procedural: 0.3, linguistic: 0.3, semantic: 0.2, etymological: 0.1, compositional: 0.1 },
    preferredEndings: ['ai', 'ao', 'ae', 'oa', 'ei', 'ash', 'ir', 'ul', 'an', 'os'],
    favorOnsets: ['z', 'q', 'sh', 'zh', 'kh', 'y', 'r', 'v'],
    epithetChanceDelta: 0.05,
  },
};

export const STYLE_MODIFIER_LIST: StyleModifierSpec[] = Object.values(STYLE_MODIFIERS);

/**
 * Maps legacy NameForge style keys (from generator dropdowns) onto behavioral StyleModifierIds.
 */
export function resolveStyleModifier(rawStyle?: string): StyleModifierId {
  if (!rawStyle) return 'classic';
  const k = rawStyle.toLowerCase().trim();
  if (k in STYLE_MODIFIERS) return k as StyleModifierId;
  if (/dark|shadow|assassin|necromancer|drow|demon|vampire|corrupt|gothic|horror|abyss|blood/.test(k)) return 'dark';
  if (/high-elf|elf|elegant|luxury|boutique|jewelry|cosmetic|poetic|aesthetic/.test(k)) return 'elegant';
  if (/celestial|seraph|angel|divine|arcane|mage|magic|witch|druid|mystic|oracle|spirit/.test(k)) return 'mystical';
  if (/royal|noble|kingdom|dynast|court|empire|imperial|prestige|premium/.test(k)) return 'noble';
  if (/dragon|boss|orc|berserker|warrior|pvp|raid|power|titan|war/.test(k)) return 'powerful';
  if (/ancient|fossil|elder|relic|antique|primordial|rune|chrono|era/.test(k)) return 'ancient';
  if (/cyber|tech|ai|saas|fintech|cloud|api|code|space|sci|mecha|quantum|crypto|future|smart/.test(k)) return 'futuristic';
  if (/minimal|short|compact|handle|domain|brandable|clean|simple|modern/.test(k)) return 'minimalist';
  if (/medieval|tavern|dwarf|knight|feudal|castle|forge|guild|village|inn/.test(k)) return 'medieval';
  if (/myth|titan|god|valkyrie|olymp|legend|phoenix|hydra|chimera|celest/.test(k)) return 'mythological';
  if (/epic|weapon|hero|saga|quest|adventure|action|thriller|festival|summit/.test(k)) return 'epic';
  if (/mystery|secret|detective|stealth|rogue|ninja|enigma|crypt|fog|mist/.test(k)) return 'mysterious';
  if (/real|business|consult|agency|studio|cafe|bakery|hotel|eco|local|study|baby|pet/.test(k)) return 'realistic';
  if (/exotic|desert|jungle|island|resort|samurai|pirate|nomad|orient|astral/.test(k)) return 'exotic';
  return 'classic';
}
