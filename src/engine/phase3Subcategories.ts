import type {
  GenerationMethod,
  GenerationProfile,
  N4Archetype,
  SubcategoryProfile,
} from './types';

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

const PLANET_SUBCATEGORIES: SubcategoryProfile[] = [
  makeSub(
    'planet',
    'terrestrial',
    'Mondes telluriques',
    'Terrestrial Worlds',
    'Noms fluides et organiques d’inspiration astronomique et classique.',
    'Fluid, grounded names inspired by classical astronomy.',
    {
      linguisticProfile: 'historical',
      secondaryProfiles: ['celestial', 'scifi'],
      methodWeights: { etymological: 0.34, linguistic: 0.28, semantic: 0.22, procedural: 0.12, compositional: 0.04, hybrid: 0 },
      concepts: ['earth', 'star', 'harmony', 'life'],
      preferredRoots: ['Terr', 'Aur', 'Orbi', 'Verd', 'Sol', 'Nova'],
      preferredEndings: ['a', 'ia', 'is', 'os', 'um', 'ora'],
      hardnessBias: -0.45,
      syllableShift: 0.2,
      defaultStyle: 'classic',
      minQualityScore: 67,
      allowEpithets: false,
    }
  ),
  makeSub(
    'planet',
    'gas_giant',
    'Géantes gazeuses',
    'Gas Giants',
    'Cadences amples et graves évoquant la masse, les vents et les anneaux.',
    'Sweeping resonant cadences evoking mass, rings, and storms.',
    {
      linguisticProfile: 'scifi',
      secondaryProfiles: ['royal', 'celestial'],
      methodWeights: { linguistic: 0.32, etymological: 0.28, semantic: 0.22, procedural: 0.14, compositional: 0.04, hybrid: 0 },
      concepts: ['storm', 'star', 'sky', 'power'],
      preferredRoots: ['Nebul', 'Zephyr', 'Bront', 'Heli', 'Astr', 'Bore'],
      preferredEndings: ['on', 'or', 'ion', 'us', 'os', 'ar'],
      hardnessBias: 0.25,
      syllableShift: 0.5,
      defaultStyle: 'epic',
      minQualityScore: 66,
      allowEpithets: false,
    }
  ),
  makeSub(
    'planet',
    'ice_world',
    'Planètes glacées',
    'Ice Worlds',
    'Phonétique cristalline boréale aux finales nettes et froides.',
    'Crystalline boreal phonetics with crisp frosted endings.',
    {
      linguisticProfile: 'nordic',
      secondaryProfiles: ['scifi'],
      methodWeights: { semantic: 0.32, linguistic: 0.30, procedural: 0.20, etymological: 0.14, compositional: 0.04, hybrid: 0 },
      concepts: ['ice', 'clarity', 'star', 'eternity'],
      preferredRoots: ['Cry', 'Glaci', 'Gel', 'Frost', 'Hrim', 'Snaer'],
      preferredEndings: ['nir', 'is', 'thyr', 'en', 'ia', 'os'],
      hardnessBias: -0.15,
      syllableShift: 0.0,
      defaultStyle: 'mysterious',
      minQualityScore: 66,
      allowEpithets: false,
    }
  ),
  makeSub(
    'planet',
    'volcanic',
    'Mondes volcaniques',
    'Volcanic Worlds',
    'Occlusives denses et racines ignées évoquant basalte et lave.',
    'Dense stops and igneous stems evoking basalt and magma.',
    {
      linguisticProfile: 'dark_fantasy',
      secondaryProfiles: ['scifi', 'demonic'],
      methodWeights: { semantic: 0.34, procedural: 0.24, linguistic: 0.24, etymological: 0.14, compositional: 0.04, hybrid: 0 },
      concepts: ['fire', 'earth', 'chaos', 'metal'],
      preferredRoots: ['Ign', 'Pyr', 'Volc', 'Krag', 'Cinder', 'Ferr'],
      preferredEndings: ['rax', 'or', 'os', 'ath', 'ar', 'ek'],
      hardnessBias: 0.85,
      syllableShift: -0.1,
      defaultStyle: 'powerful',
      minQualityScore: 65,
      allowEpithets: false,
    }
  ),
];

const WEAPON_SUBCATEGORIES: SubcategoryProfile[] = [
  makeSub(
    'weapon',
    'blade',
    'Épées & lames',
    'Swords & Blades',
    'Racines martiales et sonores conçues pour les lames légendaires.',
    'Martial resonant roots tailored for storied blades.',
    {
      linguisticProfile: 'medieval',
      secondaryProfiles: ['royal', 'fantasy'],
      methodWeights: { compositional: 0.32, semantic: 0.28, etymological: 0.22, linguistic: 0.12, procedural: 0.06, hybrid: 0 },
      concepts: ['blade', 'honor', 'light', 'metal'],
      preferredRoots: ['Ferr', 'Val', 'Aur', 'Aeg', 'Cor', 'Valk'],
      preferredEndings: ['dor', 'ar', 'orn', 'ric', 'mont', 'is'],
      epithetsFr: ['l’Aube Claire', 'Serment-de-Fer', 'Brise-Écu', 'du Roi'],
      epithetsEn: ['Dawnedge', 'Ironoath', 'Shieldbreaker', 'of the Crown'],
      descriptorsFr: ['Lame', 'Épée', 'Rapière'],
      descriptorsEn: ['Blade', 'Sword', 'Brand'],
      hardnessBias: 0.3,
      syllableShift: 0.1,
      defaultStyle: 'epic',
      minQualityScore: 65,
      allowEpithets: true,
    }
  ),
  makeSub(
    'weapon',
    'arcane_staff',
    'Bâtons arcaniques',
    'Arcane Staves',
    'Cadences mystiques de verre, de rune et d’éther.',
    'Mystical cadences of glass, rune, and celestial ether.',
    {
      linguisticProfile: 'arcane_mystic',
      secondaryProfiles: ['celestial', 'high_fantasy'],
      methodWeights: { etymological: 0.32, compositional: 0.26, linguistic: 0.22, semantic: 0.14, procedural: 0.06, hybrid: 0 },
      concepts: ['arcane', 'wisdom', 'star', 'mystery'],
      preferredRoots: ['Arc', 'Thaum', 'Aether', 'Glyph', 'Sigm', 'Astr'],
      preferredEndings: ['is', 'ion', 'eth', 'ora', 'yx', 'os'],
      epithetsFr: ['des Étoiles', 'du Cercle Scellé', 'Sceptre d’Éther'],
      epithetsEn: ['of Stars', 'of the Sealed Circle', 'Aether Scepter'],
      descriptorsFr: ['Bâton', 'Sceptre', 'Crosse'],
      descriptorsEn: ['Staff', 'Scepter', 'Crook'],
      hardnessBias: -0.5,
      syllableShift: 0.3,
      defaultStyle: 'mystical',
      minQualityScore: 66,
      allowEpithets: true,
    }
  ),
  makeSub(
    'weapon',
    'nordic_axe',
    'Haches nordiques',
    'Nordic Axes',
    'Consonnes rudes et finales scandinaves (gard, orn, ulf, bane).',
    'Rugged consonants and Nordic endings (gard, orn, ulf, bane).',
    {
      linguisticProfile: 'nordic',
      secondaryProfiles: ['medieval'],
      methodWeights: { semantic: 0.34, compositional: 0.26, linguistic: 0.20, etymological: 0.12, procedural: 0.08, hybrid: 0 },
      concepts: ['power', 'ice', 'storm', 'metal'],
      preferredRoots: ['Frost', 'Grim', 'Storm', 'Hrim', 'Ferr', 'Valkyr'],
      preferredEndings: ['orn', 'ulf', 'gard', 'bane', 'vik', 'ek'],
      epithetsFr: ['Brise-Givre', 'Morsure-de-Fer', 'du Fjord'],
      epithetsEn: ['Frostcleaver', 'Ironbite', 'of the Fjord'],
      descriptorsFr: ['Hache', 'Hallebarde', 'Cognée'],
      descriptorsEn: ['Axe', 'Cleaver', 'Halberd'],
      hardnessBias: 0.85,
      syllableShift: -0.2,
      defaultStyle: 'powerful',
      minQualityScore: 64,
      allowEpithets: true,
    }
  ),
  makeSub(
    'weapon',
    'shadow_dagger',
    'Dagues d’ombre',
    'Shadow Daggers',
    'Noms courts, sifflants et incisifs pour armes furtives.',
    'Short, sharp, sibilant forms tailored for stealth blades.',
    {
      linguisticProfile: 'dark_fantasy',
      secondaryProfiles: ['gaming'],
      methodWeights: { linguistic: 0.34, semantic: 0.28, procedural: 0.18, compositional: 0.12, etymological: 0.08, hybrid: 0 },
      concepts: ['shadow', 'speed', 'blade', 'death'],
      preferredRoots: ['Noct', 'Nyx', 'Umbr', 'Vex', 'Sable', 'Kage'],
      preferredEndings: ['yx', 'veil', 'nox', 'is', 'eth', 'ix'],
      epithetsFr: ['Silencieuse', 'du Voile', 'de Minuit'],
      epithetsEn: ['Quietfang', 'of the Veil', 'of Midnight'],
      descriptorsFr: ['Dague', 'Stylet', 'Lame'],
      descriptorsEn: ['Dagger', 'Stiletto', 'Shiv'],
      hardnessBias: 0.45,
      syllableShift: -0.6,
      defaultStyle: 'dark',
      minQualityScore: 65,
      allowEpithets: true,
    }
  ),
  makeSub(
    'weapon',
    'legendary_bow',
    'Arcs légendaires',
    'Legendary Bows',
    'Liquides souples inspirées du vent, de la canopée et de la lune.',
    'Supple liquids evoking wind, forest canopy, and moonlight.',
    {
      linguisticProfile: 'celtic',
      secondaryProfiles: ['high_fantasy', 'nature_ancient'],
      methodWeights: { semantic: 0.32, linguistic: 0.28, compositional: 0.18, etymological: 0.14, procedural: 0.08, hybrid: 0 },
      concepts: ['nature', 'freedom', 'speed', 'sky'],
      preferredRoots: ['Sylv', 'Zephyr', 'Fael', 'Lune', 'Thorn', 'Bry'],
      preferredEndings: ['wyn', 'wen', 'gale', 'en', 'ael', 'las'],
      epithetsFr: ['Vent-Clair', 'de la Canopée', 'Chant-de-Lune'],
      epithetsEn: ['Clearwind', 'of the Canopy', 'Moonsong'],
      descriptorsFr: ['Arc', 'Grand-Arc', 'Flèche'],
      descriptorsEn: ['Bow', 'Longbow', 'Recurve'],
      hardnessBias: -0.65,
      syllableShift: 0.0,
      defaultStyle: 'elegant',
      minQualityScore: 65,
      allowEpithets: true,
    }
  ),
];

const SACRED_ARTIFACT_SUBCATEGORIES: SubcategoryProfile[] = [
  makeSub(
    'sacred_artifact',
    'celestial_relic',
    'Reliques célestes',
    'Celestial Relics',
    'Voyelles lumineuses et finales théophores pour objets sacrés.',
    'Luminous vowels and theophoric endings for hallowed objects.',
    {
      linguisticProfile: 'celestial',
      secondaryProfiles: ['high_fantasy'],
      methodWeights: { etymological: 0.34, compositional: 0.28, linguistic: 0.22, semantic: 0.12, procedural: 0.04, hybrid: 0 },
      concepts: ['divine', 'light', 'eternity', 'star'],
      preferredRoots: ['Seraph', 'Cael', 'Lum', 'Sol', 'Aur', 'Astr'],
      preferredEndings: ['iel', 'ael', 'ora', 'ion', 'sol', 'um'],
      descriptorsFr: ['Relique', 'Calice', 'Lanternes'],
      descriptorsEn: ['Relic', 'Chalice', 'Censer'],
      epithetsFr: ['de l’Aurore', 'du Firmament', 'Consacré'],
      epithetsEn: ['of Dawn', 'of the Firmament', 'the Hallowed'],
      hardnessBias: -0.85,
      syllableShift: 0.4,
      defaultStyle: 'noble',
      minQualityScore: 67,
      allowEpithets: true,
    }
  ),
  makeSub(
    'sacred_artifact',
    'ancient_crown',
    'Couronnes anciennes',
    'Ancient Crowns',
    'Lexique dynastique et patricien d’autorité séculaire.',
    'Dynastic patrician lexicon of enduring sovereignty.',
    {
      linguisticProfile: 'royal',
      secondaryProfiles: ['historical'],
      methodWeights: { compositional: 0.34, etymological: 0.32, semantic: 0.20, linguistic: 0.10, procedural: 0.04, hybrid: 0 },
      concepts: ['royalty', 'honor', 'eternity', 'trust'],
      preferredRoots: ['Cor', 'Reg', 'Aev', 'Aur', 'Val', 'Ver'],
      preferredEndings: ['ia', 'or', 'dor', 'mont', 'ium', 'us'],
      descriptorsFr: ['Couronne', 'Diadème', 'Sceau'],
      descriptorsEn: ['Crown', 'Diadem', 'Seal'],
      epithetsFr: ['des Rois', 'de l’Âge d’Or', 'Inaltérable'],
      epithetsEn: ['of Kings', 'of the Golden Age', 'Undying'],
      hardnessBias: -0.35,
      syllableShift: 0.3,
      defaultStyle: 'ancient',
      minQualityScore: 67,
      allowEpithets: true,
    }
  ),
  makeSub(
    'sacred_artifact',
    'oracle_vessel',
    'Vases & oracles',
    'Oracle Vessels',
    'Racines grecques et arcaniques liées à la vision et aux présages.',
    'Greek and arcane stems tied to augury and prophecy.',
    {
      linguisticProfile: 'historical',
      secondaryProfiles: ['arcane_mystic'],
      methodWeights: { etymological: 0.38, semantic: 0.26, linguistic: 0.20, compositional: 0.12, procedural: 0.04, hybrid: 0 },
      concepts: ['wisdom', 'mystery', 'arcane', 'clarity'],
      preferredRoots: ['Soph', 'Omen', 'Chron', 'Thaum', 'Enig', 'Myst'],
      preferredEndings: ['os', 'um', 'is', 'eth', 'ora', 'ion'],
      descriptorsFr: ['Miroir', 'Urne', 'Astrolabe'],
      descriptorsEn: ['Mirror', 'Vessel', 'Orrery'],
      epithetsFr: ['des Présages', 'du Temps Long'],
      epithetsEn: ['of Omens', 'of Deep Time'],
      hardnessBias: -0.2,
      syllableShift: 0.2,
      defaultStyle: 'mystical',
      minQualityScore: 66,
      allowEpithets: true,
    }
  ),
  makeSub(
    'sacred_artifact',
    'forbidden_seal',
    'Sceaux interdits',
    'Forbidden Seals',
    'Tonalités sombres et sévères pour reliques proscrites ou scellées.',
    'Stark solemn tones for proscribed or bound artifacts.',
    {
      linguisticProfile: 'demonic',
      secondaryProfiles: ['dark_fantasy', 'arcane_mystic'],
      methodWeights: { semantic: 0.32, compositional: 0.26, etymological: 0.22, linguistic: 0.14, procedural: 0.06, hybrid: 0 },
      concepts: ['corruption', 'darkness', 'mystery', 'eternity'],
      preferredRoots: ['Tenebr', 'Mal', 'Omen', 'Necr', 'Sepul', 'Vex'],
      preferredEndings: ['oth', 'vorn', 'mord', 'eth', 'ul', 'yx'],
      descriptorsFr: ['Sceau', 'Codex', 'Clé'],
      descriptorsEn: ['Seal', 'Codex', 'Key'],
      epithetsFr: ['du Gouffre', 'Scellé', 'Interdit'],
      epithetsEn: ['of the Rift', 'Bound', 'Forbidden'],
      hardnessBias: 0.75,
      syllableShift: 0.1,
      defaultStyle: 'dark',
      minQualityScore: 65,
      allowEpithets: true,
    }
  ),
];

const MAGIC_RELIC_SUBCATEGORIES: SubcategoryProfile[] = [
  makeSub('magic_relic', 'arcane_tome', 'Grimoires anciens', 'Arcane Tomes', 'Titres savants et latinisés pour codex et manuels occultes.', 'Scholarly Latinate names for codices and spellbooks.', {
    linguisticProfile: 'historical', secondaryProfiles: ['arcane_mystic'], methodWeights: { etymological: 0.36, compositional: 0.30, semantic: 0.20, linguistic: 0.10, procedural: 0.04, hybrid: 0 },
    concepts: ['wisdom', 'arcane', 'eternity', 'mystery'], preferredRoots: ['Chron', 'Thaum', 'Arc', 'Soph', 'Sigm'], preferredEndings: ['um', 'us', 'is', 'eth', 'os'],
    descriptorsFr: ['Grimoire', 'Codex', 'Livre'], descriptorsEn: ['Grimoire', 'Codex', 'Tome'],
    hardnessBias: -0.25, syllableShift: 0.4, defaultStyle: 'ancient', minQualityScore: 66, allowEpithets: true,
    epithetsFr: ['des Sceaux', 'des Ombres Claires'], epithetsEn: ['of Seals', 'of Pale Shadows'],
  }),
  makeSub('magic_relic', 'rune_talisman', 'Talismans runiques', 'Rune Talismans', 'Morphèmes nordiques ciselés pour amulettes gravées.', 'Chiseled Nordic morphemes for carved amulets.', {
    linguisticProfile: 'nordic', secondaryProfiles: ['arcane_mystic'], methodWeights: { semantic: 0.34, linguistic: 0.28, compositional: 0.18, etymological: 0.14, procedural: 0.06, hybrid: 0 },
    concepts: ['arcane', 'shield', 'ice', 'honor'], preferredRoots: ['Run', 'Glyph', 'Aeg', 'Snaer', 'Thorn'], preferredEndings: ['nir', 'orn', 'heim', 'en', 'gard'],
    descriptorsFr: ['Talisman', 'Rune', 'Médaillon'], descriptorsEn: ['Talisman', 'Rune', 'Ward'],
    hardnessBias: 0.35, syllableShift: -0.2, defaultStyle: 'medieval', minQualityScore: 65, allowEpithets: false,
  }),
  makeSub('magic_relic', 'alchemical_core', 'Cœurs alchimiques', 'Alchemical Cores', 'Néologismes cristallins évoquant essence, lumière et synthèse.', 'Crystalline coinages evoking essence, light, and synthesis.', {
    linguisticProfile: 'arcane_mystic', secondaryProfiles: ['scifi'], methodWeights: { procedural: 0.28, semantic: 0.28, linguistic: 0.24, etymological: 0.16, compositional: 0.04, hybrid: 0 },
    concepts: ['innovation', 'arcane', 'fire', 'clarity'], preferredRoots: ['Aether', 'Lum', 'Pyr', 'Cry', 'Syn'], preferredEndings: ['ix', 'is', 'ora', 'ion', 'a'],
    descriptorsFr: ['Cœur', 'Fiole', 'Prisme'], descriptorsEn: ['Core', 'Phial', 'Prism'],
    hardnessBias: -0.1, syllableShift: -0.3, defaultStyle: 'mystical', minQualityScore: 66, allowEpithets: false,
  }),
];

const SECRET_ORDER_SUBCATEGORIES: SubcategoryProfile[] = [
  makeSub('secret_order', 'scholar_cabal', 'Cabale d’érudits', 'Scholar Cabal', 'Titres discrets et savants pour cercles d’archives cachées.', 'Discreet scholarly titles for hidden archive circles.', {
    linguisticProfile: 'historical', secondaryProfiles: ['arcane_mystic'], methodWeights: { compositional: 0.38, etymological: 0.28, semantic: 0.20, linguistic: 0.10, procedural: 0.04, hybrid: 0 },
    concepts: ['wisdom', 'mystery', 'eternity', 'trust'], preferredRoots: ['Soph', 'Chron', 'Arc', 'Ver', 'Sigm'], preferredEndings: ['um', 'ia', 'is', 'os', 'en'],
    descriptorsFr: ['Société', 'Collège', 'Conclave'], descriptorsEn: ['Society', 'Collegium', 'Conclave'],
    epithetsFr: ['du Parchemin Gris', 'de la Veille'], epithetsEn: ['of the Grey Scroll', 'of the Vigil'],
    hardnessBias: -0.3, syllableShift: 0.2, defaultStyle: 'classic', minQualityScore: 66, allowEpithets: true,
  }),
  makeSub('secret_order', 'obsidian_circle', 'Cercle d’obsidienne', 'Obsidian Circle', 'Sonorités feutrées et sévères pour sociétés nocturnes.', 'Muted stern forms for nocturnal clandestine orders.', {
    linguisticProfile: 'dark_fantasy', secondaryProfiles: ['royal'], methodWeights: { compositional: 0.36, semantic: 0.28, linguistic: 0.20, etymological: 0.10, procedural: 0.06, hybrid: 0 },
    concepts: ['shadow', 'darkness', 'power', 'mystery'], preferredRoots: ['Noct', 'Umbr', 'Sable', 'Omen', 'Tenebr'], preferredEndings: ['veil', 'oth', 'nox', 'eth', 'is'],
    descriptorsFr: ['Cercle', 'Loge', 'Pacte'], descriptorsEn: ['Circle', 'Lodge', 'Covenant'],
    epithetsFr: ['d’Obsidienne', 'du Voile Noir'], epithetsEn: ['of Obsidian', 'of the Black Veil'],
    hardnessBias: 0.55, syllableShift: 0.0, defaultStyle: 'dark', minQualityScore: 65, allowEpithets: true,
  }),
  makeSub('secret_order', 'oath_keepers', 'Gardiens du serment', 'Oath Keepers', 'Cadences solennelles pour fraternités protectrices.', 'Solemn cadences for sworn guardian brotherhoods.', {
    linguisticProfile: 'royal', secondaryProfiles: ['medieval'], methodWeights: { compositional: 0.40, semantic: 0.24, etymological: 0.20, linguistic: 0.10, procedural: 0.06, hybrid: 0 },
    concepts: ['honor', 'shield', 'trust', 'light'], preferredRoots: ['Aeg', 'Fidel', 'Val', 'Cor', 'Aur'], preferredEndings: ['mont', 'crest', 'dor', 'or', 'ric'],
    descriptorsFr: ['Ordre', 'Garde', 'Fraternité'], descriptorsEn: ['Order', 'Watch', 'Brotherhood'],
    epithetsFr: ['du Serment Blanc', 'du Sceau d’Or'], epithetsEn: ['of the White Oath', 'of the Golden Seal'],
    hardnessBias: -0.15, syllableShift: 0.2, defaultStyle: 'noble', minQualityScore: 66, allowEpithets: true,
  }),
];

const ROYAL_KNIGHT_SUBCATEGORIES: SubcategoryProfile[] = [
  makeSub('royal_knight_order', 'sun_paladins', 'Paladins du soleil', 'Sun Paladins', 'Noms lumineux et héroïques d’inspiration héraldique.', 'Luminous heroic names rooted in heraldic motifs.', {
    linguisticProfile: 'celestial', secondaryProfiles: ['royal'], methodWeights: { compositional: 0.38, etymological: 0.28, semantic: 0.20, linguistic: 0.10, procedural: 0.04, hybrid: 0 },
    concepts: ['light', 'divine', 'honor', 'shield'], preferredRoots: ['Sol', 'Heli', 'Aur', 'Cael', 'Seraph'], preferredEndings: ['iel', 'ion', 'or', 'sol', 'ia'],
    descriptorsFr: ['Ordre', 'Croisade', 'Égide'], descriptorsEn: ['Order', 'Host', 'Aegis'],
    epithetsFr: ['du Soleil Levant', 'd’Aurore'], epithetsEn: ['of the Rising Sun', 'of Dawn'],
    hardnessBias: -0.6, syllableShift: 0.3, defaultStyle: 'noble', minQualityScore: 66, allowEpithets: true,
  }),
  makeSub('royal_knight_order', 'iron_wardens', 'Gardiens de fer', 'Iron Wardens', 'Consonnes solides évoquant armure, muraille et devoir.', 'Sturdy consonants evoking armor, rampart, and duty.', {
    linguisticProfile: 'medieval', secondaryProfiles: ['nordic'], methodWeights: { compositional: 0.36, semantic: 0.28, linguistic: 0.20, etymological: 0.10, procedural: 0.06, hybrid: 0 },
    concepts: ['metal', 'shield', 'honor', 'power'], preferredRoots: ['Ferr', 'Alder', 'Thorn', 'Bront', 'Aeg'], preferredEndings: ['gard', 'burg', 'mont', 'orn', 'ric'],
    descriptorsFr: ['Garde', 'Compagnie', 'Rempart'], descriptorsEn: ['Guard', 'Company', 'Bulwark'],
    epithetsFr: ['de Fer', 'de la Citadelle'], epithetsEn: ['of Iron', 'of the Citadel'],
    hardnessBias: 0.65, syllableShift: 0.0, defaultStyle: 'medieval', minQualityScore: 65, allowEpithets: true,
  }),
  makeSub('royal_knight_order', 'crown_lancers', 'Lanciers de la couronne', 'Crown Lancers', 'Stature noble et rapide dédiée aux cavaleries royales.', 'Swift noble stature for royal cavalry orders.', {
    linguisticProfile: 'royal', secondaryProfiles: ['historical'], methodWeights: { compositional: 0.38, semantic: 0.24, etymological: 0.24, linguistic: 0.10, procedural: 0.04, hybrid: 0 },
    concepts: ['royalty', 'speed', 'honor', 'blade'], preferredRoots: ['Reg', 'Cor', 'Val', 'Vair', 'Or'], preferredEndings: ['crest', 'dor', 'mont', 'ia', 'ar'],
    descriptorsFr: ['Lanciers', 'Escadron', 'Maison'], descriptorsEn: ['Lancers', 'Banner', 'House'],
    epithetsFr: ['de la Couronne', 'du Lys Blanc'], epithetsEn: ['of the Crown', 'of the White Crest'],
    hardnessBias: -0.2, syllableShift: 0.1, defaultStyle: 'epic', minQualityScore: 66, allowEpithets: true,
  }),
];

const SHADOW_ASSASSIN_SUBCATEGORIES: SubcategoryProfile[] = [
  makeSub('shadow_assassin_guild', 'silent_blades', 'Lames silencieuses', 'Silent Blades', 'Noms courts et acérés sans emphase inutile.', 'Short, razor-sharp names without bloated modifiers.', {
    linguisticProfile: 'dark_fantasy', secondaryProfiles: ['gaming'], methodWeights: { compositional: 0.32, semantic: 0.30, linguistic: 0.22, procedural: 0.10, etymological: 0.06, hybrid: 0 },
    concepts: ['blade', 'shadow', 'speed', 'death'], preferredRoots: ['Noct', 'Nyx', 'Umbr', 'Sable', 'Vex'], preferredEndings: ['yx', 'veil', 'nox', 'is', 'eth'],
    descriptorsFr: ['Lame', 'Guilde', 'Griffe'], descriptorsEn: ['Blade', 'Guild', 'Talon'],
    epithetsFr: ['Sans-Bruit', 'd’Ombre'], epithetsEn: ['Silent', 'of Shadow'],
    hardnessBias: 0.45, syllableShift: -0.5, defaultStyle: 'dark', minQualityScore: 65, allowEpithets: true,
  }),
  makeSub('shadow_assassin_guild', 'night_lotus', 'Lotus nocturne', 'Night Lotus', 'Influence japonaise sobre et poétique (kage, yami, ren, shiro).', 'Restrained Japanese-inspired poise (kage, yami, ren).', {
    linguisticProfile: 'japanese', secondaryProfiles: ['eastern_myth'], methodWeights: { semantic: 0.34, linguistic: 0.30, compositional: 0.18, etymological: 0.12, procedural: 0.06, hybrid: 0 },
    concepts: ['shadow', 'blade', 'harmony', 'mystery'], preferredRoots: ['Kage', 'Yami', 'Ren', 'Kuro', 'Kaze', 'Aka'], preferredEndings: ['ken', 'to', 'mori', 'ra', 'i'],
    descriptorsFr: ['Clan', 'Fleur', 'Cercle'], descriptorsEn: ['Clan', 'Lotus', 'Fold'],
    hardnessBias: -0.35, syllableShift: -0.2, defaultStyle: 'exotic', minQualityScore: 65, allowEpithets: false,
  }),
  makeSub('shadow_assassin_guild', 'venom_syndicate', 'Syndicat du venin', 'Venom Syndicate', 'Sonorités abrasives orientées corruption et clandestinité.', 'Abrasive cadences tuned to poison and underworld pacts.', {
    linguisticProfile: 'demonic', secondaryProfiles: ['dark_fantasy'], methodWeights: { semantic: 0.32, compositional: 0.28, procedural: 0.20, linguistic: 0.14, etymological: 0.06, hybrid: 0 },
    concepts: ['corruption', 'darkness', 'chaos', 'shadow'], preferredRoots: ['Mal', 'Vex', 'Cruor', 'Mor', 'Bane'], preferredEndings: ['mord', 'oth', 'rak', 'esh', 'az'],
    descriptorsFr: ['Syndicat', 'Pacte', 'Dard'], descriptorsEn: ['Syndicate', 'Pact', 'Sting'],
    hardnessBias: 0.85, syllableShift: -0.2, defaultStyle: 'dark', minQualityScore: 64, allowEpithets: false,
  }),
];

const VAMPIRE_COVEN_SUBCATEGORIES: SubcategoryProfile[] = [
  makeSub('vampire_coven', 'elder_court', 'Cour des anciens', 'Elder Court', 'Noms patriciens solennels pour lignées millénaires.', 'Solemn patrician names for millennial kindred courts.', {
    linguisticProfile: 'historical', secondaryProfiles: ['royal', 'dark_fantasy'], methodWeights: { compositional: 0.36, etymological: 0.30, semantic: 0.20, linguistic: 0.10, procedural: 0.04, hybrid: 0 },
    concepts: ['eternity', 'royalty', 'blood', 'wisdom'], preferredRoots: ['Vlad', 'Drac', 'Aev', 'Chron', 'Vesp'], preferredEndings: ['ius', 'more', 'vaine', 'mont', 'or'],
    descriptorsFr: ['Cour', 'Maison', 'Lignée'], descriptorsEn: ['Court', 'House', 'Lineage'],
    epithetsFr: ['des Anciens', 'de la Longue Nuit'], epithetsEn: ['of Elders', 'of the Long Night'],
    hardnessBias: -0.1, syllableShift: 0.4, defaultStyle: 'ancient', minQualityScore: 66, allowEpithets: true,
  }),
  makeSub('vampire_coven', 'crimson_conclave', 'Conclave cramoisi', 'Crimson Conclave', 'Cadences gothiques intenses autour du sang et du velours.', 'Rich gothic cadences centered on crimson and velvet.', {
    linguisticProfile: 'royal', secondaryProfiles: ['dark_fantasy'], methodWeights: { compositional: 0.34, semantic: 0.30, etymological: 0.22, linguistic: 0.10, procedural: 0.04, hybrid: 0 },
    concepts: ['blood', 'royalty', 'darkness', 'mystery'], preferredRoots: ['Carm', 'Sangu', 'Velv', 'Cor', 'Vesp'], preferredEndings: ['crest', 'mont', 'vaine', 'ia', 'elle'],
    descriptorsFr: ['Conclave', 'Coven', 'Calice'], descriptorsEn: ['Conclave', 'Coven', 'Chalice'],
    epithetsFr: ['Cramoisi', 'de Velours Noir'], epithetsEn: ['Crimson', 'of Black Velvet'],
    hardnessBias: -0.4, syllableShift: 0.2, defaultStyle: 'elegant', minQualityScore: 66, allowEpithets: true,
  }),
  makeSub('vampire_coven', 'nocturne_circle', 'Cercle nocturne', 'Nocturne Circle', 'Sifflantes discrètes évoquant la brume et la nuit urbaine.', 'Quiet sibilants evoking mist and nocturnal elegance.', {
    linguisticProfile: 'dark_fantasy', secondaryProfiles: ['arcane_mystic', 'celtic'], methodWeights: { linguistic: 0.32, semantic: 0.30, compositional: 0.20, etymological: 0.12, procedural: 0.06, hybrid: 0 },
    concepts: ['shadow', 'mystery', 'darkness', 'eternity'], preferredRoots: ['Noct', 'Umbr', 'Raven', 'Sable', 'Osten'], preferredEndings: ['veil', 'more', 'nox', 'eth', 'mere'],
    descriptorsFr: ['Cercle', 'Veille', 'Sanctuaire'], descriptorsEn: ['Circle', 'Vigil', 'Sanctum'],
    hardnessBias: 0.2, syllableShift: 0.0, defaultStyle: 'mysterious', minQualityScore: 65, allowEpithets: false,
  }),
];

const DESERT_EMPIRE_SUBCATEGORIES: SubcategoryProfile[] = [
  makeSub('desert_empire', 'solar_dynasty', 'Dynastie solaire', 'Solar Dynasty', 'Voyelles lumineuses et racines d’or et de firmament.', 'Bright open vowels built on gold and sunlit sky.', {
    linguisticProfile: 'royal', secondaryProfiles: ['historical'], methodWeights: { etymological: 0.34, compositional: 0.30, semantic: 0.20, linguistic: 0.12, procedural: 0.04, hybrid: 0 },
    concepts: ['fire', 'light', 'royalty', 'eternity'], preferredRoots: ['Sol', 'Heli', 'Aur', 'Qar', 'Zaph'], preferredEndings: ['ia', 'or', 'ar', 'ion', 'os'],
    descriptorsFr: ['Dynastie', 'Empire', 'Trône'], descriptorsEn: ['Dynasty', 'Empire', 'Throne'],
    hardnessBias: -0.3, syllableShift: 0.4, defaultStyle: 'noble', minQualityScore: 66, allowEpithets: false,
  }),
  makeSub('desert_empire', 'sand_sultanate', 'Sultanat des sables', 'Sand Sultanate', 'Racines désertiques sobres sans cliché caricatural.', 'Sober desert roots avoiding cliché exaggerations.', {
    linguisticProfile: 'historical', secondaryProfiles: ['nature_ancient', 'royal'], methodWeights: { semantic: 0.34, linguistic: 0.26, compositional: 0.22, etymological: 0.14, procedural: 0.04, hybrid: 0 },
    concepts: ['earth', 'freedom', 'wisdom', 'royalty'], preferredRoots: ['Sahr', 'Dune', 'Qar', 'Terr', 'Mar'], preferredEndings: ['ar', 'a', 'an', 'ia', 'polis'],
    descriptorsFr: ['Sultanat', 'Oasis', 'Émirat'], descriptorsEn: ['Sultanate', 'Oasis', 'Dominion'],
    hardnessBias: 0.1, syllableShift: 0.2, defaultStyle: 'exotic', minQualityScore: 65, allowEpithets: false,
  }),
  makeSub('desert_empire', 'dune_republic', 'République des dunes', 'Dune Republic', 'Toponymes commerciaux et maritimes de routes caravanières.', 'Trade-route toponyms for merchant desert republics.', {
    linguisticProfile: 'corporate', secondaryProfiles: ['historical'], methodWeights: { compositional: 0.32, semantic: 0.28, etymological: 0.24, linguistic: 0.12, procedural: 0.04, hybrid: 0 },
    concepts: ['trust', 'earth', 'growth', 'clarity'], preferredRoots: ['Dune', 'Terr', 'Or', 'Ver', 'Nov'], preferredEndings: ['is', 'a', 'os', 'um', 'en'],
    descriptorsFr: ['Ligue', 'République', 'Comptoir'], descriptorsEn: ['League', 'Republic', 'Compact'],
    hardnessBias: -0.2, syllableShift: 0.0, defaultStyle: 'realistic', minQualityScore: 66, allowEpithets: false,
  }),
];

const CLOTHING_BRAND_SUBCATEGORIES: SubcategoryProfile[] = [
  makeSub('clothing_brand', 'maison_haute', 'Maison & Haute Couture', 'Maison & Couture', 'Voyelles fluides et sobriété patrimoniale de maison.', 'Fluid vowels and poised heritage house restraint.', {
    linguisticProfile: 'royal', secondaryProfiles: ['corporate'], methodWeights: { etymological: 0.34, linguistic: 0.30, semantic: 0.22, procedural: 0.10, compositional: 0.04, hybrid: 0 },
    concepts: ['royalty', 'harmony', 'craft', 'light'], preferredRoots: ['Vair', 'Bell', 'Moda', 'Sable', 'Velv'], preferredEndings: ['elle', 'ia', 'a', 'or', 'ine'],
    hardnessBias: -0.75, syllableShift: 0.0, defaultStyle: 'elegant', minQualityScore: 72, allowEpithets: false,
  }),
  makeSub('clothing_brand', 'minimal_essentials', 'Essentiels minimalistes', 'Minimal Essentials', 'Formes courtes en 2 syllabes, mémorables et épurées.', 'Crisp 2-syllable labels with minimal visual weight.', {
    linguisticProfile: 'corporate', secondaryProfiles: ['nature_ancient'], methodWeights: { linguistic: 0.36, semantic: 0.28, etymological: 0.22, procedural: 0.14, compositional: 0, hybrid: 0 },
    concepts: ['clarity', 'harmony', 'trust', 'craft'], preferredRoots: ['Loom', 'Maren', 'Form', 'Verd', 'Nov'], preferredEndings: ['en', 'o', 'a', 'is', 'os'],
    hardnessBias: -0.25, syllableShift: -0.6, defaultStyle: 'minimalist', minQualityScore: 73, allowEpithets: false,
  }),
  makeSub('clothing_brand', 'heritage_outdoor', 'Heritage & Outdoor', 'Heritage & Outdoor', 'Textures robustes et chaleureuses inspirées de la nature.', 'Warm durable textures rooted in craft and wilderness.', {
    linguisticProfile: 'nature_ancient', secondaryProfiles: ['nordic', 'medieval'], methodWeights: { semantic: 0.34, etymological: 0.26, linguistic: 0.22, procedural: 0.14, compositional: 0.04, hybrid: 0 },
    concepts: ['nature', 'earth', 'craft', 'wild'], preferredRoots: ['Bram', 'Ald', 'Thorn', 'Terr', 'Sylv'], preferredEndings: ['wood', 'en', 'er', 'gard', 'dahl'],
    hardnessBias: 0.3, syllableShift: -0.1, defaultStyle: 'realistic', minQualityScore: 71, allowEpithets: false,
  }),
];

const JEWELRY_BRAND_SUBCATEGORIES: SubcategoryProfile[] = [
  makeSub('jewelry_brand', 'fine_gold', 'Or & Haute Joaillerie', 'Fine Gold', 'Sonorités dorées rondes évoquant clarté et pérennité.', 'Golden rounded cadences evoking clarity and permanence.', {
    linguisticProfile: 'royal', secondaryProfiles: ['celestial'], methodWeights: { etymological: 0.36, linguistic: 0.30, semantic: 0.22, procedural: 0.12, compositional: 0, hybrid: 0 },
    concepts: ['royalty', 'light', 'eternity', 'trust'], preferredRoots: ['Aur', 'Or', 'Sol', 'Bell', 'Clar'], preferredEndings: ['a', 'ia', 'ora', 'elle', 'ea'],
    hardnessBias: -0.8, syllableShift: 0.0, defaultStyle: 'elegant', minQualityScore: 73, allowEpithets: false,
  }),
  makeSub('jewelry_brand', 'celestial_gems', 'Pierres célestes', 'Celestial Gems', 'Liquides lumineuses autour des étoiles, saphirs et lune.', 'Luminous liquids around starlight, sapphire, and moon.', {
    linguisticProfile: 'celestial', secondaryProfiles: ['corporate'], methodWeights: { linguistic: 0.34, semantic: 0.28, etymological: 0.24, procedural: 0.14, compositional: 0, hybrid: 0 },
    concepts: ['star', 'light', 'harmony', 'mystery'], preferredRoots: ['Zaph', 'Stell', 'Lune', 'Sel', 'Astr'], preferredEndings: ['iel', 'ora', 'ara', 'ia', 'is'],
    hardnessBias: -0.9, syllableShift: 0.1, defaultStyle: 'mystical', minQualityScore: 72, allowEpithets: false,
  }),
  makeSub('jewelry_brand', 'artisan_silver', 'Argent artisanal', 'Artisan Silver', 'Noms sobres et tactiles valorisant le savoir-faire d’atelier.', 'Tactile grounded names honoring bench craftsmanship.', {
    linguisticProfile: 'corporate', secondaryProfiles: ['celtic', 'historical'], methodWeights: { semantic: 0.32, etymological: 0.30, linguistic: 0.24, procedural: 0.14, compositional: 0, hybrid: 0 },
    concepts: ['craft', 'clarity', 'harmony', 'earth'], preferredRoots: ['Art', 'Maren', 'Kova', 'Form', 'Ver'], preferredEndings: ['en', 'o', 'ico', 'er', 'a'],
    hardnessBias: -0.2, syllableShift: -0.3, defaultStyle: 'classic', minQualityScore: 72, allowEpithets: false,
  }),
];

const COSMETICS_BRAND_SUBCATEGORIES: SubcategoryProfile[] = [
  makeSub('cosmetics_brand', 'botanical_skin', 'Soin botanique', 'Botanical Skincare', 'Phonétique douce et végétale évoquant pureté et équilibre.', 'Gentle botanical phonetics evoking purity and balance.', {
    linguisticProfile: 'nature_ancient', secondaryProfiles: ['corporate'], methodWeights: { semantic: 0.34, linguistic: 0.30, etymological: 0.22, procedural: 0.14, compositional: 0, hybrid: 0 },
    concepts: ['nature', 'harmony', 'life', 'clarity'], preferredRoots: ['Verd', 'Sylv', 'Maren', 'Terr', 'Loom'], preferredEndings: ['a', 'ia', 'en', 'ora', 'ea'],
    hardnessBias: -0.75, syllableShift: -0.2, defaultStyle: 'minimalist', minQualityScore: 72, allowEpithets: false,
  }),
  makeSub('cosmetics_brand', 'luminous_parfum', 'Parfumerie lumineuse', 'Luminous Fragrance', 'Voyelles ouvertes et finales aériennes d’inspiration maison.', 'Airy open vowels inspired by fine perfumery houses.', {
    linguisticProfile: 'royal', secondaryProfiles: ['celestial', 'corporate'], methodWeights: { linguistic: 0.34, etymological: 0.30, semantic: 0.24, procedural: 0.12, compositional: 0, hybrid: 0 },
    concepts: ['light', 'harmony', 'royalty', 'mystery'], preferredRoots: ['Lum', 'Aur', 'Bell', 'Velv', 'Sable'], preferredEndings: ['elle', 'ora', 'ra', 'ia', 'ine'],
    hardnessBias: -0.85, syllableShift: 0.1, defaultStyle: 'elegant', minQualityScore: 73, allowEpithets: false,
  }),
  makeSub('cosmetics_brand', 'clinical_pure', 'Dermo-cosmétique pure', 'Clinical Pure', 'Formes courtes scientifiques et rassurantes sans jargon lourd.', 'Clean clinical forms conveying trust without jargon.', {
    linguisticProfile: 'corporate', secondaryProfiles: ['scifi'], methodWeights: { etymological: 0.36, semantic: 0.28, linguistic: 0.24, procedural: 0.12, compositional: 0, hybrid: 0 },
    concepts: ['clarity', 'trust', 'innovation', 'growth'], preferredRoots: ['Clar', 'Ver', 'Nov', 'Axi', 'Sol'], preferredEndings: ['is', 'a', 'o', 'en', 'os'],
    hardnessBias: -0.1, syllableShift: -0.5, defaultStyle: 'classic', minQualityScore: 73, allowEpithets: false,
  }),
];

const PLASMA_WEAPON_SUBCATEGORIES: SubcategoryProfile[] = [
  makeSub('plasma_weapon', 'precision_beam', 'Faisceau de précision', 'Precision Beam', 'Morphèmes nets évoquant optique, vélocité et clarté.', 'Crisp technical stems evoking optics, speed, and focus.', {
    linguisticProfile: 'scifi', secondaryProfiles: ['corporate'], methodWeights: { etymological: 0.32, procedural: 0.28, semantic: 0.24, linguistic: 0.16, compositional: 0, hybrid: 0 },
    concepts: ['speed', 'clarity', 'light', 'innovation'], preferredRoots: ['Vect', 'Axi', 'Kine', 'Lum', 'Nova'], preferredEndings: ['is', 'ix', 'ex', 'on', 'os'],
    hardnessBias: 0.2, syllableShift: -0.5, defaultStyle: 'futuristic', minQualityScore: 67, allowEpithets: false,
  }),
  makeSub('plasma_weapon', 'heavy_pulse', 'Impulsion lourde', 'Heavy Pulse', 'Consonnes percutantes évoquant charge, chaleur et recul.', 'Percussive consonants evoking charge, heat, and impact.', {
    linguisticProfile: 'gaming', secondaryProfiles: ['scifi'], methodWeights: { semantic: 0.32, procedural: 0.28, linguistic: 0.24, etymological: 0.12, compositional: 0.04, hybrid: 0 },
    concepts: ['power', 'fire', 'metal', 'innovation'], preferredRoots: ['Puls', 'Pyr', 'Quanta', 'Ferr', 'Bront'], preferredEndings: ['tron', 'rax', 'ax', 'or', 'ek'],
    hardnessBias: 0.85, syllableShift: -0.2, defaultStyle: 'powerful', minQualityScore: 66, allowEpithets: false,
  }),
];

const ORBITAL_STATION_SUBCATEGORIES: SubcategoryProfile[] = [
  makeSub('orbital_station', 'science_hub', 'Hub scientifique', 'Science Hub', 'Désignations sobres, lisibles et stables en communication radio.', 'Clean radio-clear scientific station designations.', {
    linguisticProfile: 'corporate', secondaryProfiles: ['scifi'], methodWeights: { etymological: 0.34, semantic: 0.28, linguistic: 0.22, compositional: 0.12, procedural: 0.04, hybrid: 0 },
    concepts: ['clarity', 'wisdom', 'star', 'trust'], preferredRoots: ['Orbi', 'Axi', 'Astr', 'Sol', 'Ver'], preferredEndings: ['os', 'is', 'um', 'polis', 'ia'],
    descriptorsFr: ['Station', 'Laboratoire', 'Observatoire'], descriptorsEn: ['Station', 'Lab', 'Observatory'],
    hardnessBias: -0.35, syllableShift: 0.0, defaultStyle: 'minimalist', minQualityScore: 68, allowEpithets: false,
  }),
  makeSub('orbital_station', 'frontier_dock', 'Avant-poste frontalier', 'Frontier Dock', 'Toponymes industriels robustes pour relais d’orbite lointaine.', 'Sturdy industrial toponyms for deep-orbit relays.', {
    linguisticProfile: 'scifi', secondaryProfiles: ['nordic'], methodWeights: { compositional: 0.28, semantic: 0.28, linguistic: 0.24, procedural: 0.12, etymological: 0.08, hybrid: 0 },
    concepts: ['shield', 'metal', 'star', 'freedom'], preferredRoots: ['Aegis', 'Vect', 'Ferr', 'Nebul', 'Storm'], preferredEndings: ['gard', 'or', 'ex', 'on', 'en'],
    descriptorsFr: ['Relais', 'Avant-Poste', 'Bastion'], descriptorsEn: ['Relay', 'Outpost', 'Bastion'],
    hardnessBias: 0.4, syllableShift: 0.0, defaultStyle: 'futuristic', minQualityScore: 66, allowEpithets: false,
  }),
];

const ANIME_FACTION_SUBCATEGORIES: SubcategoryProfile[] = [
  makeSub('anime_faction', 'samurai_clan', 'Clan samouraï', 'Samurai Clan', 'Romanisation japonaise authentique autour de l’honneur et de la lame.', 'Authentic Japanese romanization around honor and blade.', {
    linguisticProfile: 'japanese', secondaryProfiles: ['eastern_myth'], methodWeights: { semantic: 0.34, linguistic: 0.32, compositional: 0.18, etymological: 0.10, procedural: 0.06, hybrid: 0 },
    concepts: ['honor', 'blade', 'power', 'harmony'], preferredRoots: ['Kuro', 'Shiro', 'Ryu', 'Aka', 'Shin', 'Ren'], preferredEndings: ['ken', 'to', 'mori', 'i', 'ra'],
    descriptorsFr: ['Clan', 'Maison', 'École'], descriptorsEn: ['Clan', 'House', 'School'],
    hardnessBias: 0.1, syllableShift: -0.1, defaultStyle: 'classic', minQualityScore: 66, allowEpithets: false,
  }),
  makeSub('anime_faction', 'sky_guild', 'Guilde céleste', 'Sky Guild', 'Sonorités ouvertes et aériennes d’inspiration shonen/fantasy.', 'Bright airy shonen-fantasy cadences.', {
    linguisticProfile: 'eastern_myth', secondaryProfiles: ['japanese'], methodWeights: { semantic: 0.32, linguistic: 0.30, compositional: 0.18, etymological: 0.12, procedural: 0.08, hybrid: 0 },
    concepts: ['sky', 'freedom', 'light', 'harmony'], preferredRoots: ['Sora', 'Hikari', 'Tian', 'Yun', 'Feng', 'Hosh'], preferredEndings: ['yun', 'tian', 'feng', 'ling', 'yan'],
    descriptorsFr: ['Guilde', 'Escadrille', 'Ailes'], descriptorsEn: ['Guild', 'Wing', 'Brigade'],
    hardnessBias: -0.75, syllableShift: 0.0, defaultStyle: 'exotic', minQualityScore: 65, allowEpithets: false,
  }),
  makeSub('anime_faction', 'shadow_division', 'Division de l’ombre', 'Shadow Division', 'Lexique furtif et incisif pour escouades secrètes.', 'Incisive stealth lexicon for clandestine anime divisions.', {
    linguisticProfile: 'japanese', secondaryProfiles: ['dark_fantasy'], methodWeights: { semantic: 0.32, linguistic: 0.28, compositional: 0.20, procedural: 0.12, etymological: 0.08, hybrid: 0 },
    concepts: ['shadow', 'darkness', 'blade', 'mystery'], preferredRoots: ['Kage', 'Yami', 'Kuro', 'Kaze', 'Rai'], preferredEndings: ['ken', 'to', 'a', 'o', 'e'],
    descriptorsFr: ['Division', 'Corps', 'Ordre'], descriptorsEn: ['Division', 'Corps', 'Unit'],
    hardnessBias: 0.35, syllableShift: -0.3, defaultStyle: 'dark', minQualityScore: 65, allowEpithets: false,
  }),
];

export const PHASE3_EXTRA_SUBCATEGORIES: Record<string, SubcategoryProfile[]> = {
  planet: PLANET_SUBCATEGORIES,
  weapon: WEAPON_SUBCATEGORIES,
  sacred_artifact: SACRED_ARTIFACT_SUBCATEGORIES,
  magic_relic: MAGIC_RELIC_SUBCATEGORIES,
  secret_order: SECRET_ORDER_SUBCATEGORIES,
  royal_knight_order: ROYAL_KNIGHT_SUBCATEGORIES,
  shadow_assassin_guild: SHADOW_ASSASSIN_SUBCATEGORIES,
  vampire_coven: VAMPIRE_COVEN_SUBCATEGORIES,
  desert_empire: DESERT_EMPIRE_SUBCATEGORIES,
  clothing_brand: CLOTHING_BRAND_SUBCATEGORIES,
  jewelry_brand: JEWELRY_BRAND_SUBCATEGORIES,
  cosmetics_brand: COSMETICS_BRAND_SUBCATEGORIES,
  plasma_weapon: PLASMA_WEAPON_SUBCATEGORIES,
  orbital_station: ORBITAL_STATION_SUBCATEGORIES,
  anime_faction: ANIME_FACTION_SUBCATEGORIES,
};

function arch(
  id: string,
  labelFr: string,
  labelEn: string,
  pattern: N4Archetype['pattern'],
  opts?: { syllableShift?: number; methodBias?: GenerationMethod; hardnessShift?: number }
): N4Archetype {
  return {
    id,
    labelFr,
    labelEn,
    pattern,
    ...opts,
  };
}

/**
 * Genuine N4 structural archetypes altering morphology, length, and method selection
 * inside flagship N3 subcategories (NOT decorative renamings).
 */
export const PHASE3_N4_ARCHETYPES: Record<string, N4Archetype[]> = {
  'dragon:fire': [
    arch('compact_ember', 'Nom court ardent', 'Compact Ember', 'compact_mark', { syllableShift: -0.9, methodBias: 'linguistic', hardnessShift: 0.25 }),
    arch('crowned_wyrm', 'Nom + Épithète', 'Name + Epithet', 'core_epithet', { syllableShift: 0.2 }),
    arch('twin_flame', 'Double racine', 'Twin Compound', 'compound_pair', { syllableShift: 0.3 }),
  ],
  'dragon:eastern': [
    arch('single_mora', 'Nom simple fluide', 'Single Fluid Name', 'single_core', { syllableShift: -0.4, methodBias: 'semantic' }),
    arch('imperial_epithet', 'Nom + Titre fluvial', 'Name + Mythic Epithet', 'core_epithet', { syllableShift: 0.1 }),
  ],
  'wizard:ancient': [
    arch('archaic_single', 'Nom archaïque unique', 'Single Archaic Name', 'single_core', { syllableShift: 0.4, methodBias: 'etymological' }),
    arch('titled_sage', 'Nom + Titre d’ordre', 'Name + Order Epithet', 'core_epithet', { syllableShift: 0.2 }),
  ],
  'wizard:necromancer': [
    arch('stark_name', 'Nom sec sépulcral', 'Stark Sepulchral', 'compact_mark', { syllableShift: -0.8, methodBias: 'semantic', hardnessShift: 0.3 }),
    arch('grave_title', 'Nom + Épithète sombre', 'Name + Dark Epithet', 'core_epithet', { syllableShift: 0.2 }),
  ],
  'vampire:royal': [
    arch('house_single', 'Nom patricien', 'Patrician Name', 'single_core', { syllableShift: 0.1, methodBias: 'etymological' }),
    arch('royal_house', 'Nom + Titre de cour', 'Name + Court Title', 'core_epithet', { syllableShift: 0.2 }),
  ],
  'elf:moon': [
    arch('silver_short', 'Forme brève argentée', 'Short Silver Form', 'compact_mark', { syllableShift: -0.8, methodBias: 'linguistic' }),
    arch('moon_epithet', 'Nom + Chant lunaire', 'Name + Moon Epithet', 'core_epithet', { syllableShift: 0.2 }),
  ],
  'elf:high': [
    arch('luminous_core', 'Nom noble épuré', 'Pure Noble Core', 'single_core', { syllableShift: 0.2, methodBias: 'linguistic' }),
    arch('star_epithet', 'Nom + Épithète stellaire', 'Name + Star Epithet', 'core_epithet', { syllableShift: 0.3 }),
  ],
  'abyssal_leviathan:infernal': [
    arch('brutal_mark', 'Nom court brutal', 'Compact Harsh Mark', 'compact_mark', { syllableShift: -0.9, methodBias: 'procedural', hardnessShift: 0.2 }),
    arch('abyss_title', 'Nom + Titre abyssal', 'Name + Abyss Epithet', 'core_epithet', { syllableShift: 0.2 }),
    arch('rift_pair', 'Nom composé', 'Compound Pair', 'compound_pair', { syllableShift: 0.3 }),
  ],
  'kingdom:imperial': [
    arch('empire_core', 'Toponyme unique', 'Single Toponym', 'single_core', { syllableShift: 0.2, methodBias: 'etymological' }),
    arch('empire_title', 'Titre + Toponyme', 'Descriptor + Realm', 'descriptor_core', { syllableShift: 0.1 }),
  ],
  'brand:luxury': [
    arch('monogram_mark', 'Marque courte', 'Short Mark', 'compact_mark', { syllableShift: -0.9, methodBias: 'linguistic' }),
    arch('maison_form', 'Nom de maison', 'Heritage House Form', 'single_core', { syllableShift: 0.2, methodBias: 'etymological' }),
  ],
  'brand:tech': [
    arch('short_saas', 'Marque SaaS brève', 'Short SaaS Mark', 'compact_mark', { syllableShift: -1.0, methodBias: 'semantic' }),
    arch('tech_pair', 'Nom binaire', 'Dual Compound', 'compound_pair', { syllableShift: 0.0 }),
  ],
  'weapon:blade': [
    arch('blade_single', 'Nom forgé unique', 'Single Forged Name', 'single_core', { syllableShift: -0.2, methodBias: 'semantic' }),
    arch('blade_descriptor', 'Type + Nom', 'Type + Blade Name', 'descriptor_core', { syllableShift: 0.1 }),
    arch('blade_epithet', 'Nom + Épithète', 'Blade + Epithet', 'core_epithet', { syllableShift: 0.2 }),
  ],
  'sacred_artifact:celestial_relic': [
    arch('relic_single', 'Nom sacré unique', 'Single Sacred Name', 'single_core', { syllableShift: 0.1, methodBias: 'etymological' }),
    arch('relic_descriptor', 'Relique + Nom', 'Vessel + Name', 'descriptor_core', { syllableShift: 0.1 }),
    arch('relic_epithet', 'Nom + Épithète', 'Relic + Epithet', 'core_epithet', { syllableShift: 0.2 }),
  ],
  'planet:terrestrial': [
    arch('world_compact', 'Nom court orbital', 'Compact Orbital', 'compact_mark', { syllableShift: -0.8, methodBias: 'linguistic' }),
    arch('world_classic', 'Nom astronomique', 'Classical Planet', 'single_core', { syllableShift: 0.3, methodBias: 'etymological' }),
  ],
};
