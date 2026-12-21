import { ALL_GENERATORS_LIST } from '../data/generators';
import type {
  CategoryEngineProfile,
  ContextualDomain,
  EngineFamilyId,
  GenerationMethod,
  GenerationProfile,
  LinguisticProfileId,
  SemanticConcept,
  StyleModifierId,
  SubcategoryProfile,
} from './types';
import { DEFAULT_SCORING_WEIGHTS, FAMILY_SCORING_WEIGHTS } from './qualityEngine';
import { PHASE3_EXTRA_SUBCATEGORIES, PHASE3_N4_ARCHETYPES } from './phase3Subcategories';

const BALANCED_WEIGHTS: Record<GenerationMethod, number> = {
  linguistic: 0.22,
  semantic: 0.24,
  etymological: 0.18,
  compositional: 0.18,
  procedural: 0.18,
  hybrid: 0,
};

function makeSub(
  parentCategoryId: string,
  id: string,
  labelFr: string,
  labelEn: string,
  descriptionFr: string,
  descriptionEn: string,
  profile: Omit<GenerationProfile, 'id'>
): SubcategoryProfile {
  return {
    id,
    parentCategoryId,
    labelFr,
    labelEn,
    descriptionFr,
    descriptionEn,
    generationProfile: {
      id: `${parentCategoryId}:${id}`,
      ...profile,
    },
  };
}

/**
 * 13 genuinely distinct Dragon N3 subcategories — each uses different phonotactics,
 * hardness bias, syllable count, roots, endings, method weights, and epithets.
 */
const DRAGON_SUBCATEGORIES: SubcategoryProfile[] = [
  makeSub(
    'dragon',
    'ancient',
    'Dragons anciens',
    'Ancient Dragons',
    'Syllabes longues et archaïques inspirées de racines millénaires.',
    'Long archaic syllables built from primordial roots.',
    {
      linguisticProfile: 'historical',
      secondaryProfiles: ['fantasy', 'dark_fantasy'],
      methodWeights: { etymological: 0.36, compositional: 0.24, linguistic: 0.20, semantic: 0.12, procedural: 0.08, hybrid: 0 },
      concepts: ['eternity', 'wisdom', 'earth', 'power'],
      preferredRoots: ['Alder', 'Chron', 'Aev', 'Wyrm', 'Drak', 'eth', 'oth', 'mir'],
      preferredEndings: ['orath', 'ion', 'eth', 'urn', 'aelon', 'mir'],
      epithetsFr: ['l’Archiviste des Âges', 'le Millénaire', 'l’Ancien des Cimes', 'le Gardien du Premier Feu'],
      epithetsEn: ['the Archivist of Ages', 'the Millennial', 'Elder of the Peaks', 'Warden of First Flame'],
      hardnessBias: 0.3,
      syllableShift: 1.0,
      defaultStyle: 'ancient',
      minQualityScore: 62,
      allowEpithets: true,
    }
  ),
  makeSub(
    'dragon',
    'fire',
    'Dragons de feu',
    'Fire Dragons',
    'Attaques occlusives percutantes, racines volcaniques et finales incandescentes.',
    'Percussive stops, volcanic roots, and blazing endings.',
    {
      linguisticProfile: 'dark_fantasy',
      secondaryProfiles: ['fantasy', 'demonic'],
      methodWeights: { semantic: 0.30, linguistic: 0.26, compositional: 0.20, etymological: 0.12, procedural: 0.12, hybrid: 0 },
      concepts: ['fire', 'power', 'chaos'],
      preferredRoots: ['Ign', 'Pyr', 'Cinder', 'Ash', 'Valk', 'Krag', 'rax', 'az'],
      preferredEndings: ['rax', 'pyr', 'ar', 'ath', 'gor', 'ion', 'az'],
      epithetsFr: ['l’Embrasé', 'Cœur-de-Magma', 'le Souffle-Braise', 'Seigneur des Cendres'],
      epithetsEn: ['the Embered', 'Magmaheart', 'the Cinderbreath', 'Lord of Ashes'],
      hardnessBias: 0.9,
      syllableShift: 0.1,
      defaultStyle: 'powerful',
      minQualityScore: 62,
      allowEpithets: true,
    }
  ),
  makeSub(
    'dragon',
    'ice',
    'Dragons de glace',
    'Ice Dragons',
    'Phonétique nordique cristalline, sifflantes froides et diphtongues boréales.',
    'Crystalline Nordic phonetics, cold sibilants, and boreal diphthongs.',
    {
      linguisticProfile: 'nordic',
      secondaryProfiles: ['high_fantasy'],
      methodWeights: { linguistic: 0.30, semantic: 0.28, etymological: 0.18, procedural: 0.14, compositional: 0.10, hybrid: 0 },
      concepts: ['ice', 'clarity', 'eternity', 'storm'],
      preferredRoots: ['Gel', 'Cry', 'Glaci', 'Frost', 'Hrim', 'Snaer', 'Bore', 'Rime', 'nir', 'thyr'],
      preferredEndings: ['nir', 'thyr', 'heim', 'is', 'mir', 'arn', 'en'],
      epithetsFr: ['du Givre Éternel', 'Aile-de-Glace', 'le Silencieux du Nord', 'Couronne-de-Rime'],
      epithetsEn: ['of Eternal Frost', 'Glacierwing', 'Silent of the North', 'Rimecrown'],
      hardnessBias: -0.2,
      syllableShift: 0.2,
      defaultStyle: 'mysterious',
      minQualityScore: 62,
      allowEpithets: true,
    }
  ),
  makeSub(
    'dragon',
    'shadow',
    'Dragons des ombres',
    'Shadow Dragons',
    'Sifflantes feutrées, voyelles graves et lexique nocturne voilé.',
    'Muted sibilants, low vowels, and veiled nocturnal lexicon.',
    {
      linguisticProfile: 'dark_fantasy',
      secondaryProfiles: ['arcane_mystic'],
      methodWeights: { semantic: 0.30, linguistic: 0.25, procedural: 0.20, etymological: 0.15, compositional: 0.10, hybrid: 0 },
      concepts: ['shadow', 'darkness', 'mystery', 'death'],
      preferredRoots: ['Noct', 'Umbr', 'Tenebr', 'Nyx', 'Vex', 'veil', 'oth', 'yx'],
      preferredEndings: ['nox', 'veil', 'yx', 'oth', 'eth', 'is', 'shade'],
      epithetsFr: ['le Voile-Noir', 'Mangeur de Lune', 'de l’Éclipse', 'l’Ombre Furtive'],
      epithetsEn: ['the Veilborn', 'Moondevourer', 'of the Eclipse', 'the Quiet Shade'],
      hardnessBias: 0.35,
      syllableShift: -0.1,
      defaultStyle: 'dark',
      minQualityScore: 62,
      allowEpithets: true,
    }
  ),
  makeSub(
    'dragon',
    'celestial',
    'Dragons célestes',
    'Celestial Dragons',
    'Voyelles ouvertes, liquides lumineuses et terminaisons astrales.',
    'Open vowels, luminous liquids, and astral endings.',
    {
      linguisticProfile: 'celestial',
      secondaryProfiles: ['high_fantasy'],
      methodWeights: { linguistic: 0.30, etymological: 0.25, semantic: 0.25, compositional: 0.10, procedural: 0.10, hybrid: 0 },
      concepts: ['star', 'light', 'sky', 'eternity', 'divine'],
      preferredRoots: ['Astr', 'Stell', 'Lum', 'Aur', 'Cael', 'Sol', 'Heli', 'iel', 'ora', 'ion'],
      preferredEndings: ['iel', 'ora', 'ion', 'ael', 'is', 'ara', 'sol'],
      epithetsFr: ['des Constellations', 'Porteur d’Aurore', 'l’Astrolabe Vivant', 'Souverain du Zénith'],
      epithetsEn: ['of the Constellations', 'Dawnbringer', 'the Living Orrery', 'Sovereign of Zenith'],
      hardnessBias: -0.8,
      syllableShift: 0.6,
      defaultStyle: 'mystical',
      minQualityScore: 62,
      allowEpithets: true,
    }
  ),
  makeSub(
    'dragon',
    'storm',
    'Dragons des tempêtes',
    'Storm Dragons',
    'Consonnes vives, rythme claqué et lexique d’éclair, de vent et de houle.',
    'Crisp consonants, snapping cadence, and lightning/gale vocabulary.',
    {
      linguisticProfile: 'nordic',
      secondaryProfiles: ['fantasy', 'gaming'],
      methodWeights: { semantic: 0.28, compositional: 0.24, procedural: 0.20, linguistic: 0.18, etymological: 0.10, hybrid: 0 },
      concepts: ['storm', 'sky', 'speed', 'power'],
      preferredRoots: ['Fulg', 'Tempest', 'Bront', 'Storm', 'Rai', 'Zephyr', 'gale', 'orn'],
      preferredEndings: ['gale', 'orn', 'rax', 'ion', 'ek', 'ar', 'vik'],
      epithetsFr: ['Brise-Nuage', 'la Foudre Éveillée', 'Maître des Bourrasques', 'Cri-de-Tonnerre'],
      epithetsEn: ['Cloudbreaker', 'the Waking Bolt', 'Master of Squalls', 'Thundercry'],
      hardnessBias: 0.65,
      syllableShift: 0.0,
      defaultStyle: 'epic',
      minQualityScore: 62,
      allowEpithets: true,
    }
  ),
  makeSub(
    'dragon',
    'blood',
    'Dragons de sang',
    'Blood Dragons',
    'Racines latines et gothiques intenses autour du sang, de la couronne et du destin.',
    'Intense Latin and gothic roots centered on blood, crown, and fate.',
    {
      linguisticProfile: 'demonic',
      secondaryProfiles: ['dark_fantasy', 'royal'],
      methodWeights: { etymological: 0.30, semantic: 0.28, linguistic: 0.20, compositional: 0.14, procedural: 0.08, hybrid: 0 },
      concepts: ['blood', 'royalty', 'darkness', 'power'],
      preferredRoots: ['Sangu', 'Cruor', 'Hem', 'Aka', 'Mor', 'mord', 'ath', 'oth'],
      preferredEndings: ['or', 'mord', 'ath', 'ax', 'ius', 'oth', 'ar'],
      epithetsFr: ['Écarlate', 'le Serment-Rouge', 'Buveur d’Aurore', 'Couronne-de-Sang'],
      epithetsEn: ['the Scarlet', 'Red Oath', 'Dawn-Drinker', 'Bloodcrown'],
      hardnessBias: 0.75,
      syllableShift: 0.2,
      defaultStyle: 'dark',
      minQualityScore: 62,
      allowEpithets: true,
    }
  ),
  makeSub(
    'dragon',
    'elemental',
    'Dragons élémentaires',
    'Elemental Dragons',
    'Synthèse équilibrée mêlant terre, air, feu, mer et souffle tellurique.',
    'Balanced synthesis weaving earth, air, fire, sea, and telluric force.',
    {
      linguisticProfile: 'fantasy',
      secondaryProfiles: ['nature_ancient', 'arcane_mystic'],
      methodWeights: { semantic: 0.34, procedural: 0.22, etymological: 0.18, linguistic: 0.16, compositional: 0.10, hybrid: 0 },
      concepts: ['fire', 'ice', 'storm', 'earth', 'sea'],
      preferredRoots: ['Volc', 'Lith', 'Thalass', 'Sylv', 'Terr', 'Ign', 'Gel', 'Zephyr'],
      preferredEndings: ['is', 'ar', 'or', 'on', 'en', 'ia', 'eth'],
      epithetsFr: ['du Prisme', 'l’Équilibre des Quatre Vents', 'Sculpteur de Roches', 'le Tellurique'],
      epithetsEn: ['of the Prism', 'Balance of Four Winds', 'Stone-Shaper', 'the Telluric'],
      hardnessBias: 0.1,
      syllableShift: 0.1,
      defaultStyle: 'mythological',
      minQualityScore: 62,
      allowEpithets: true,
    }
  ),
  makeSub(
    'dragon',
    'divine',
    'Dragons divins',
    'Divine Dragons',
    'Harmonie vocalique sacrée, syllabes majestueuses et finales théophores.',
    'Sacred vowel harmony, majestic cadence, and theophoric endings.',
    {
      linguisticProfile: 'celestial',
      secondaryProfiles: ['royal', 'historical'],
      methodWeights: { etymological: 0.34, linguistic: 0.24, compositional: 0.22, semantic: 0.14, procedural: 0.06, hybrid: 0 },
      concepts: ['divine', 'light', 'eternity', 'honor', 'wisdom'],
      preferredRoots: ['Seraph', 'Cael', 'Lum', 'Sol', 'Aur', 'Shin', 'Tian', 'ael', 'iel', 'ora'],
      preferredEndings: ['iel', 'ael', 'ion', 'ora', 'us', 'os', 'um'],
      epithetsFr: ['le Consacré', 'Voix du Firmament', 'l’Inaltérable', 'Sceau de Lumière'],
      epithetsEn: ['the Hallowed', 'Voice of the Firmament', 'the Undying', 'Seal of Light'],
      hardnessBias: -0.9,
      syllableShift: 0.8,
      defaultStyle: 'noble',
      minQualityScore: 62,
      allowEpithets: true,
    }
  ),
  makeSub(
    'dragon',
    'corrupted',
    'Dragons corrompus',
    'Corrupted Dragons',
    'Consonnes abrasives, fractures apostrophées rares et racines de fléau.',
    'Abrasive consonants, rare fractured breaks, and blight roots.',
    {
      linguisticProfile: 'demonic',
      secondaryProfiles: ['dark_fantasy'],
      methodWeights: { linguistic: 0.30, procedural: 0.24, semantic: 0.24, compositional: 0.12, etymological: 0.10, hybrid: 0 },
      concepts: ['corruption', 'chaos', 'death', 'darkness'],
      preferredRoots: ['Mal', 'Vex', 'Mor', 'Tenebr', 'Cruor', 'gath', 'mord', 'oth'],
      preferredEndings: ['gath', 'mord', 'oth', 'rak', 'zog', 'esh', 'ul'],
      epithetsFr: ['le Profané', 'Souffle-de-Peste', 'le Brisé', 'Fléau de l’Abîme'],
      epithetsEn: ['the Blighted', 'Plaguebreath', 'the Shattered', 'Scourge of the Pit'],
      hardnessBias: 1.0,
      syllableShift: 0.0,
      defaultStyle: 'dark',
      minQualityScore: 60,
      allowEpithets: true,
    }
  ),
  makeSub(
    'dragon',
    'royal',
    'Dragons royaux',
    'Royal Dragons',
    'Cadences impériales, racines héraldiques et titres dynastiques.',
    'Imperial cadences, heraldic roots, and dynastic titles.',
    {
      linguisticProfile: 'royal',
      secondaryProfiles: ['high_fantasy', 'historical'],
      methodWeights: { compositional: 0.30, etymological: 0.28, semantic: 0.20, linguistic: 0.14, procedural: 0.08, hybrid: 0 },
      concepts: ['royalty', 'honor', 'light', 'power'],
      preferredRoots: ['Reg', 'Aur', 'Val', 'Cor', 'Or', 'Aev', 'mont', 'dor', 'ia'],
      preferredEndings: ['ius', 'dor', 'mont', 'ion', 'ia', 'or', 'ric'],
      epithetsFr: ['le Souverain', 'Couronne d’Or', 'de la Haute Lignée', 'Gardien du Trône'],
      epithetsEn: ['the Sovereign', 'Golden Crown', 'of High Lineage', 'Warden of the Throne'],
      hardnessBias: -0.35,
      syllableShift: 0.6,
      defaultStyle: 'noble',
      minQualityScore: 62,
      allowEpithets: true,
    }
  ),
  makeSub(
    'dragon',
    'eastern',
    'Dragons orientaux',
    'Eastern Dragons',
    'Romanisation inspirée d’Asie orientale : mores fluides, nasales chantantes et mythes célestes.',
    'East-Asian-inspired romanization: fluid moras, resonant nasals, and celestial myth.',
    {
      linguisticProfile: 'eastern_myth',
      secondaryProfiles: ['japanese'],
      methodWeights: { semantic: 0.34, linguistic: 0.28, compositional: 0.16, etymological: 0.12, procedural: 0.10, hybrid: 0 },
      concepts: ['sky', 'harmony', 'wisdom', 'sea', 'divine'],
      preferredRoots: ['Long', 'Tian', 'Hai', 'Shan', 'Feng', 'Yun', 'Jade', 'Ling', 'Ryu', 'Yan', 'Huo'],
      preferredEndings: ['long', 'ling', 'yan', 'shan', 'hai', 'wei', 'feng', 'tian', 'yun'],
      epithetsFr: ['du Fleuve de Jade', 'des Neuf Nuages', 'Maître des Marées', 'Souverain de Brume'],
      epithetsEn: ['of the Jade River', 'of Nine Clouds', 'Master of Tides', 'Sovereign of Mist'],
      hardnessBias: -0.9,
      syllableShift: 0.0,
      defaultStyle: 'exotic',
      minQualityScore: 60,
      allowEpithets: true,
    }
  ),
  makeSub(
    'dragon',
    'western',
    'Dragons occidentaux',
    'Western Dragons',
    'Construction épique médiévale-européenne aux consonnes fermes et finales ancrées.',
    'European medieval-epic build with sturdy consonants and grounded endings.',
    {
      linguisticProfile: 'medieval',
      secondaryProfiles: ['fantasy', 'nordic'],
      methodWeights: { compositional: 0.28, etymological: 0.26, linguistic: 0.22, semantic: 0.14, procedural: 0.10, hybrid: 0 },
      concepts: ['power', 'earth', 'metal', 'honor', 'fire'],
      preferredRoots: ['Drak', 'Wyrm', 'Ferr', 'Alder', 'Thorn', 'gard', 'burg', 'dor', 'orn'],
      preferredEndings: ['gar', 'dorn', 'orn', 'helm', 'ric', 'mont', 'ard'],
      epithetsFr: ['des Pics de Fer', 'le Cuirassé', 'Fureur des Vallées', 'le Grand Wyrm'],
      epithetsEn: ['of Iron Peaks', 'the Ironclad', 'Fury of the Valleys', 'the Great Wyrm'],
      hardnessBias: 0.55,
      syllableShift: 0.3,
      defaultStyle: 'medieval',
      minQualityScore: 62,
      allowEpithets: true,
    }
  ),
];

const WIZARD_SUBCATEGORIES: SubcategoryProfile[] = [
  makeSub('wizard', 'ancient', 'Mages anciens', 'Ancient Wizards', 'Noms longs et vénérables issus de racines savantes et archaïques.', 'Long, venerable forms rooted in scholarly archaic stems.', {
    linguisticProfile: 'historical', secondaryProfiles: ['arcane_mystic'], methodWeights: { etymological: 0.36, linguistic: 0.24, compositional: 0.20, semantic: 0.14, procedural: 0.06, hybrid: 0 },
    concepts: ['wisdom', 'eternity', 'arcane', 'light'], preferredRoots: ['Alder', 'Chron', 'Thaum', 'Soph', 'Aev', 'Sage'], preferredEndings: ['ius', 'dor', 'eth', 'or', 'um', 'an'],
    epithetsFr: ['l’Archimage des Âges', 'le Gardien des Grimoires', 'de la Première Tour'], epithetsEn: ['Archmage of Ages', 'Keeper of Tomes', 'of the First Spire'],
    hardnessBias: -0.2, syllableShift: 0.7, defaultStyle: 'ancient', minQualityScore: 66, allowEpithets: true,
  }),
  makeSub('wizard', 'dark', 'Mages noirs', 'Dark Wizards', 'Consonnes tendues, racines nocturnes et finales occultes.', 'Taut consonants, nocturnal stems, and occult endings.', {
    linguisticProfile: 'dark_fantasy', secondaryProfiles: ['arcane_mystic'], methodWeights: { semantic: 0.30, linguistic: 0.28, compositional: 0.18, etymological: 0.14, procedural: 0.10, hybrid: 0 },
    concepts: ['shadow', 'darkness', 'arcane', 'mystery'], preferredRoots: ['Noct', 'Umbr', 'Tenebr', 'Omen', 'Mal', 'Vex'], preferredEndings: ['yx', 'oth', 'mord', 'veil', 'is', 'eth'],
    epithetsFr: ['du Voile Sombre', 'le Maître d’Obsidienne', 'de l’Éclipse'], epithetsEn: ['of the Dark Veil', 'Obsidian Master', 'of the Eclipse'],
    hardnessBias: 0.6, syllableShift: 0.1, defaultStyle: 'dark', minQualityScore: 66, allowEpithets: true,
  }),
  makeSub('wizard', 'elemental', 'Mages élémentaires', 'Elemental Wizards', 'Équilibre feu, givre, foudre et terre à sonorité claire.', 'Crisp elemental blend of fire, frost, storm, and earth.', {
    linguisticProfile: 'fantasy', secondaryProfiles: ['nature_ancient', 'arcane_mystic'], methodWeights: { semantic: 0.36, linguistic: 0.22, etymological: 0.18, compositional: 0.14, procedural: 0.10, hybrid: 0 },
    concepts: ['fire', 'ice', 'storm', 'earth'], preferredRoots: ['Ign', 'Gel', 'Fulg', 'Lith', 'Pyr', 'Bore'], preferredEndings: ['ar', 'on', 'is', 'or', 'en', 'gale'],
    epithetsFr: ['du Prisme', 'Maître des Quatre Souffles'], epithetsEn: ['of the Prism', 'Master of Four Winds'],
    hardnessBias: 0.15, syllableShift: 0.0, defaultStyle: 'epic', minQualityScore: 65, allowEpithets: true,
  }),
  makeSub('wizard', 'arcane', 'Arcanistes purs', 'Arcane Scholars', 'Voyelles fluides et morphèmes géométriques liés aux sceaux.', 'Fluid vowels and sigil-inspired arcane morphemes.', {
    linguisticProfile: 'arcane_mystic', secondaryProfiles: ['high_fantasy'], methodWeights: { linguistic: 0.32, etymological: 0.28, semantic: 0.22, procedural: 0.12, compositional: 0.06, hybrid: 0 },
    concepts: ['arcane', 'clarity', 'mystery', 'wisdom'], preferredRoots: ['Arc', 'Myst', 'Glyph', 'Sigm', 'Run', 'Aether'], preferredEndings: ['is', 'ion', 'eth', 'yx', 'os', 'ora'],
    epithetsFr: ['du Cercle Scellé', 'Scribe des Runes'], epithetsEn: ['of the Sealed Circle', 'Rune Scribe'],
    hardnessBias: -0.35, syllableShift: 0.2, defaultStyle: 'mystical', minQualityScore: 66, allowEpithets: true,
  }),
  makeSub('wizard', 'royal', 'Mages de cour', 'Royal Court Mages', 'Cadences nobles et héraldiques pour conseillers souverains.', 'Noble heraldic cadences for royal advisors.', {
    linguisticProfile: 'royal', secondaryProfiles: ['arcane_mystic'], methodWeights: { etymological: 0.34, compositional: 0.28, semantic: 0.20, linguistic: 0.12, procedural: 0.06, hybrid: 0 },
    concepts: ['royalty', 'wisdom', 'honor', 'arcane'], preferredRoots: ['Reg', 'Aur', 'Val', 'Cor', 'Aev', 'Ver'], preferredEndings: ['mont', 'dor', 'ius', 'or', 'ric', 'ia'],
    epithetsFr: ['Conseiller de la Couronne', 'Sceau Royal'], epithetsEn: ['Counsel of the Crown', 'Royal Seal'],
    hardnessBias: -0.45, syllableShift: 0.4, defaultStyle: 'noble', minQualityScore: 66, allowEpithets: true,
  }),
  makeSub('wizard', 'necromancer', 'Nécromanciens', 'Necromancers', 'Lexique sépulcral sobre, latinisé et austère.', 'Sober sepulchral lexicon with stark Latin resonance.', {
    linguisticProfile: 'demonic', secondaryProfiles: ['dark_fantasy'], methodWeights: { etymological: 0.32, semantic: 0.30, linguistic: 0.20, compositional: 0.12, procedural: 0.06, hybrid: 0 },
    concepts: ['death', 'darkness', 'arcane', 'corruption'], preferredRoots: ['Necr', 'Sepul', 'Mor', 'Tenebr', 'Cruor'], preferredEndings: ['mancer', 'oth', 'mord', 'eth', 'vorn', 'ul'],
    epithetsFr: ['le Veilleur des Tombes', 'Seigneur des Ossements'], epithetsEn: ['Gravewatcher', 'Lord of Hollow Bone'],
    hardnessBias: 0.75, syllableShift: 0.3, defaultStyle: 'dark', minQualityScore: 65, allowEpithets: true,
  }),
  makeSub('wizard', 'battle_mage', 'Mages de guerre', 'Battle Mages', 'Noms courts et percutants adaptés au front et à la magie martiale.', 'Crisp, forceful forms suited to martial spellcraft.', {
    linguisticProfile: 'nordic', secondaryProfiles: ['gaming', 'fantasy'], methodWeights: { semantic: 0.30, compositional: 0.24, linguistic: 0.24, procedural: 0.12, etymological: 0.10, hybrid: 0 },
    concepts: ['power', 'blade', 'storm', 'arcane'], preferredRoots: ['Ferr', 'Valkyr', 'Storm', 'Fulg', 'Krag', 'Aeg'], preferredEndings: ['orn', 'ar', 'ek', 'vik', 'gar', 'rax'],
    epithetsFr: ['Lame-de-Foudre', 'Brise-Ligne'], epithetsEn: ['Stormblade', 'Linebreaker'],
    hardnessBias: 0.85, syllableShift: -0.3, defaultStyle: 'powerful', minQualityScore: 65, allowEpithets: true,
  }),
  makeSub('wizard', 'celestial', 'Mages célestes', 'Celestial Mages', 'Sonorités astrales légères et harmonieuses.', 'Airy, harmonious astral phonetics.', {
    linguisticProfile: 'celestial', secondaryProfiles: ['arcane_mystic'], methodWeights: { linguistic: 0.34, etymological: 0.26, semantic: 0.24, compositional: 0.10, procedural: 0.06, hybrid: 0 },
    concepts: ['star', 'divine', 'sky', 'arcane'], preferredRoots: ['Astr', 'Stell', 'Cael', 'Lum', 'Sol', 'Seraph'], preferredEndings: ['iel', 'ael', 'ora', 'ion', 'ara', 'sol'],
    epithetsFr: ['de l’Astrolabe', 'Interprète des Étoiles'], epithetsEn: ['of the Orrery', 'Starreader'],
    hardnessBias: -0.85, syllableShift: 0.5, defaultStyle: 'mystical', minQualityScore: 66, allowEpithets: true,
  }),
];

const VAMPIRE_SUBCATEGORIES: SubcategoryProfile[] = [
  makeSub('vampire', 'ancient', 'Vampires anciens', 'Ancient Vampires', 'Noms patriciens anciens évoquant la durée et la mémoire nocturne.', 'Ancient patrician names evoking deep nocturnal memory.', {
    linguisticProfile: 'historical', secondaryProfiles: ['dark_fantasy'], methodWeights: { etymological: 0.36, linguistic: 0.24, compositional: 0.22, semantic: 0.12, procedural: 0.06, hybrid: 0 },
    concepts: ['eternity', 'blood', 'darkness', 'royalty'], preferredRoots: ['Vlad', 'Drac', 'Noct', 'Aev', 'Mor', 'Vesp'], preferredEndings: ['ius', 'or', 'us', 'more', 'vaine', 'eth'],
    epithetsFr: ['le Premier-Né', 'de la Nuit Longue', 'le Sans-Âge'], epithetsEn: ['the Firstborn', 'of the Long Night', 'the Undying'],
    hardnessBias: 0.1, syllableShift: 0.6, defaultStyle: 'ancient', minQualityScore: 66, allowEpithets: true,
  }),
  makeSub('vampire', 'royal', 'Vampires royaux', 'Royal Vampires', 'Cadence impériale veloutée d’inspiration cour européenne.', 'Velvety imperial cadence drawn from historic courts.', {
    linguisticProfile: 'royal', secondaryProfiles: ['dark_fantasy'], methodWeights: { compositional: 0.32, etymological: 0.28, semantic: 0.20, linguistic: 0.14, procedural: 0.06, hybrid: 0 },
    concepts: ['royalty', 'blood', 'honor', 'shadow'], preferredRoots: ['Carm', 'Vesp', 'Cor', 'Reg', 'Sangu', 'Aur'], preferredEndings: ['mont', 'crest', 'dor', 'ia', 'elle', 'or'],
    epithetsFr: ['Prince de Velours', 'Couronne Écarlate'], epithetsEn: ['Velvet Prince', 'Crimson Crown'],
    hardnessBias: -0.5, syllableShift: 0.4, defaultStyle: 'noble', minQualityScore: 67, allowEpithets: true,
  }),
  makeSub('vampire', 'noble', 'Maisons nobles', 'Noble Vampires', 'Patronymes gothiques sobres et aristocratiques.', 'Sober gothic aristocratic surnames and given names.', {
    linguisticProfile: 'medieval', secondaryProfiles: ['royal', 'dark_fantasy'], methodWeights: { semantic: 0.30, compositional: 0.28, etymological: 0.22, linguistic: 0.14, procedural: 0.06, hybrid: 0 },
    concepts: ['royalty', 'shadow', 'eternity', 'trust'], preferredRoots: ['Osten', 'Raven', 'Sable', 'Velv', 'Alder'], preferredEndings: ['more', 'crest', 'mont', 'vale', 'ric', 'en'],
    epithetsFr: ['de Val-Noir', 'du Manoir Gris'], epithetsEn: ['of Blackvale', 'of Greymanor'],
    hardnessBias: -0.15, syllableShift: 0.2, defaultStyle: 'elegant', minQualityScore: 66, allowEpithets: true,
  }),
  makeSub('vampire', 'bloodline', 'Lignées de sang', 'Bloodline Vampires', 'Racines sanguines latines et rythme incisif.', 'Latin bloodline roots with incisive cadence.', {
    linguisticProfile: 'dark_fantasy', secondaryProfiles: ['demonic'], methodWeights: { semantic: 0.32, etymological: 0.28, linguistic: 0.22, compositional: 0.12, procedural: 0.06, hybrid: 0 },
    concepts: ['blood', 'power', 'death', 'eternity'], preferredRoots: ['Sangu', 'Cruor', 'Hem', 'Carm', 'Drac'], preferredEndings: ['vaine', 'ath', 'mord', 'or', 'ix', 'is'],
    epithetsFr: ['du Calice Rouge', 'Héritier du Sang'], epithetsEn: ['of the Red Chalice', 'Blood Heir'],
    hardnessBias: 0.55, syllableShift: 0.0, defaultStyle: 'dark', minQualityScore: 65, allowEpithets: true,
  }),
  makeSub('vampire', 'shadow', 'Vampires des ombres', 'Shadow Vampires', 'Sifflantes feutrées et silhouettes nocturnes.', 'Muted sibilants and elusive nocturnal silhouettes.', {
    linguisticProfile: 'arcane_mystic', secondaryProfiles: ['dark_fantasy'], methodWeights: { linguistic: 0.34, semantic: 0.28, procedural: 0.18, etymological: 0.12, compositional: 0.08, hybrid: 0 },
    concepts: ['shadow', 'mystery', 'darkness', 'speed'], preferredRoots: ['Umbr', 'Noct', 'Nyx', 'Velv', 'Sable'], preferredEndings: ['veil', 'yx', 'is', 'nox', 'eth', 'shade'],
    epithetsFr: ['le Marche-Brume', 'Silencieux de Minuit'], epithetsEn: ['Mistwalker', 'Quiet of Midnight'],
    hardnessBias: -0.25, syllableShift: -0.2, defaultStyle: 'mysterious', minQualityScore: 66, allowEpithets: true,
  }),
  makeSub('vampire', 'gothic', 'Vampires gothiques', 'Gothic Vampires', 'Atmosphère romantique sombre entre velours, brume et manoir.', 'Dark romantic mood balancing velvet, fog, and manor.', {
    linguisticProfile: 'celtic', secondaryProfiles: ['dark_fantasy', 'royal'], methodWeights: { linguistic: 0.30, semantic: 0.28, compositional: 0.20, etymological: 0.14, procedural: 0.08, hybrid: 0 },
    concepts: ['mystery', 'shadow', 'eternity', 'nature'], preferredRoots: ['Raven', 'Vesp', 'Osten', 'Noct', 'Sable'], preferredEndings: ['more', 'wyn', 'veil', 'mere', 'eth', 'a'],
    epithetsFr: ['de la Rose Noire', 'du Cloître'], epithetsEn: ['of the Black Rose', 'of the Cloister'],
    hardnessBias: -0.6, syllableShift: 0.3, defaultStyle: 'elegant', minQualityScore: 66, allowEpithets: true,
  }),
  makeSub('vampire', 'cursed', 'Vampires maudits', 'Cursed Vampires', 'Consonnes rugueuses et racines de fléau sans apostrophe gratuite.', 'Rough consonants and blight stems without stray apostrophes.', {
    linguisticProfile: 'demonic', secondaryProfiles: ['dark_fantasy'], methodWeights: { semantic: 0.30, linguistic: 0.28, procedural: 0.18, etymological: 0.14, compositional: 0.10, hybrid: 0 },
    concepts: ['corruption', 'death', 'darkness', 'blood'], preferredRoots: ['Mal', 'Mor', 'Bane', 'Vex', 'Grim', 'Cruor'], preferredEndings: ['mord', 'gath', 'oth', 'rak', 'esh', 'ul'],
    epithetsFr: ['le Damné', 'l’Exilé de l’Aube'], epithetsEn: ['the Damned', 'Dawn-Exile'],
    hardnessBias: 0.9, syllableShift: 0.1, defaultStyle: 'dark', minQualityScore: 64, allowEpithets: true,
  }),
];

const ELF_SUBCATEGORIES: SubcategoryProfile[] = [
  makeSub('elf', 'high', 'Hauts-Elfes', 'High Elves', 'Voyelles antérieures, harmonie vocalique et noblesse solaire.', 'Front vowels, vowel harmony, and solar poise.', {
    linguisticProfile: 'high_fantasy', secondaryProfiles: ['celestial'], methodWeights: { linguistic: 0.34, etymological: 0.26, semantic: 0.22, compositional: 0.10, procedural: 0.08, hybrid: 0 },
    concepts: ['light', 'star', 'royalty', 'wisdom'], preferredRoots: ['Elen', 'Aur', 'Cael', 'Sol', 'Lum'], preferredEndings: ['iel', 'ael', 'ion', 'ora', 'eth', 'las'],
    hardnessBias: -0.9, syllableShift: 0.6, defaultStyle: 'elegant', minQualityScore: 66, allowEpithets: true,
    epithetsFr: ['de l’Étoile Haute', 'Clarté-du-Matin', 'Voix-d’Argent'], epithetsEn: ['of the High Star', 'Dawnclarity', 'Silvervoice'],
  }),
  makeSub('elf', 'wood', 'Elfes sylvestres', 'Wood Elves', 'Textures celtiques et organiques liées à la forêt.', 'Celtic and organic textures tied to the wildwood.', {
    linguisticProfile: 'celtic', secondaryProfiles: ['nature_ancient'], methodWeights: { semantic: 0.32, linguistic: 0.28, compositional: 0.18, etymological: 0.12, procedural: 0.10, hybrid: 0 },
    concepts: ['nature', 'freedom', 'wild', 'harmony'], preferredRoots: ['Sylv', 'Fael', 'Bry', 'Verd', 'Thorn'], preferredEndings: ['wyn', 'wen', 'en', 'wood', 'leaf', 'an'],
    hardnessBias: -0.5, syllableShift: 0.0, defaultStyle: 'mystical', minQualityScore: 65, allowEpithets: true,
    epithetsFr: ['Pas-de-Mousse', 'de la Canopée', 'Branche-Vive'], epithetsEn: ['Mossstep', 'of the Canopy', 'Greenbough'],
  }),
  makeSub('elf', 'dark', 'Elfes noirs', 'Dark Elves', 'Sifflantes aiguisées et syllabes nocturnes ciselées.', 'Sharp sibilants and chiseled nocturnal syllables.', {
    linguisticProfile: 'dark_fantasy', secondaryProfiles: ['arcane_mystic'], methodWeights: { linguistic: 0.32, procedural: 0.24, semantic: 0.22, etymological: 0.12, compositional: 0.10, hybrid: 0 },
    concepts: ['shadow', 'mystery', 'darkness', 'blade'], preferredRoots: ['Noct', 'Umbr', 'Nyx', 'Vex', 'Sable'], preferredEndings: ['yx', 'veil', 'is', 'nox', 'eth', 'rae'],
    hardnessBias: 0.5, syllableShift: -0.1, defaultStyle: 'dark', minQualityScore: 65, allowEpithets: true,
    epithetsFr: ['du Voile d’Obsidienne', 'Lame-Silencieuse'], epithetsEn: ['of Obsidian Veil', 'Quietblade'],
  }),
  makeSub('elf', 'moon', 'Elfes de la lune', 'Moon Elves', 'Sonorités argentées et douces autour de la lune et des songes.', 'Silvery, gentle cadences inspired by moonlight and calm.', {
    linguisticProfile: 'celestial', secondaryProfiles: ['high_fantasy'], methodWeights: { linguistic: 0.36, semantic: 0.26, etymological: 0.20, procedural: 0.10, compositional: 0.08, hybrid: 0 },
    concepts: ['star', 'mystery', 'harmony', 'light'], preferredRoots: ['Lune', 'Sel', 'Elen', 'Astr', 'Stell'], preferredEndings: ['riel', 'iel', 'ora', 'wen', 'eth', 'ia'],
    hardnessBias: -0.95, syllableShift: 0.3, defaultStyle: 'mystical', minQualityScore: 66, allowEpithets: true,
    epithetsFr: ['de l’Argent Pâle', 'Chant-de-Lune'], epithetsEn: ['of Pale Silver', 'Moonsong'],
  }),
  makeSub('elf', 'sun', 'Elfes du soleil', 'Sun Elves', 'Voyelles ouvertes et lumineuses d’accent impérial solaire.', 'Open luminous vowels with bright solar majesty.', {
    linguisticProfile: 'royal', secondaryProfiles: ['high_fantasy', 'celestial'], methodWeights: { etymological: 0.30, linguistic: 0.28, semantic: 0.24, compositional: 0.10, procedural: 0.08, hybrid: 0 },
    concepts: ['fire', 'light', 'royalty', 'honor'], preferredRoots: ['Sol', 'Heli', 'Aur', 'Or', 'Cael'], preferredEndings: ['ion', 'or', 'ael', 'ara', 'ia', 'sol'],
    hardnessBias: -0.55, syllableShift: 0.4, defaultStyle: 'noble', minQualityScore: 66, allowEpithets: true,
    epithetsFr: ['du Zénith Doré', 'Porteur-de-Rayon'], epithetsEn: ['of Golden Zenith', 'Raybearer'],
  }),
  makeSub('elf', 'ancient', 'Elfes anciens', 'Ancient Elves', 'Formes longues et archaïques évoquant les premiers âges.', 'Long archaic forms echoing primordial ages.', {
    linguisticProfile: 'historical', secondaryProfiles: ['high_fantasy'], methodWeights: { etymological: 0.36, linguistic: 0.28, semantic: 0.18, compositional: 0.10, procedural: 0.08, hybrid: 0 },
    concepts: ['eternity', 'wisdom', 'nature', 'star'], preferredRoots: ['Aev', 'Chron', 'Alder', 'Elen', 'Fael'], preferredEndings: ['eth', 'ael', 'mir', 'ion', 'or', 'las'],
    hardnessBias: -0.4, syllableShift: 0.8, defaultStyle: 'ancient', minQualityScore: 66, allowEpithets: true,
    epithetsFr: ['du Premier Chant', 'Témoin des Siècles'], epithetsEn: ['of the First Song', 'Witness of Ages'],
  }),
  makeSub('elf', 'royal', 'Elfes royaux', 'Royal Elves', 'Harmonie dynastique pour lignées souveraines elfiques.', 'Dynastic harmony for sovereign elven houses.', {
    linguisticProfile: 'high_fantasy', secondaryProfiles: ['royal'], methodWeights: { compositional: 0.28, etymological: 0.28, linguistic: 0.26, semantic: 0.12, procedural: 0.06, hybrid: 0 },
    concepts: ['royalty', 'honor', 'light', 'eternity'], preferredRoots: ['Aur', 'Val', 'Cor', 'Zaph', 'Sel'], preferredEndings: ['riel', 'dor', 'ia', 'ion', 'mont', 'wyn'],
    hardnessBias: -0.65, syllableShift: 0.5, defaultStyle: 'noble', minQualityScore: 66, allowEpithets: true,
    epithetsFr: ['de la Maison Claire', 'Couronne d’Argent'], epithetsEn: ['of the Bright House', 'Silver Crown'],
  }),
  makeSub('elf', 'sea', 'Elfes des mers', 'Sea Elves', 'Liquides chantantes liées aux marées, à l’écume et au vent.', 'Singing liquids tied to tides, foam, and horizon wind.', {
    linguisticProfile: 'nature_ancient', secondaryProfiles: ['high_fantasy', 'celtic'], methodWeights: { semantic: 0.34, linguistic: 0.28, etymological: 0.18, procedural: 0.12, compositional: 0.08, hybrid: 0 },
    concepts: ['sea', 'freedom', 'harmony', 'sky'], preferredRoots: ['Thal', 'Nere', 'Mar', 'Lir', 'Zephyr'], preferredEndings: ['mere', 'ora', 'wen', 'is', 'ia', 'a'],
    hardnessBias: -0.75, syllableShift: 0.1, defaultStyle: 'classic', minQualityScore: 65, allowEpithets: true,
    epithetsFr: ['des Marées Hautes', 'Voix-d’Écume'], epithetsEn: ['of High Tides', 'Foamvoice'],
  }),
];

/** Demonic & abyssal entities mapped to real live generator ID `abyssal_leviathan` (no standalone `demon` ID exists). */
const ABYSSAL_DEMON_SUBCATEGORIES: SubcategoryProfile[] = [
  makeSub('abyssal_leviathan', 'ancient_demon', 'Entités anciennes', 'Ancient Fiends', 'Syllabes graves et archaïques des profondeurs primordiales.', 'Deep archaic forms from primordial abyssal strata.', {
    linguisticProfile: 'demonic', secondaryProfiles: ['historical'], methodWeights: { etymological: 0.32, semantic: 0.28, linguistic: 0.22, compositional: 0.12, procedural: 0.06, hybrid: 0 },
    concepts: ['eternity', 'darkness', 'chaos', 'power'], preferredRoots: ['Bel', 'Azar', 'Tenebr', 'Mor', 'Zul'], preferredEndings: ['oth', 'baal', 'ul', 'gath', 'mord'],
    epithetsFr: ['des Profondeurs Premières', 'l’Ancien du Gouffre'], epithetsEn: ['of the First Deep', 'Elder of the Rift'],
    hardnessBias: 0.65, syllableShift: 0.6, defaultStyle: 'ancient', minQualityScore: 63, allowEpithets: true,
  }),
  makeSub('abyssal_leviathan', 'infernal', 'Infernaux', 'Infernal Entities', 'Occlusives incisives évoquant la braise, la forge et la colère.', 'Sharp stops evoking embers, iron forge, and wrath.', {
    linguisticProfile: 'demonic', secondaryProfiles: ['dark_fantasy'], methodWeights: { semantic: 0.34, linguistic: 0.26, procedural: 0.18, compositional: 0.14, etymological: 0.08, hybrid: 0 },
    concepts: ['fire', 'chaos', 'corruption', 'power'], preferredRoots: ['Azar', 'Pyr', 'Krag', 'Ign', 'Cruor'], preferredEndings: ['rax', 'esh', 'rak', 'ath', 'az'],
    epithetsFr: ['du Brasier Noir', 'Marqué-de-Cendre'], epithetsEn: ['of Black Hearth', 'Ashmarked'],
    hardnessBias: 0.95, syllableShift: 0.0, defaultStyle: 'powerful', minQualityScore: 63, allowEpithets: true,
  }),
  makeSub('abyssal_leviathan', 'shadow_demon', 'Démons des ombres', 'Shadow Demons', 'Formes feutrées mais menaçantes aux consonnes sifflantes.', 'Muted yet menacing sibilant silhouettes.', {
    linguisticProfile: 'dark_fantasy', secondaryProfiles: ['demonic'], methodWeights: { linguistic: 0.34, semantic: 0.28, procedural: 0.20, etymological: 0.10, compositional: 0.08, hybrid: 0 },
    concepts: ['shadow', 'mystery', 'death', 'darkness'], preferredRoots: ['Umbr', 'Noct', 'Nyx', 'Vex', 'Zul'], preferredEndings: ['yx', 'veil', 'nox', 'oth', 'eth'],
    epithetsFr: ['de la Fosse Silencieuse', 'l’Écumeur d’Ombre'], epithetsEn: ['of the Silent Pit', 'Shade-Reaver'],
    hardnessBias: 0.35, syllableShift: -0.2, defaultStyle: 'mysterious', minQualityScore: 63, allowEpithets: true,
  }),
  makeSub('abyssal_leviathan', 'chaos', 'Entités du chaos', 'Chaos Entities', 'Rythmes asymétriques percutants sans illisibilité.', 'Punchy asymmetric rhythms kept cleanly pronounceable.', {
    linguisticProfile: 'gaming', secondaryProfiles: ['demonic'], methodWeights: { procedural: 0.34, linguistic: 0.26, semantic: 0.22, compositional: 0.10, etymological: 0.08, hybrid: 0 },
    concepts: ['chaos', 'storm', 'power', 'blade'], preferredRoots: ['Vex', 'Zul', 'Bane', 'Grim', 'Drak'], preferredEndings: ['rak', 'az', 'ek', 'zog', 'yx'],
    epithetsFr: ['Brise-Sceau', 'la Tempête Sombre'], epithetsEn: ['Sealbreaker', 'Dark Tempest'],
    hardnessBias: 1.0, syllableShift: -0.3, defaultStyle: 'dark', minQualityScore: 62, allowEpithets: true,
  }),
  makeSub('abyssal_leviathan', 'royal_demon', 'Seigneurs abyssaux', 'Royal Fiends', 'Stature impériale sombre inspirée de titres déchus.', 'Dark imperial stature built on fallen noble motifs.', {
    linguisticProfile: 'royal', secondaryProfiles: ['demonic', 'dark_fantasy'], methodWeights: { compositional: 0.30, etymological: 0.28, semantic: 0.22, linguistic: 0.14, procedural: 0.06, hybrid: 0 },
    concepts: ['royalty', 'darkness', 'power', 'blood'], preferredRoots: ['Bel', 'Mal', 'Sangu', 'Cor', 'Reg'], preferredEndings: ['baal', 'or', 'ius', 'mont', 'ath'],
    epithetsFr: ['Souverain de l’Abîme', 'Trône-de-Fer'], epithetsEn: ['Sovereign of the Abyss', 'Iron Throne'],
    hardnessBias: 0.2, syllableShift: 0.5, defaultStyle: 'noble', minQualityScore: 64, allowEpithets: true,
  }),
  makeSub('abyssal_leviathan', 'fallen', 'Entités déchues', 'Fallen Entities', 'Sonorités tragiques mêlant grâce ancienne et ruine.', 'Tragic blend of fading grace and deep ruin.', {
    linguisticProfile: 'celestial', secondaryProfiles: ['dark_fantasy'], methodWeights: { semantic: 0.30, etymological: 0.28, linguistic: 0.22, compositional: 0.12, procedural: 0.08, hybrid: 0 },
    concepts: ['divine', 'death', 'shadow', 'eternity'], preferredRoots: ['Seraph', 'Bane', 'Noct', 'Cael', 'Omen'], preferredEndings: ['iel', 'oth', 'eth', 'veil', 'ul'],
    epithetsFr: ['l’Aile Brisée', 'Banni du Firmament'], epithetsEn: ['the Broken Wing', 'Cast from Sky'],
    hardnessBias: -0.2, syllableShift: 0.4, defaultStyle: 'dark', minQualityScore: 64, allowEpithets: true,
  }),
];

const KINGDOM_SUBCATEGORIES: SubcategoryProfile[] = [
  makeSub('kingdom', 'ancient', 'Royaumes anciens', 'Ancient Kingdoms', 'Toponymes patinés inspirés des cités antiques.', 'Weathered toponyms echoing classical antiquity.', {
    linguisticProfile: 'historical', secondaryProfiles: ['royal'], methodWeights: { etymological: 0.36, compositional: 0.26, semantic: 0.18, linguistic: 0.14, procedural: 0.06, hybrid: 0 },
    concepts: ['eternity', 'wisdom', 'earth', 'royalty'], preferredRoots: ['Aev', 'Chron', 'Alder', 'Reg', 'Lith'], preferredEndings: ['polis', 'ia', 'um', 'or', 'mir', 'us'],
    descriptorsFr: ['Cité', 'Royaume', 'Dynastie'], descriptorsEn: ['City', 'Kingdom', 'Dynasty'],
    hardnessBias: -0.1, syllableShift: 0.5, defaultStyle: 'ancient', minQualityScore: 66, allowEpithets: false,
  }),
  makeSub('kingdom', 'northern', 'Royaume boréal', 'Northern Realm', 'Toponymie nordique robuste (heim, gard, vik, dahl).', 'Sturdy Nordic toponymy (heim, gard, vik, dahl).', {
    linguisticProfile: 'nordic', secondaryProfiles: ['medieval'], methodWeights: { semantic: 0.30, compositional: 0.28, linguistic: 0.22, etymological: 0.12, procedural: 0.08, hybrid: 0 },
    concepts: ['ice', 'honor', 'sea', 'shield'], preferredEndings: ['heim', 'gard', 'vik', 'dahl', 'stad', 'mark'],
    descriptorsFr: ['Marche', 'Fjord', 'Royaume'], descriptorsEn: ['March', 'Jarldom', 'Realm'],
    hardnessBias: 0.45, syllableShift: 0.1, defaultStyle: 'medieval', minQualityScore: 66, allowEpithets: false,
  }),
  makeSub('kingdom', 'desert', 'Royaumes du désert', 'Desert Kingdoms', 'Sonorités solaires sèches, dunes, oasis et saphir.', 'Warm sunlit cadences invoking dunes, oasis, and sapphire.', {
    linguisticProfile: 'historical', secondaryProfiles: ['royal', 'eastern_myth'], methodWeights: { semantic: 0.32, linguistic: 0.26, compositional: 0.20, etymological: 0.14, procedural: 0.08, hybrid: 0 },
    concepts: ['earth', 'fire', 'light', 'royalty'], preferredRoots: ['Sahr', 'Dune', 'Qar', 'Zaph', 'Sol'], preferredEndings: ['ar', 'a', 'ia', 'or', 'an', 'os'],
    descriptorsFr: ['Sultanat', 'Oasis', 'Émirat'], descriptorsEn: ['Sultanate', 'Oasis', 'Reach'],
    hardnessBias: 0.1, syllableShift: 0.2, defaultStyle: 'exotic', minQualityScore: 65, allowEpithets: false,
  }),
  makeSub('kingdom', 'frozen', 'Royaumes de glace', 'Frozen Kingdoms', 'Lexique polaire épuré aux consonnes cristallines.', 'Crisp polar lexicon with crystalline consonants.', {
    linguisticProfile: 'nordic', secondaryProfiles: ['high_fantasy'], methodWeights: { linguistic: 0.30, semantic: 0.30, compositional: 0.18, etymological: 0.12, procedural: 0.10, hybrid: 0 },
    concepts: ['ice', 'eternity', 'clarity', 'storm'], preferredRoots: ['Frost', 'Hrim', 'Snaer', 'Gel', 'Cry', 'Bore'], preferredEndings: ['nir', 'heim', 'thyr', 'mark', 'is', 'stad'],
    descriptorsFr: ['Citadelle', 'Marche', 'Toundra'], descriptorsEn: ['Citadel', 'March', 'Reach'],
    hardnessBias: -0.25, syllableShift: 0.3, defaultStyle: 'mysterious', minQualityScore: 65, allowEpithets: false,
  }),
  makeSub('kingdom', 'imperial', 'Empire solaire', 'Solar Empire', 'Architecture latine et dynastique ample.', 'Sweeping Latin and dynastic cadence.', {
    linguisticProfile: 'royal', secondaryProfiles: ['historical'], methodWeights: { etymological: 0.32, compositional: 0.32, semantic: 0.18, linguistic: 0.12, procedural: 0.06, hybrid: 0 },
    concepts: ['royalty', 'light', 'power', 'eternity'], preferredEndings: ['ia', 'ium', 'or', 'mont', 'ion', 'ria'],
    descriptorsFr: ['Empire', 'Imperium', 'Souveraineté'], descriptorsEn: ['Empire', 'Imperium', 'Dominion'],
    hardnessBias: -0.3, syllableShift: 0.6, defaultStyle: 'noble', minQualityScore: 66, allowEpithets: false,
  }),
  makeSub('kingdom', 'fallen', 'Terre déchue', 'Fallen Realm', 'Sonorités austères et brumes tragiques.', 'Austere sounds and tragic gloom.', {
    linguisticProfile: 'dark_fantasy', secondaryProfiles: ['medieval'], methodWeights: { semantic: 0.30, linguistic: 0.24, compositional: 0.22, procedural: 0.14, etymological: 0.10, hybrid: 0 },
    concepts: ['darkness', 'shadow', 'death', 'eternity'], preferredEndings: ['oth', 'mord', 'veil', 'ash', 'orn', 'gard'],
    descriptorsFr: ['Ruines', 'Marches', 'Bastion'], descriptorsEn: ['Ruins', 'Blightmarch', 'Ashen Seat'],
    hardnessBias: 0.7, syllableShift: 0.2, defaultStyle: 'dark', minQualityScore: 65, allowEpithets: false,
  }),
  makeSub('kingdom', 'magical', 'Royaume arcanique', 'Magical Kingdom', 'Cadences mystiques de tours, de sceaux et d’éther.', 'Mystical cadences of spires, sigils, and ether.', {
    linguisticProfile: 'arcane_mystic', secondaryProfiles: ['high_fantasy'], methodWeights: { linguistic: 0.30, semantic: 0.28, etymological: 0.22, compositional: 0.12, procedural: 0.08, hybrid: 0 },
    concepts: ['arcane', 'wisdom', 'mystery', 'harmony'], preferredRoots: ['Arc', 'Thaum', 'Aether', 'Glyph', 'Myst'], preferredEndings: ['ia', 'ora', 'is', 'eth', 'vale', 'ion'],
    descriptorsFr: ['Sanctuaire', 'Enclave', 'Citadelle'], descriptorsEn: ['Sanctum', 'Enclave', 'Conclave'],
    hardnessBias: -0.5, syllableShift: 0.4, defaultStyle: 'mystical', minQualityScore: 66, allowEpithets: false,
  }),
  makeSub('kingdom', 'celestial', 'Royaume céleste', 'Celestial Kingdom', 'Voyelles ouvertes et lumineuses inspirées du firmament.', 'Open luminous vowels inspired by the firmament.', {
    linguisticProfile: 'celestial', secondaryProfiles: ['high_fantasy', 'royal'], methodWeights: { linguistic: 0.34, etymological: 0.26, semantic: 0.20, compositional: 0.12, procedural: 0.08, hybrid: 0 },
    concepts: ['star', 'divine', 'light', 'sky'], preferredRoots: ['Astr', 'Cael', 'Stell', 'Lum', 'Seraph'], preferredEndings: ['iel', 'ora', 'ia', 'ael', 'sol', 'ara'],
    descriptorsFr: ['Citadelle', 'Voûte', 'Domaine'], descriptorsEn: ['Citadel', 'Vault', 'Dominion'],
    hardnessBias: -0.9, syllableShift: 0.6, defaultStyle: 'elegant', minQualityScore: 66, allowEpithets: false,
  }),
];

const MYTHIC_CREATURE_SUBCATEGORIES: SubcategoryProfile[] = [
  makeSub('mythic_creature', 'ancient_beasts', 'Bêtes anciennes', 'Ancient Beasts', 'Sonorités telluriques lourdes et millénaires.', 'Heavy telluric primordial cadences.', {
    linguisticProfile: 'historical', secondaryProfiles: ['nordic', 'fantasy'], methodWeights: { etymological: 0.32, semantic: 0.28, linguistic: 0.22, compositional: 0.12, procedural: 0.06, hybrid: 0 },
    concepts: ['earth', 'eternity', 'wild', 'power'], preferredRoots: ['Wyrm', 'Bront', 'Lith', 'Alder', 'Krag'], preferredEndings: ['oth', 'orn', 'os', 'um', 'ar'],
    hardnessBias: 0.55, syllableShift: 0.5, defaultStyle: 'ancient', minQualityScore: 64, allowEpithets: true,
    epithetsFr: ['des Âges Premiers', 'le Colosse'], epithetsEn: ['of First Ages', 'the Colossus'],
  }),
  makeSub('mythic_creature', 'celestial_beings', 'Êtres célestes', 'Celestial Beings', 'Harmonies vocaliques légères et lumineuses.', 'Airy luminous vocalic harmonies.', {
    linguisticProfile: 'celestial', secondaryProfiles: ['high_fantasy'], methodWeights: { linguistic: 0.34, etymological: 0.24, semantic: 0.24, compositional: 0.10, procedural: 0.08, hybrid: 0 },
    concepts: ['divine', 'light', 'sky', 'star'], preferredRoots: ['Astr', 'Cael', 'Lum', 'Seraph', 'Heli'], preferredEndings: ['iel', 'ora', 'ael', 'ara', 'ion'],
    hardnessBias: -0.85, syllableShift: 0.4, defaultStyle: 'mystical', minQualityScore: 65, allowEpithets: true,
    epithetsFr: ['du Firmament', 'Aile-d’Aurore'], epithetsEn: ['of the Firmament', 'Dawnwing'],
  }),
  makeSub('mythic_creature', 'elemental_creatures', 'Créatures élémentaires', 'Elemental Creatures', 'Mélanges vifs de feu, givre, tempête et pierre.', 'Crisp blends of fire, frost, storm, and stone.', {
    linguisticProfile: 'fantasy', secondaryProfiles: ['nature_ancient'], methodWeights: { semantic: 0.36, linguistic: 0.22, procedural: 0.18, etymological: 0.14, compositional: 0.10, hybrid: 0 },
    concepts: ['fire', 'ice', 'storm', 'earth'], preferredRoots: ['Ign', 'Gel', 'Fulg', 'Volc', 'Terr'], preferredEndings: ['ar', 'is', 'on', 'gale', 'en'],
    hardnessBias: 0.2, syllableShift: 0.0, defaultStyle: 'epic', minQualityScore: 64, allowEpithets: true,
  }),
  makeSub('mythic_creature', 'sea_monsters', 'Monstres marins', 'Sea Monsters', 'Cadences profondes liées à la houle et aux abysses.', 'Deep oceanic cadences echoing swell and trench.', {
    linguisticProfile: 'nordic', secondaryProfiles: ['historical'], methodWeights: { semantic: 0.32, linguistic: 0.28, etymological: 0.18, compositional: 0.12, procedural: 0.10, hybrid: 0 },
    concepts: ['sea', 'storm', 'mystery', 'power'], preferredRoots: ['Thalass', 'Mar', 'Nere', 'Storm', 'Hai'], preferredEndings: ['mere', 'vik', 'os', 'orn', 'is'],
    hardnessBias: 0.1, syllableShift: 0.2, defaultStyle: 'mythological', minQualityScore: 64, allowEpithets: true,
    epithetsFr: ['des Fosses', 'Brise-Coque'], epithetsEn: ['of the Trench', 'Hullbreaker'],
  }),
  makeSub('mythic_creature', 'legendary_beasts', 'Bêtes légendaires', 'Legendary Beasts', 'Noms héroïques clairs inspirés du folklore européen.', 'Heroic clear forms echoing European folklore.', {
    linguisticProfile: 'celtic', secondaryProfiles: ['medieval', 'nature_ancient'], methodWeights: { semantic: 0.32, etymological: 0.24, linguistic: 0.22, compositional: 0.14, procedural: 0.08, hybrid: 0 },
    concepts: ['wild', 'honor', 'nature', 'power'], preferredRoots: ['Raven', 'Thorn', 'Bry', 'Lir', 'Sylv'], preferredEndings: ['wyn', 'orn', 'ulf', 'wood', 'en'],
    hardnessBias: -0.25, syllableShift: 0.1, defaultStyle: 'classic', minQualityScore: 64, allowEpithets: true,
  }),
  makeSub('mythic_creature', 'hybrid_creatures', 'Créatures hybrides', 'Hybrid Creatures', 'Assemblages synthétiques nets et évocateurs.', 'Crisp evocative synthetic blends.', {
    linguisticProfile: 'arcane_mystic', secondaryProfiles: ['fantasy', 'scifi'], methodWeights: { procedural: 0.30, semantic: 0.28, linguistic: 0.24, etymological: 0.10, compositional: 0.08, hybrid: 0 },
    concepts: ['mystery', 'chaos', 'wild', 'arcane'], preferredRoots: ['Glyph', 'Aethr', 'Drak', 'Pyr', 'Cry'], preferredEndings: ['yx', 'is', 'rax', 'ion', 'eth'],
    hardnessBias: 0.35, syllableShift: 0.2, defaultStyle: 'exotic', minQualityScore: 64, allowEpithets: false,
  }),
];

const CYBERPUNK_SUBCATEGORIES: SubcategoryProfile[] = [
  makeSub('cyberpunk', 'cities', 'Cités cyberpunk', 'Cyberpunk Cities', 'Toponymes néo-industriels compacts et mémorisables.', 'Compact neo-industrial city names with sharp recall.', {
    linguisticProfile: 'scifi', secondaryProfiles: ['gaming'], methodWeights: { procedural: 0.30, semantic: 0.28, linguistic: 0.22, compositional: 0.12, etymological: 0.08, hybrid: 0 },
    concepts: ['innovation', 'shadow', 'speed', 'metal'], preferredRoots: ['Cyber', 'Nex', 'Kuro', 'Kine', 'Axi'], preferredEndings: ['polis', 'is', 'os', 'ex', 'a'],
    hardnessBias: 0.4, syllableShift: -0.3, defaultStyle: 'futuristic', minQualityScore: 66, allowEpithets: false,
  }),
  makeSub('cyberpunk', 'syndicates', 'Syndicats & gangs', 'Syndicates & Crews', 'Noms courts à forte tension sonore et commerciale.', 'Tight punchy names for clandestine tech crews.', {
    linguisticProfile: 'gaming', secondaryProfiles: ['scifi', 'dark_fantasy'], methodWeights: { compositional: 0.32, semantic: 0.28, procedural: 0.20, linguistic: 0.14, etymological: 0.06, hybrid: 0 },
    concepts: ['shadow', 'power', 'blade', 'innovation'], preferredRoots: ['Nyx', 'Vex', 'Syn', 'Sable', 'Puls'], preferredEndings: ['ix', 'yx', 'ex', 'ek', 'ax'],
    descriptorsFr: ['Syndicat', 'Secteur', 'Réseau'], descriptorsEn: ['Syndicate', 'Sector', 'Grid'],
    hardnessBias: 0.75, syllableShift: -0.4, defaultStyle: 'dark', minQualityScore: 65, allowEpithets: false,
  }),
];

const INTERSTELLAR_SUBCATEGORIES: SubcategoryProfile[] = [
  makeSub('interstellar_empire', 'galactic_empires', 'Empires galactiques', 'Galactic Empires', 'Stature astronomique noble inspirée des langues classiques.', 'Noble astronomical stature rooted in classical stems.', {
    linguisticProfile: 'royal', secondaryProfiles: ['scifi', 'historical'], methodWeights: { etymological: 0.34, compositional: 0.28, semantic: 0.20, linguistic: 0.12, procedural: 0.06, hybrid: 0 },
    concepts: ['star', 'royalty', 'eternity', 'power'], preferredRoots: ['Astr', 'Orbi', 'Nebul', 'Heli', 'Aegis'], preferredEndings: ['ia', 'ium', 'polis', 'ion', 'or'],
    descriptorsFr: ['Hégémonie', 'Imperium', 'Alliance'], descriptorsEn: ['Hegemony', 'Imperium', 'Directorate'],
    hardnessBias: -0.1, syllableShift: 0.6, defaultStyle: 'noble', minQualityScore: 66, allowEpithets: false,
  }),
  makeSub('interstellar_empire', 'dynasties', 'Dynasties stellaires', 'Stellar Dynasties', 'Noms fluides et solennels pour grandes maisons spatiales.', 'Fluid solemn names for sovereign star houses.', {
    linguisticProfile: 'celestial', secondaryProfiles: ['scifi'], methodWeights: { linguistic: 0.30, etymological: 0.28, semantic: 0.24, compositional: 0.10, procedural: 0.08, hybrid: 0 },
    concepts: ['star', 'light', 'royalty', 'clarity'], preferredRoots: ['Nova', 'Stell', 'Sol', 'Cael', 'Zaph'], preferredEndings: ['ara', 'ora', 'iel', 'is', 'os'],
    descriptorsFr: ['Maison', 'Couronne', 'Lignée'], descriptorsEn: ['House', 'Crown', 'Lineage'],
    hardnessBias: -0.6, syllableShift: 0.4, defaultStyle: 'elegant', minQualityScore: 66, allowEpithets: false,
  }),
];

const ALIEN_SPECIES_SUBCATEGORIES: SubcategoryProfile[] = [
  makeSub('alien_species', 'civilizations', 'Civilisations alien', 'Alien Civilizations', 'Phonétiques originales mais prononçables sans apostrophes abusives.', 'Original yet pronounceable xeno-phonetics without stray apostrophes.', {
    linguisticProfile: 'scifi', secondaryProfiles: ['arcane_mystic'], methodWeights: { procedural: 0.34, linguistic: 0.32, semantic: 0.18, etymological: 0.10, compositional: 0.06, hybrid: 0 },
    concepts: ['star', 'mystery', 'wisdom', 'eternity'], preferredRoots: ['Nebul', 'Axi', 'Quanta', 'Glyph', 'Vorn' as never].filter((x) => x !== 'Vorn'), preferredEndings: ['is', 'os', 'en', 'ara', 'ion'],
    hardnessBias: 0.15, syllableShift: 0.2, defaultStyle: 'exotic', minQualityScore: 64, allowEpithets: false,
  }),
  makeSub('alien_species', 'hiveminds', 'Essaims & consciences', 'Hive Minds', 'Sonorités synchronisées et sobres évoquant le collectif.', 'Tight synchronized forms evoking collective intelligence.', {
    linguisticProfile: 'dark_fantasy', secondaryProfiles: ['scifi'], methodWeights: { linguistic: 0.34, procedural: 0.30, semantic: 0.20, etymological: 0.08, compositional: 0.08, hybrid: 0 },
    concepts: ['harmony', 'shadow', 'chaos', 'star'], preferredRoots: ['Syn', 'Nyx', 'Nex', 'Umbr', 'Puls'], preferredEndings: ['oth', 'yx', 'um', 'on', 'eth'],
    hardnessBias: 0.55, syllableShift: 0.0, defaultStyle: 'mysterious', minQualityScore: 63, allowEpithets: false,
  }),
];

const STARSHIP_SUBCATEGORIES: SubcategoryProfile[] = [
  makeSub('starship', 'vessels', 'Vaisseaux spatiaux', 'Starships', 'Noms aérodynamiques courts évoquant vitesse et portée.', 'Sleek, short vessel names evoking velocity and range.', {
    linguisticProfile: 'scifi', secondaryProfiles: ['royal'], methodWeights: { semantic: 0.30, linguistic: 0.28, etymological: 0.20, procedural: 0.14, compositional: 0.08, hybrid: 0 },
    concepts: ['speed', 'star', 'sky', 'freedom'], preferredRoots: ['Nova', 'Veloc', 'Zephyr', 'Aegis', 'Vect'], preferredEndings: ['ion', 'is', 'ex', 'ara', 'or'],
    hardnessBias: 0.05, syllableShift: -0.3, defaultStyle: 'futuristic', minQualityScore: 66, allowEpithets: false,
  }),
  makeSub('starship', 'stations', 'Stations orbitales', 'Space Stations', 'Toponymes techniques stables, lisibles en radio.', 'Stable radio-clear orbital station designations.', {
    linguisticProfile: 'corporate', secondaryProfiles: ['scifi'], methodWeights: { etymological: 0.32, semantic: 0.28, linguistic: 0.20, compositional: 0.12, procedural: 0.08, hybrid: 0 },
    concepts: ['shield', 'clarity', 'star', 'trust'], preferredRoots: ['Orbi', 'Axi', 'Aegis', 'Lum', 'Sol'], preferredEndings: ['os', 'is', 'polis', 'um', 'a'],
    descriptorsFr: ['Station', 'Bastion', 'Relais'], descriptorsEn: ['Station', 'Beacon', 'Relay'],
    hardnessBias: -0.25, syllableShift: -0.1, defaultStyle: 'minimalist', minQualityScore: 67, allowEpithets: false,
  }),
];

const AI_BOT_SUBCATEGORIES: SubcategoryProfile[] = [
  makeSub('ai_bot', 'assistants', 'Assistants intelligents', 'Intelligent Assistants', 'Noms brefs, doux et faciles à prononcer à l’oral.', 'Short, warm, speakable assistant names.', {
    linguisticProfile: 'corporate', secondaryProfiles: ['celestial'], methodWeights: { linguistic: 0.34, procedural: 0.26, semantic: 0.24, etymological: 0.16, compositional: 0, hybrid: 0 },
    concepts: ['clarity', 'trust', 'harmony', 'innovation'], preferredRoots: ['Lum', 'Nov', 'Ver', 'Sol', 'Nova'], preferredEndings: ['a', 'o', 'ia', 'is', 'ora', 'en'],
    hardnessBias: -0.6, syllableShift: -0.6, defaultStyle: 'minimalist', minQualityScore: 70, allowEpithets: false,
  }),
  makeSub('ai_bot', 'autonomous_agents', 'Agents autonomes', 'Autonomous Agents', 'Formes techniques nettes orientées précision et vitesse.', 'Crisp technical names tuned for speed and precision.', {
    linguisticProfile: 'scifi', secondaryProfiles: ['corporate'], methodWeights: { procedural: 0.34, etymological: 0.24, linguistic: 0.22, semantic: 0.20, compositional: 0, hybrid: 0 },
    concepts: ['speed', 'innovation', 'clarity', 'star'], preferredRoots: ['Quanta', 'Nex', 'Syn', 'Vect', 'Kine', 'Axi'], preferredEndings: ['ix', 'ex', 'os', 'on', 'is', 'tron'],
    hardnessBias: 0.2, syllableShift: -0.5, defaultStyle: 'futuristic', minQualityScore: 69, allowEpithets: false,
  }),
];

const SCIFI_GENERAL_SUBCATEGORIES: SubcategoryProfile[] = [
  makeSub('sci-fi', 'technologies', 'Technologies avancées', 'Advanced Technologies', 'Néologismes scientifiques concis sans collage verbal.', 'Concise scientific coinages without clumsy verb glue.', {
    linguisticProfile: 'scifi', secondaryProfiles: ['corporate'], methodWeights: { etymological: 0.32, procedural: 0.28, semantic: 0.22, linguistic: 0.18, compositional: 0, hybrid: 0 },
    concepts: ['innovation', 'clarity', 'power', 'star'], preferredRoots: ['Quanta', 'Syn', 'Kine', 'Aether', 'Puls'], preferredEndings: ['is', 'on', 'ix', 'os', 'tron'],
    hardnessBias: 0.1, syllableShift: -0.4, defaultStyle: 'futuristic', minQualityScore: 68, allowEpithets: false,
  }),
  makeSub('sci-fi', 'organizations', 'Organisations futuristes', 'Futuristic Organizations', 'Titres institutionnels sobres et crédibles.', 'Credible, restrained institutional futurist names.', {
    linguisticProfile: 'corporate', secondaryProfiles: ['historical', 'scifi'], methodWeights: { compositional: 0.30, etymological: 0.30, semantic: 0.22, linguistic: 0.18, procedural: 0, hybrid: 0 },
    concepts: ['trust', 'star', 'shield', 'innovation'], preferredRoots: ['Aegis', 'Orbi', 'Ver', 'Axi', 'Terr'], preferredEndings: ['ia', 'um', 'or', 'os', 'en'],
    descriptorsFr: ['Consortium', 'Institut', 'Initiative'], descriptorsEn: ['Consortium', 'Institute', 'Initiative'],
    hardnessBias: -0.35, syllableShift: 0.1, defaultStyle: 'classic', minQualityScore: 68, allowEpithets: false,
  }),
];

const BRAND_SUBCATEGORIES: SubcategoryProfile[] = [
  makeSub('brand', 'luxury', 'Luxe & Maison', 'Luxury & Heritage', 'Voyelles rondes, sobriété patrimoniale et cadence élégante.', 'Rounded vowels, heritage restraint, and poised rhythm.', {
    linguisticProfile: 'royal', secondaryProfiles: ['corporate'], methodWeights: { etymological: 0.32, linguistic: 0.28, semantic: 0.24, procedural: 0.12, compositional: 0.04, hybrid: 0 },
    concepts: ['royalty', 'light', 'clarity', 'trust'], preferredRoots: ['Bell', 'Vair', 'Aur', 'Or', 'Sable'], preferredEndings: ['a', 'ia', 'elle', 'or', 'ea', 'ine', 'ra'],
    hardnessBias: -0.7, syllableShift: 0.0, defaultStyle: 'elegant', minQualityScore: 72, allowEpithets: false,
  }),
  makeSub('brand', 'tech', 'Tech & Innovation', 'Tech & Innovation', 'Formes nettes, mémorisables en 2–3 syllabes pour SaaS et produits.', 'Crisp 2–3 syllable forms built for SaaS and product recall.', {
    linguisticProfile: 'corporate', secondaryProfiles: ['scifi'], methodWeights: { etymological: 0.34, semantic: 0.32, linguistic: 0.24, procedural: 0.10, compositional: 0, hybrid: 0 },
    concepts: ['innovation', 'clarity', 'speed', 'trust'], preferredRoots: ['Nov', 'Lum', 'Axi', 'Vect', 'Nex', 'Syn'], preferredEndings: ['o', 'ix', 'is', 'en', 'ova', 'os', 'a'],
    hardnessBias: 0.1, syllableShift: -0.6, defaultStyle: 'minimalist', minQualityScore: 72, allowEpithets: false,
  }),
  makeSub('brand', 'fashion', 'Mode & Couture', 'Fashion & Apparel', 'Sonorités souples, modernes et phonogéniques.', 'Supple, modern, photogenic cadences for apparel.', {
    linguisticProfile: 'corporate', secondaryProfiles: ['royal'], methodWeights: { linguistic: 0.32, semantic: 0.26, etymological: 0.24, procedural: 0.18, compositional: 0, hybrid: 0 },
    concepts: ['harmony', 'craft', 'light', 'clarity'], preferredRoots: ['Moda', 'Loom', 'Velv', 'Maren', 'Sable'], preferredEndings: ['a', 'ella', 'ea', 'en', 'ra', 'ia'],
    hardnessBias: -0.55, syllableShift: -0.2, defaultStyle: 'elegant', minQualityScore: 71, allowEpithets: false,
  }),
  makeSub('brand', 'gaming_company', 'Studio Gaming', 'Gaming Company', 'Attaques vives et énergie de marque facile à scander.', 'Punchy attacks and chantable brand energy.', {
    linguisticProfile: 'gaming', secondaryProfiles: ['corporate', 'scifi'], methodWeights: { procedural: 0.30, semantic: 0.28, linguistic: 0.24, etymological: 0.12, compositional: 0.06, hybrid: 0 },
    concepts: ['power', 'speed', 'innovation', 'craft'], preferredRoots: ['Kova', 'Puls', 'Nex', 'Drak', 'Valk'], preferredEndings: ['ix', 'ex', 'or', 'on', 'a', 'ico'],
    hardnessBias: 0.45, syllableShift: -0.4, defaultStyle: 'epic', minQualityScore: 70, allowEpithets: false,
  }),
  makeSub('brand', 'finance', 'Finance & Confiance', 'Finance & Trust', 'Cadences stables, sérieuses et lisibles à l’international.', 'Stable, authoritative, globally legible names.', {
    linguisticProfile: 'corporate', secondaryProfiles: ['historical'], methodWeights: { etymological: 0.38, semantic: 0.26, linguistic: 0.22, procedural: 0.14, compositional: 0, hybrid: 0 },
    concepts: ['trust', 'shield', 'clarity', 'honor'], preferredRoots: ['Fidel', 'Ver', 'Aegis', 'Val', 'Cor'], preferredEndings: ['um', 'a', 'is', 'or', 'en', 'o'],
    hardnessBias: -0.25, syllableShift: -0.3, defaultStyle: 'classic', minQualityScore: 72, allowEpithets: false,
  }),
  makeSub('brand', 'creative_studio', 'Studio créatif', 'Creative Studio', 'Sonorités chaleureuses, artisanales et mémorables.', 'Warm, tactile, memorable studio identities.', {
    linguisticProfile: 'nature_ancient', secondaryProfiles: ['corporate', 'medieval'], methodWeights: { semantic: 0.30, etymological: 0.26, procedural: 0.22, linguistic: 0.18, compositional: 0.04, hybrid: 0 },
    concepts: ['craft', 'hearth', 'earth', 'harmony'], preferredRoots: ['Bram', 'Art', 'Loom', 'Maren', 'Kova'], preferredEndings: ['er', 'en', 'a', 'o', 'ico', 'an'],
    hardnessBias: -0.2, syllableShift: -0.3, defaultStyle: 'realistic', minQualityScore: 70, allowEpithets: false,
  }),
  makeSub('brand', 'architecture', 'Architecture & Design', 'Architecture & Design', 'Lignes pures, consonnes équilibrées et racines structurelles.', 'Clean lines, balanced consonants, and structural roots.', {
    linguisticProfile: 'historical', secondaryProfiles: ['corporate'], methodWeights: { etymological: 0.36, linguistic: 0.26, semantic: 0.24, procedural: 0.14, compositional: 0, hybrid: 0 },
    concepts: ['craft', 'clarity', 'eternity', 'earth'], preferredRoots: ['Arch', 'Form', 'Lith', 'Terr', 'Axi'], preferredEndings: ['a', 'os', 'um', 'is', 'en', 'ova'],
    hardnessBias: 0.0, syllableShift: -0.2, defaultStyle: 'minimalist', minQualityScore: 72, allowEpithets: false,
  }),
];

const STARTUP_SUBCATEGORIES: SubcategoryProfile[] = [
  makeSub('startup', 'ai', 'IA & DeepTech', 'AI & DeepTech', 'Néologismes courts à consonance scientifique nette.', 'Short scientific coinages with high clarity.', {
    linguisticProfile: 'scifi', secondaryProfiles: ['corporate'], methodWeights: { procedural: 0.34, linguistic: 0.28, semantic: 0.22, etymological: 0.16, compositional: 0, hybrid: 0 },
    concepts: ['innovation', 'clarity', 'speed', 'star'], preferredEndings: ['ix', 'is', 'on', 'os', 'a', 'yn'],
    hardnessBias: 0.15, syllableShift: -0.7, defaultStyle: 'futuristic', minQualityScore: 71, allowEpithets: false,
  }),
  makeSub('startup', 'fintech', 'FinTech & Confiance', 'FinTech & Trust', 'Cadences rassurantes, racines latines stables et lisibilité globale.', 'Reassuring cadences, stable Latin roots, global clarity.', {
    linguisticProfile: 'corporate', secondaryProfiles: ['historical'], methodWeights: { etymological: 0.34, semantic: 0.26, linguistic: 0.24, procedural: 0.16, compositional: 0, hybrid: 0 },
    concepts: ['trust', 'clarity', 'growth', 'shield'], preferredEndings: ['a', 'o', 'en', 'is', 'or', 'um', 'er'],
    hardnessBias: -0.3, syllableShift: -0.4, defaultStyle: 'classic', minQualityScore: 71, allowEpithets: false,
  }),
];

const GUILD_SUBCATEGORIES: SubcategoryProfile[] = [
  makeSub('guild', 'chivalric', 'Ordre chevaleresque', 'Chivalric Order', 'Titres nobles et symbolique d’égide, d’honneur et de lumière.', 'Noble titles and heraldic symbolism of shield and honor.', {
    linguisticProfile: 'royal', secondaryProfiles: ['medieval'], methodWeights: { compositional: 0.40, semantic: 0.24, etymological: 0.20, linguistic: 0.10, procedural: 0.06, hybrid: 0 },
    concepts: ['honor', 'shield', 'light', 'royalty'],
    descriptorsFr: ['Ordre', 'Compagnie', 'Garde', 'Confrérie'], descriptorsEn: ['Order', 'Company', 'Guard', 'Brotherhood'],
    epithetsFr: ['de l’Égide', 'du Serment', 'du Soleil Blanc'], epithetsEn: ['of the Aegis', 'of the Oath', 'of the White Sun'],
    hardnessBias: -0.1, syllableShift: 0.2, defaultStyle: 'noble', minQualityScore: 63, allowEpithets: true,
  }),
  makeSub('guild', 'shadow_clan', 'Syndicat des ombres', 'Shadow Syndicate', 'Structures compactes et sombres pour voleurs ou assassins.', 'Sharp dark structures for rogues and clandestine circles.', {
    linguisticProfile: 'dark_fantasy', secondaryProfiles: ['gaming'], methodWeights: { compositional: 0.34, semantic: 0.28, linguistic: 0.20, procedural: 0.12, etymological: 0.06, hybrid: 0 },
    concepts: ['shadow', 'mystery', 'blade', 'darkness'],
    descriptorsFr: ['Cercle', 'Pacte', 'Ligue', 'Griffe'], descriptorsEn: ['Circle', 'Pact', 'League', 'Talon'],
    epithetsFr: ['du Voile', 'de Minuit', 'Sans-Nom'], epithetsEn: ['of the Veil', 'of Midnight', 'the Nameless'],
    hardnessBias: 0.6, syllableShift: -0.1, defaultStyle: 'dark', minQualityScore: 63, allowEpithets: true,
  }),
  makeSub('guild', 'arcane_circle', 'Cercle arcanique', 'Arcane Circle', 'Conclaves de mages, d’archivistes et d’hermétistes.', 'Conclaves of scholars, mages, and seal-keepers.', {
    linguisticProfile: 'arcane_mystic', secondaryProfiles: ['historical'], methodWeights: { compositional: 0.34, etymological: 0.26, semantic: 0.22, linguistic: 0.12, procedural: 0.06, hybrid: 0 },
    concepts: ['arcane', 'wisdom', 'mystery', 'eternity'],
    descriptorsFr: ['Conclave', 'Cercle', 'Collège'], descriptorsEn: ['Conclave', 'Circle', 'Collegium'],
    epithetsFr: ['des Runes', 'du Sceau d’Argent'], epithetsEn: ['of Runes', 'of the Silver Seal'],
    hardnessBias: -0.35, syllableShift: 0.3, defaultStyle: 'mystical', minQualityScore: 64, allowEpithets: true,
  }),
  makeSub('guild', 'merchant_league', 'Ligue marchande', 'Merchant League', 'Compagnies maritimes, comptoirs et guildes d’artisans.', 'Maritime houses, trade guilds, and artisan leagues.', {
    linguisticProfile: 'medieval', secondaryProfiles: ['corporate'], methodWeights: { compositional: 0.34, semantic: 0.26, etymological: 0.22, linguistic: 0.12, procedural: 0.06, hybrid: 0 },
    concepts: ['craft', 'trust', 'sea', 'growth'],
    descriptorsFr: ['Compagnie', 'Hanse', 'Maison'], descriptorsEn: ['Company', 'League', 'House'],
    epithetsFr: ['du Port Libre', 'des Balanceurs'], epithetsEn: ['of the Free Port', 'of the Scales'],
    hardnessBias: -0.15, syllableShift: 0.0, defaultStyle: 'realistic', minQualityScore: 64, allowEpithets: true,
  }),
];

/** Infers engine N1 family, linguistic profile, contextual domain, and concepts for any of the 234 live generator IDs. */
function inferDefaultsForGenerator(id: string, legacyCategory: string): {
  familyId: EngineFamilyId;
  linguisticProfile: LinguisticProfileId;
  secondaryProfiles: LinguisticProfileId[];
  contextualDomain: ContextualDomain;
  concepts: SemanticConcept[];
  defaultStyle: StyleModifierId;
  allowEpithets: boolean;
  descriptorsFr?: string[];
  descriptorsEn?: string[];
  epithetsFr?: string[];
  epithetsEn?: string[];
} {
  const low = id.toLowerCase();

  if (/dragon|wyrm|drake/.test(low)) {
    return {
      familyId: 'creatures_animals', linguisticProfile: 'fantasy', secondaryProfiles: ['dark_fantasy', 'nordic'],
      contextualDomain: 'creature', concepts: ['fire', 'power', 'eternity', 'sky'], defaultStyle: 'powerful', allowEpithets: true,
      epithetsFr: ['l’Ancien', 'du Brasier', 'des Cimes'], epithetsEn: ['the Ancient', 'of the Blaze', 'of the Peaks'],
    };
  }
  if (/demon|infernal|abyss|necromanc|undead|zombie|lich|horror|cursed|dark|blood|reaper|plague|void/.test(low)) {
    return {
      familyId: 'dark_fantasy', linguisticProfile: 'demonic', secondaryProfiles: ['dark_fantasy'],
      contextualDomain: 'creature', concepts: ['darkness', 'corruption', 'shadow', 'death'], defaultStyle: 'dark', allowEpithets: true,
      epithetsFr: ['de l’Abîme', 'le Maudit', 'Voile-Noir'], epithetsEn: ['of the Pit', 'the Cursed', 'Blackveil'],
    };
  }
  if (/angel|seraph|celest|divine|holy|paladin|cleric|priest|light|halo|solar/.test(low)) {
    return {
      familyId: 'supernatural', linguisticProfile: 'celestial', secondaryProfiles: ['high_fantasy'],
      contextualDomain: 'character', concepts: ['divine', 'light', 'eternity', 'harmony'], defaultStyle: 'mystical', allowEpithets: true,
      epithetsFr: ['de l’Aurore', 'Porteur de Clarté'], epithetsEn: ['of Dawn', 'Lightbearer'],
    };
  }
  if (/vampire|gothic|witch|warlock|sorcer|wizard|mage|arcane|spell|magic|relic|artifact|alchemy|oracle|rune/.test(low)) {
    return {
      familyId: 'supernatural', linguisticProfile: 'arcane_mystic', secondaryProfiles: ['dark_fantasy', 'historical'],
      contextualDomain: 'character', concepts: ['arcane', 'mystery', 'wisdom', 'shadow'], defaultStyle: 'mystical', allowEpithets: true,
      epithetsFr: ['l’Arcaniste', 'du Cercle Scellé'], epithetsEn: ['the Arcanist', 'of the Sealed Circle'],
    };
  }
  if (/elf|fey|fairy|sylph|nymph|high_elf/.test(low)) {
    return {
      familyId: 'high_fantasy', linguisticProfile: 'high_fantasy', secondaryProfiles: ['celtic', 'celestial'],
      contextualDomain: 'character', concepts: ['light', 'nature', 'harmony', 'eternity'], defaultStyle: 'elegant', allowEpithets: true,
    };
  }
  if (/nordic|viking|valkyrie|jotun|frost|dwarf|runic|fjord/.test(low)) {
    return {
      familyId: 'mythology', linguisticProfile: 'nordic', secondaryProfiles: ['medieval'],
      contextualDomain: 'character', concepts: ['ice', 'honor', 'power', 'metal'], defaultStyle: 'medieval', allowEpithets: true,
    };
  }
  if (/celtic|druid|bard|moor|forest|nature|flora|fauna|botan|garden|mountain|river|ocean|island|eco|wild|beast|creature|animal|pet|horse|wolf|bird|cat|dog|fox|owl|griffin|phoenix|chimera|leviathan/.test(low)) {
    return {
      familyId: /pet|animal|creature|beast|griffin|phoenix|chimera|leviathan|horse|wolf|bird|cat|dog|fox|owl/.test(low) ? 'creatures_animals' : 'nature',
      linguisticProfile: 'nature_ancient', secondaryProfiles: ['celtic', 'fantasy'],
      contextualDomain: /pet|animal|creature|beast|griffin/.test(low) ? 'creature' : 'place',
      concepts: ['nature', 'freedom', 'wild', 'life'], defaultStyle: 'classic', allowEpithets: false,
    };
  }
  if (/anime|manga|samurai|shinobi|ninja|shogun|mecha|katana|oni|yokai|kami|shrine|magical_girl|isekai/.test(low)) {
    return {
      familyId: 'anime_manga', linguisticProfile: 'japanese', secondaryProfiles: ['eastern_myth', 'gaming'],
      contextualDomain: 'character', concepts: ['honor', 'blade', 'harmony', 'shadow'], defaultStyle: 'exotic', allowEpithets: false,
    };
  }
  if (/scifi|sci-fi|starship|planet|galaxy|nebula|space|alien|cyber|robot|android|quantum|interstellar|dystopian|utopian|mars|lunar|orbital|colony|terraform/.test(low)) {
    return {
      familyId: 'scifi', linguisticProfile: 'scifi', secondaryProfiles: ['corporate', 'gaming'],
      contextualDomain: 'place', concepts: ['star', 'innovation', 'speed', 'eternity'], defaultStyle: 'futuristic', allowEpithets: false,
    };
  }
  if (/api|app|software|cloud|code|database|server|os_|ai_|crypto|cyber_lab|math|theorem|fractal|geometric|algorithm|protocol|network|feature|browser_ext|opensource|scientific|framework|tech/.test(low)) {
    return {
      familyId: 'technology', linguisticProfile: 'scifi', secondaryProfiles: ['corporate'],
      contextualDomain: 'tech', concepts: ['innovation', 'clarity', 'speed', 'trust'], defaultStyle: 'minimalist', allowEpithets: false,
    };
  }
  if (/gamer|gaming|esport|clan|guild|boss|dungeon|loot|raid|pvp|rpg|quest|streamer|twitch|youtube|handle|team/.test(low)) {
    return {
      familyId: 'gaming', linguisticProfile: 'gaming', secondaryProfiles: ['fantasy', 'scifi'],
      contextualDomain: /guild|clan|team/.test(low) ? 'guild' : 'character',
      concepts: ['power', 'speed', 'shadow', 'honor'], defaultStyle: 'epic', allowEpithets: false,
      descriptorsFr: ['Ordre', 'Clan', 'Ligue', 'Équipe'], descriptorsEn: ['Order', 'Clan', 'League', 'Squad'],
    };
  }
  if (/kingdom|empire|realm|dynasty|castle|citadel|fortress|city|village|town|region|country|place|harbor|port|tavern|inn|temple|sanctuary|library|academy|resort|hotel|coworking/.test(low)) {
    return {
      familyId: 'places_geography', linguisticProfile: /kingdom|empire|dynasty/.test(low) ? 'royal' : 'medieval',
      secondaryProfiles: ['historical', 'fantasy'], contextualDomain: /kingdom|empire/.test(low) ? 'kingdom' : 'place',
      concepts: ['earth', 'royalty', 'hearth', 'shield'], defaultStyle: 'medieval', allowEpithets: false,
      descriptorsFr: ['Citadelle', 'Havre', 'Marche', 'Bastion'], descriptorsEn: ['Citadel', 'Haven', 'March', 'Bastion'],
    };
  }
  if (/baby_name|first_name|surname|family_name|character|mentor|hero|rival|warrior|knight|pirate|assassin|rogue|hunter|noble|monarch|captain/.test(low)) {
    return {
      familyId: low === 'baby_name' ? 'personal_names' : 'characters',
      linguisticProfile: low === 'baby_name' ? 'historical' : 'fantasy',
      secondaryProfiles: ['royal', 'medieval'], contextualDomain: 'character',
      concepts: ['honor', 'light', 'wisdom', 'freedom'], defaultStyle: 'classic', allowEpithets: low !== 'baby_name',
    };
  }
  if (/brand|business|startup|shop|store|agency|studio|company|product|service|domain|slogan|restaurant|coffee|bakery|food|jewelry|cosmetic|clothing|fitness|real_estate|architecture|decor|wedding|charity|marketing|ecommerce|culinary/.test(low) || legacyCategory === 'business') {
    return {
      familyId: 'business_brand', linguisticProfile: 'corporate', secondaryProfiles: ['royal', 'nature_ancient'],
      contextualDomain: 'business', concepts: ['clarity', 'trust', 'craft', 'growth'], defaultStyle: 'realistic', allowEpithets: false,
    };
  }
  if (/book|novel|poem|story|chapter|song|album|band|podcast|newsletter|blog|comic|publishing|myth|legend|era|history|chronicle|event|festival|board_game|videogame/.test(low)) {
    return {
      familyId: /myth|legend|history|era|chronicle/.test(low) ? 'history' : 'literature',
      linguisticProfile: 'historical', secondaryProfiles: ['fantasy', 'royal'],
      contextualDomain: 'creative', concepts: ['wisdom', 'eternity', 'mystery', 'harmony'], defaultStyle: 'classic', allowEpithets: false,
    };
  }
  return {
    familyId: legacyCategory === 'innovation' ? 'technology' : legacyCategory === 'creative' ? 'literature' : 'fantasy',
    linguisticProfile: 'fantasy', secondaryProfiles: ['historical', 'corporate'],
    contextualDomain: 'creative', concepts: ['power', 'clarity', 'mystery', 'honor'], defaultStyle: 'classic', allowEpithets: false,
  };
}

const FLAGSHIP_SUBCATEGORIES: Record<string, SubcategoryProfile[]> = {
  dragon: DRAGON_SUBCATEGORIES,
  wizard: WIZARD_SUBCATEGORIES,
  vampire: VAMPIRE_SUBCATEGORIES,
  elf: ELF_SUBCATEGORIES,
  abyssal_leviathan: ABYSSAL_DEMON_SUBCATEGORIES,
  kingdom: KINGDOM_SUBCATEGORIES,
  mythic_creature: MYTHIC_CREATURE_SUBCATEGORIES,
  cyberpunk: CYBERPUNK_SUBCATEGORIES,
  interstellar_empire: INTERSTELLAR_SUBCATEGORIES,
  alien_species: ALIEN_SPECIES_SUBCATEGORIES,
  starship: STARSHIP_SUBCATEGORIES,
  ai_bot: AI_BOT_SUBCATEGORIES,
  'sci-fi': SCIFI_GENERAL_SUBCATEGORIES,
  brand: BRAND_SUBCATEGORIES,
  startup: STARTUP_SUBCATEGORIES,
  guild: GUILD_SUBCATEGORIES,
};

function buildCatalog(): Record<string, CategoryEngineProfile> {
  const catalog: Record<string, CategoryEngineProfile> = {};

  for (const meta of ALL_GENERATORS_LIST) {
    const inf = inferDefaultsForGenerator(meta.id, meta.category);
    const rawSubs = FLAGSHIP_SUBCATEGORIES[meta.id] || PHASE3_EXTRA_SUBCATEGORIES[meta.id] || [];
    const subs: SubcategoryProfile[] = rawSubs.map((sub) => {
      const n4 = PHASE3_N4_ARCHETYPES[`${meta.id}:${sub.id}`];
      if (!n4 || n4.length === 0) return sub;
      return {
        ...sub,
        generationProfile: {
          ...sub.generationProfile,
          n4Archetypes: n4,
        },
      };
    });
    const scoringWeights = FAMILY_SCORING_WEIGHTS[inf.familyId] || DEFAULT_SCORING_WEIGHTS;

    catalog[meta.id] = {
      categoryId: meta.id,
      familyId: inf.familyId,
      labelFr: meta.shortTitle || meta.title,
      labelEn: meta.shortTitle || meta.title,
      contextualDomain: inf.contextualDomain,
      scoringWeights,
      defaultProfile: {
        id: `${meta.id}:default`,
        linguisticProfile: inf.linguisticProfile,
        secondaryProfiles: inf.secondaryProfiles,
        methodWeights: { ...BALANCED_WEIGHTS },
        concepts: inf.concepts,
        descriptorsFr: inf.descriptorsFr,
        descriptorsEn: inf.descriptorsEn,
        epithetsFr: inf.epithetsFr,
        epithetsEn: inf.epithetsEn,
        defaultStyle: inf.defaultStyle,
        minQualityScore: inf.familyId === 'business_brand' || inf.familyId === 'technology' ? 70 : 64,
        allowEpithets: inf.allowEpithets,
      },
      subcategories: subs,
      attestedOnly: meta.id === 'baby_name',
      strictCulturalScript: meta.id === 'anime' || meta.id === 'anime_hero' || meta.id === 'anime_rival' || meta.id === 'magical_girl' || meta.id === 'mecha_pilot' || meta.id === 'anime_school' || meta.id === 'anime_faction',
    };
  }

  return catalog;
}

export const ENGINE_CATEGORY_CATALOG: Record<string, CategoryEngineProfile> = buildCatalog();

export function getCategoryEngineProfile(generatorId: string): CategoryEngineProfile {
  return (
    ENGINE_CATEGORY_CATALOG[generatorId] || {
      categoryId: generatorId,
      familyId: 'fantasy',
      labelFr: generatorId,
      labelEn: generatorId,
      contextualDomain: 'creative',
      scoringWeights: DEFAULT_SCORING_WEIGHTS,
      defaultProfile: {
        id: `${generatorId}:default`,
        linguisticProfile: 'fantasy',
        secondaryProfiles: ['historical'],
        methodWeights: { ...BALANCED_WEIGHTS },
        concepts: ['mystery', 'honor', 'power'],
        defaultStyle: 'classic',
        minQualityScore: 60,
        allowEpithets: false,
      },
      subcategories: [],
    }
  );
}

export function getSubcategoryProfiles(generatorId: string): SubcategoryProfile[] {
  return getCategoryEngineProfile(generatorId).subcategories;
}

export function getAllFlagshipSubcategoryCount(): number {
  return Object.values(ENGINE_CATEGORY_CATALOG).reduce((s, c) => s + c.subcategories.length, 0);
}
